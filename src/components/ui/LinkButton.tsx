import { Link, type LinkProps } from '@/components/Link';
import {
    buttonClasses,
    type ButtonSize,
    type ButtonVariant,
} from './button-styles';

export interface LinkButtonProps extends LinkProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
}

export function LinkButton({
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: LinkButtonProps) {
    return (
        <Link className={buttonClasses({ variant, size, className })} {...props} />
    );
}
