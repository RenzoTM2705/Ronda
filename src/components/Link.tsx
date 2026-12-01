import {
    type AnchorHTMLAttributes,
    type MouseEvent,
} from 'react';
import { navigate } from '@/app/router';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    to: string;
    replace?: boolean;
}

export function Link({ to, replace, onClick, ...props }: LinkProps) {
    const isExternal = /^(https?:|mailto:|tel:)/.test(to);

    if (isExternal) {
        return <a href={to} onClick={onClick} {...props} />;
    }

    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
        onClick?.(event);

        if (event.defaultPrevented) return;
        if (event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        if (props.target && props.target !== '_self') return;

        event.preventDefault();
        navigate(to, { replace });
    }

    return <a href={to} onClick={handleClick} {...props} />;
}
