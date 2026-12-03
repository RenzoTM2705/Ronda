import { useSyncExternalStore } from 'react';

const NAVIGATION_EVENT = 'ronda:navigation';

function subscribe(onChange: () => void) {
    window.addEventListener('popstate', onChange);
    window.addEventListener(NAVIGATION_EVENT, onChange);

    return () => {
        window.removeEventListener('popstate', onChange);
        window.removeEventListener(NAVIGATION_EVENT, onChange);
    };
}

function getSnapshot() {
    return `${window.location.pathname}${window.location.search}`;
}

function getServerSnapshot() {
    return '/';
}

export function useLocationPath() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function usePathname() {
    return useLocationPath().split('?')[0] ?? '/';
}

export function useSearch() {
    const location = useLocationPath();
    const query = location.includes('?') ? location.slice(location.indexOf('?') + 1) : '';

    return new URLSearchParams(query);
}

export function matchPath(
    pattern: string,
    pathname: string,
): Record<string, string> | null {
    const patternParts = pattern.split('/').filter(Boolean);
    const pathParts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);

    if (patternParts.length !== pathParts.length) return null;

    const params: Record<string, string> = {};

    for (let index = 0; index < patternParts.length; index += 1) {
        const patternPart = patternParts[index];
        const pathPart = pathParts[index];

        if (patternPart === undefined || pathPart === undefined) return null;

        if (patternPart.startsWith(':')) {
            params[patternPart.slice(1)] = decodeURIComponent(pathPart);
        } else if (patternPart !== pathPart) {
            return null;
        }
    }

    return params;
}

function scrollToHash(hash: string) {
    if (!hash) return;

    const target = document.getElementById(hash.replace(/^#/, ''));

    if (target) {
        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        target.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    }
}

export function navigate(to: string, options: { replace?: boolean } = {}) {
    const url = new URL(to, window.location.origin);
    const current = new URL(window.location.href);
    const sameLocation =
        url.pathname === current.pathname &&
        url.search === current.search &&
        url.hash === current.hash;

    if (!sameLocation) {
        if (options.replace) {
            window.history.replaceState(null, '', url);
        } else {
            window.history.pushState(null, '', url);
        }

        window.dispatchEvent(new Event(NAVIGATION_EVENT));
    }

    if (url.hash) {
        window.requestAnimationFrame(() => scrollToHash(url.hash));
        return;
    }

    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;

    window.requestAnimationFrame(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: sameLocation && !reduceMotion ? 'smooth' : 'auto',
        });
    });
}
