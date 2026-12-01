import { describe, expect, it } from 'vitest';
import { env } from './env';

describe('env', () => {
    it('exposes a normalized API URL', () => {
        expect(env.apiUrl).toMatch(/^https?:\/\//);
        expect(env.apiUrl.endsWith('/')).toBe(false);
    });
});
