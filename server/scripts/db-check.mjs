import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL, { max: 1 });

try {
    const rows = await sql`select current_database() as db, current_user as usr`;
    console.log(rows);
} catch (error) {
    console.error('DB ERROR', error);
    process.exitCode = 1;
} finally {
    await sql.end();
}
