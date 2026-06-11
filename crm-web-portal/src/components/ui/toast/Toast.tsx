import React, { useEffect } from "react";

export interface ToastProps {
    message: string;
    type?: "success" | "error" | "info" | "warning";
    show: boolean;
    onClose: () => void;
    duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, type = "success", show, onClose, duration = 3000 }) => {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [show, onClose, duration]);

    if (!show) return null;

    // Colors based on type
    const typeConfig = {
        success: {
            bg: "bg-success-50 dark:bg-success-500/10",
            border: "border-success-500",
            text: "text-success-800 dark:text-success-100",
            iconColor: "text-success-500",
            icon: (
                <svg fill="currentColor" viewBox="0 0 20 20" className="w-5 h-5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
            )
        },
        error: {
            bg: "bg-error-50 dark:bg-error-500/10",
            border: "border-error-500",
            text: "text-error-800 dark:text-error-100",
            iconColor: "text-error-500",
            icon: (
                <svg fill="currentColor" viewBox="0 0 20 20" className="w-5 h-5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
            )
        },
        warning: {
            bg: "bg-warning-50 dark:bg-warning-500/10",
            border: "border-warning-500",
            text: "text-warning-800 dark:text-warning-100",
            iconColor: "text-warning-500",
            icon: (
                <svg fill="currentColor" viewBox="0 0 20 20" className="w-5 h-5">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
            )
        },
        info: {
            bg: "bg-blue-light-50 dark:bg-blue-light-500/10",
            border: "border-blue-light-500",
            text: "text-blue-light-800 dark:text-blue-light-100",
            iconColor: "text-blue-light-500",
            icon: (
                <svg fill="currentColor" viewBox="0 0 20 20" className="w-5 h-5">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
            )
        }
    };

    const currentTheme = typeConfig[type];

    return (
        <div className={`fixed bottom-6 right-6 z-[99999] flex items-center p-4 min-w-[320px] max-w-sm border-l-4 rounded shadow-lg transition-all duration-300 ease-in-out transform translate-x-0 opacity-100 ${currentTheme.bg} ${currentTheme.border}`}>
            <div className={`mr-3 ${currentTheme.iconColor}`}>
                {currentTheme.icon}
            </div>
            <div className={`flex-1 font-medium text-sm ${currentTheme.text}`}>
                {message}
            </div>
            <button
                onClick={onClose}
                className={`ml-3 opacity-50 hover:opacity-100 transition-opacity ${currentTheme.text}`}
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};

export default Toast;
