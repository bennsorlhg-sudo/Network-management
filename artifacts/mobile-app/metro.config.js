const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const fs = require("fs");

const config = getDefaultConfig(__dirname);

// حل مشكلة pnpm symlinks مع Metro على الأندرويد
// Metro لا يتبع الـ symlinks بشكل افتراضي

// 1) تفعيل دعم symlinks
config.resolver.unstable_enableSymlinks = true;

// 2) إضافة مجلد pnpm store لـ watchFolders حتى يراه Metro
const pnpmStore = path.resolve(__dirname, "../../node_modules/.pnpm");
if (fs.existsSync(pnpmStore)) {
  config.watchFolders = [...(config.watchFolders || []), pnpmStore];
}

// 3) التأكد من أن ttf و otf مدرجان في assetExts
if (!config.resolver.assetExts.includes("ttf")) {
  config.resolver.assetExts.push("ttf");
}
if (!config.resolver.assetExts.includes("otf")) {
  config.resolver.assetExts.push("otf");
}

module.exports = config;
