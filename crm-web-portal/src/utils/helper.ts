import dayjs from "dayjs";

/**
 * Format a date string/object to a readable format.
 * Uses dayjs (not moment.js — moment is deprecated).
 */
export const formatDate = (date: any, format = "DD MMM YYYY") => {
    return dayjs(date).format(format);
};

/**
 * Format a date with time.
 */
export const formatDateTime = (date: any, format = "DD MMM YYYY, hh:mm A") => {
    return dayjs(date).format(format);
};

/**
 * Extract initials from a name for avatar display.
 * e.g. "Ayush Sasane" → "AS", "Admin" → "A"
 * Centralized here so if the client later wants different logic,
 * we only change it in one place.
 */
export const getInitials = (name: any) => {
    if (!name) return "?";
    return name
        .split(" ")
        .map((word: any) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
};
