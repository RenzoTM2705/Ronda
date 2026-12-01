import { describe, expect, it } from 'vitest';
import { matchPath } from './router';

describe('matchPath', () => {
    it('matches static paths', () => {
        expect(matchPath('/events/new', '/events/new')).toEqual({});
        expect(matchPath('/events/new', '/events/new/')).toEqual({});
    });

    it('extracts params', () => {
        expect(matchPath('/events/:id', '/events/abc-123')).toEqual({
            id: 'abc-123',
        });
        expect(
            matchPath('/events/:id/edit', '/events/abc/edit'),
        ).toEqual({ id: 'abc' });
        expect(matchPath('/join/:token', '/join/xyz')).toEqual({
            token: 'xyz',
        });
    });

    it('rejects non-matches', () => {
        expect(matchPath('/events/:id', '/events')).toBeNull();
        expect(matchPath('/events/:id', '/events/abc/edit')).toBeNull();
        expect(matchPath('/events/new', '/events/other')).toBeNull();
    });

    it('decodes URI components', () => {
        expect(matchPath('/join/:token', '/join/a%2Bb')).toEqual({
            token: 'a+b',
        });
    });
});
