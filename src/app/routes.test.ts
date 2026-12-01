import { describe, expect, it } from 'vitest';
import { getRoute } from './routes';

describe('getRoute', () => {
    it('maps the public routes', () => {
        expect(getRoute('/')).toBe('landing');
        expect(getRoute('/login')).toBe('login');
        expect(getRoute('/register')).toBe('register');
        expect(getRoute('/dashboard')).toBe('dashboard');
    });

    it('tolerates trailing slashes', () => {
        expect(getRoute('/login/')).toBe('login');
        expect(getRoute('/dashboard///')).toBe('dashboard');
    });

    it('falls back to notFound for unknown paths', () => {
        expect(getRoute('/eventos')).toBe('notFound');
        expect(getRoute('/dashboard/123')).toBe('notFound');
    });
});
