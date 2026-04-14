/**
 * RTL constants - always use row-reverse for consistent RTL visual
 * DO NOT use I18nManager.forceRTL (causes double-reverse on Android)
 */
export const ROW = "row-reverse" as const;
export const TEXT_ALIGN = "right" as const;
