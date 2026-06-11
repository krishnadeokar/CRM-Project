import { useEffect } from 'react';

/**
 * Locks body scroll when a modal/overlay is open.
 * Restores the original overflow when unmounted.
 */
export default function useBodyScrollLock(isLocked) {
    useEffect(() => {
        if (!isLocked) return;
        const original = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = original;
        };
    }, [isLocked]);
}
