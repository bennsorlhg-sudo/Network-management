/**
 * مكوّن أيقونات Feather مخصص يستخدم الخط والخريطة المحلية مباشرةً
 * يتجاوز آلية التحميل الداخلية لـ @expo/vector-icons التي تفشل مع pnpm على الأندرويد
 */
import { createIconSet } from "@expo/vector-icons";
import glyphMap from "../assets/fonts/Feather.json";

const FeatherIcon = createIconSet(
  glyphMap as Record<string, number>,
  "Feather",
  require("../assets/fonts/Feather.ttf")
);

export default FeatherIcon;
export type FeatherIconName = keyof typeof glyphMap;
