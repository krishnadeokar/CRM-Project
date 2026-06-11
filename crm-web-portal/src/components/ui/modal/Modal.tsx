import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Button from "../button/Button";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    primaryActionText?: string;
    onPrimaryAction?: () => void;
    primaryActionDisabled?: boolean;
    cancelText?: string;
}

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    primaryActionText = "Confirm",
    onPrimaryAction,
    primaryActionDisabled = false,
    cancelText = "Cancel",
}: ModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!isOpen) return null;

    const modalContent = (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Dialog */}
            <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden transform transition-all">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {title}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="px-6 py-5">
                    {children}
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 gap-3">
                    <Button variant="outline" onClick={onClose}>
                        {cancelText}
                    </Button>
                    {onPrimaryAction && (
                        <Button
                            onClick={onPrimaryAction}
                            className="bg-brand-500 hover:bg-brand-600 text-white"
                            disabled={primaryActionDisabled}
                        >
                            {primaryActionText}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );

    if (!mounted) return null;

    return createPortal(modalContent, document.body);
}
