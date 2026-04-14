import { I18nManager } from "react-native";

/**
 * مساعد RTL للتعامل مع اتجاه الصفوف بشكل صحيح على الأندرويد والويب
 *
 * المشكلة: على الأندرويد مع I18nManager.isRTL=true:
 *   - "row"         = يسار→يمين بشكل تلقائي (RTL صحيح)
 *   - "row-reverse" = يعكس RTL فيصبح LTR (خطأ!)
 *
 * الحل: استخدم ROW بدلاً من "row-reverse" في جميع الشاشات
 */
export const ROW: "row" | "row-reverse" =
  I18nManager.isRTL ? "row" : "row-reverse";

/** اتجاه النص دائماً من اليمين */
export const TEXT_ALIGN: "right" | "left" = "right";
