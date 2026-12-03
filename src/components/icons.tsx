import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function iconProps(props: IconProps) {
    return {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        'aria-hidden': true,
        ...props,
    };
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
        </svg>
    );
}

export function CheckIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="m5 12 4 4L19 6" />
        </svg>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M6 6l12 12" />
            <path d="M18 6 6 18" />
        </svg>
    );
}

export function GiftIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M4 10h16v10H4z" />
            <path d="M12 10v10" />
            <path d="M3 7h18v3H3z" />
            <path d="M12 7c-2.5 0-4.5-1.2-4.5-2.6C7.5 3.1 8.4 2 9.6 2c1.7 0 2.4 2.2 2.4 5Z" />
            <path d="M12 7c2.5 0 4.5-1.2 4.5-2.6C16.5 3.1 15.6 2 14.4 2 12.7 2 12 4.2 12 7Z" />
        </svg>
    );
}

export function LogOutIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5" />
            <path d="M21 12H9" />
        </svg>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M4 7h16" />
            <path d="M4 12h16" />
            <path d="M4 17h16" />
        </svg>
    );
}

export function ShieldIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M12 3 5 6v5c0 4.4 2.9 8.1 7 10 4.1-1.9 7-5.6 7-10V6l-7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}

export function SparklesIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1L6.5 8.5l4.1-1.4L12 3Z" />
            <path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
            <path d="m5 15 .6 1.6L7.2 17l-1.6.6L5 19.2l-.6-1.6L2.8 17l1.6-.4L5 15Z" />
        </svg>
    );
}

export function UsersIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
            <path d="M16 3.1a4 4 0 0 1 0 7.8" />
        </svg>
    );
}
