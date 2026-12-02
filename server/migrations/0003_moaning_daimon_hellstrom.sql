CREATE TABLE "draws" (
	"id" uuid PRIMARY KEY NOT NULL,
	"event_id" uuid NOT NULL,
	"created_by" text NOT NULL,
	"participant_count" integer NOT NULL,
	"algorithm_version" text DEFAULT 'v1' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"superseded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "gift_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"draw_id" uuid NOT NULL,
	"giver_id" text NOT NULL,
	"recipient_id" text NOT NULL,
	"revealed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gift_assignments_no_self_check" CHECK ("gift_assignments"."giver_id" <> "gift_assignments"."recipient_id")
);
--> statement-breakpoint
ALTER TABLE "draws" ADD CONSTRAINT "draws_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draws" ADD CONSTRAINT "draws_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_assignments" ADD CONSTRAINT "gift_assignments_draw_id_draws_id_fk" FOREIGN KEY ("draw_id") REFERENCES "public"."draws"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_assignments" ADD CONSTRAINT "gift_assignments_giver_id_user_id_fk" FOREIGN KEY ("giver_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gift_assignments" ADD CONSTRAINT "gift_assignments_recipient_id_user_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "draws_event_id_idx" ON "draws" USING btree ("event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "draws_one_active_per_event_idx" ON "draws" USING btree ("event_id") WHERE "draws"."superseded_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "gift_assignments_draw_giver_idx" ON "gift_assignments" USING btree ("draw_id","giver_id");--> statement-breakpoint
CREATE UNIQUE INDEX "gift_assignments_draw_recipient_idx" ON "gift_assignments" USING btree ("draw_id","recipient_id");--> statement-breakpoint
CREATE INDEX "gift_assignments_draw_id_idx" ON "gift_assignments" USING btree ("draw_id");--> statement-breakpoint
CREATE INDEX "gift_assignments_recipient_id_idx" ON "gift_assignments" USING btree ("recipient_id");--> statement-breakpoint

-- Direct Supabase/PostgREST access must never expose assignments. The backend
-- connects as the table owner and reads through the SECURITY DEFINER function
-- below; anon/authenticated roles have no policies and therefore no access.
ALTER TABLE "draws" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "gift_assignments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

CREATE OR REPLACE FUNCTION ronda_perform_draw(
    p_event_id uuid,
    p_organizer_id text,
    p_draw_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_event events%ROWTYPE;
    v_existing draws%ROWTYPE;
    v_active draws%ROWTYPE;
    v_draw draws%ROWTYPE;
    v_count integer;
    v_revealed integer;
    v_attempt integer := 0;
    v_givers text[];
    v_recipients text[];
BEGIN
    -- Serialize draws for the same event.
    SELECT * INTO v_event
    FROM events
    WHERE id = p_event_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Intercambio no encontrado.';
    END IF;

    IF v_event.organizer_id IS DISTINCT FROM p_organizer_id THEN
        RAISE EXCEPTION 'Solo el organizador puede realizar el sorteo.';
    END IF;

    -- Idempotency: the same draw_id returns the already-created draw.
    SELECT * INTO v_existing FROM draws WHERE id = p_draw_id;

    IF FOUND THEN
        IF v_existing.event_id <> p_event_id THEN
            RAISE EXCEPTION 'El identificador de sorteo ya está en uso.';
        END IF;

        SELECT count(*) INTO v_revealed
        FROM gift_assignments
        WHERE draw_id = v_existing.id AND revealed_at IS NOT NULL;

        RETURN jsonb_build_object(
            'id', v_existing.id,
            'eventId', v_existing.event_id,
            'participantCount', v_existing.participant_count,
            'createdAt', v_existing.created_at,
            'supersededAt', v_existing.superseded_at,
            'revealedCount', v_revealed,
            'canRedraw', v_revealed = 0,
            'idempotent', true
        );
    END IF;

    IF v_event.status NOT IN ('closed', 'drawn') THEN
        RAISE EXCEPTION 'Cierra las inscripciones antes de realizar el sorteo.';
    END IF;

    SELECT count(*) INTO v_count
    FROM event_participants
    WHERE event_id = p_event_id;

    IF v_count < 2 THEN
        RAISE EXCEPTION 'El sorteo necesita al menos dos participantes.';
    END IF;

    SELECT * INTO v_active
    FROM draws
    WHERE event_id = p_event_id AND superseded_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
        SELECT count(*) INTO v_revealed
        FROM gift_assignments
        WHERE draw_id = v_active.id AND revealed_at IS NOT NULL;

        IF v_revealed > 0 THEN
            RAISE EXCEPTION 'No se puede repetir el sorteo después de la primera revelación.';
        END IF;

        UPDATE draws
        SET superseded_at = now()
        WHERE id = v_active.id;
    END IF;

    -- Givers keep a stable order; recipients are shuffled until nobody draws
    -- themselves. For n >= 2 a derangement always exists.
    SELECT array_agg(user_id ORDER BY user_id)
    INTO v_givers
    FROM event_participants
    WHERE event_id = p_event_id;

    LOOP
        SELECT array_agg(user_id ORDER BY random())
        INTO v_recipients
        FROM event_participants
        WHERE event_id = p_event_id;

        EXIT WHEN NOT EXISTS (
            SELECT 1
            FROM unnest(v_givers, v_recipients) AS pair(giver, recipient)
            WHERE pair.giver = pair.recipient
        );

        v_attempt := v_attempt + 1;

        IF v_attempt >= 100 THEN
            -- Deterministic fallback: cyclic shift of the sorted list.
            SELECT array_agg(user_id ORDER BY user_id)
            INTO v_recipients
            FROM event_participants
            WHERE event_id = p_event_id;

            v_recipients := v_recipients[2:v_count] || v_recipients[1:1];
            EXIT;
        END IF;
    END LOOP;

    INSERT INTO draws (
        id,
        event_id,
        created_by,
        participant_count,
        algorithm_version
    )
    VALUES (
        p_draw_id,
        p_event_id,
        p_organizer_id,
        v_count,
        'v1'
    )
    RETURNING * INTO v_draw;

    INSERT INTO gift_assignments (draw_id, giver_id, recipient_id)
    SELECT v_draw.id, pair.giver, pair.recipient
    FROM unnest(v_givers, v_recipients) AS pair(giver, recipient);

    UPDATE events
    SET status = 'drawn', updated_at = now()
    WHERE id = p_event_id;

    RETURN jsonb_build_object(
        'id', v_draw.id,
        'eventId', v_draw.event_id,
        'participantCount', v_draw.participant_count,
        'createdAt', v_draw.created_at,
        'supersededAt', v_draw.superseded_at,
        'revealedCount', 0,
        'canRedraw', true,
        'idempotent', false
    );
END;
$$;--> statement-breakpoint

-- Only the backend (table owner) may execute the draw function. Without this,
-- Supabase would expose it through PostgREST RPC and a client could pass a
-- forged organizer id.
REVOKE ALL ON FUNCTION ronda_perform_draw(uuid, text, uuid) FROM PUBLIC;--> statement-breakpoint

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON FUNCTION ronda_perform_draw(uuid, text, uuid) FROM anon;
    END IF;

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE ALL ON FUNCTION ronda_perform_draw(uuid, text, uuid) FROM authenticated;
    END IF;
END;
$$;