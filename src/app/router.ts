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

    if (
        url.pathname === current.pathname &&
        url.search === current.search &&
        url.hash === current.hash
    ) {
        return;
    }

    if (options.replace) {
        window.history.replaceState(null, '', url);
    } else {
        window.history.pushState(null, '', url);
    }

    window.dispatchEvent(new Event(NAVIGATION_EVENT));

    if (url.hash) {
        window.requestAnimationFrame(() => scrollToHash(url.hash));
    }
}
