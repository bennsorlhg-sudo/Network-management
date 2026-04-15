# Workspace

## Overview

pnpm workspace monorepo — تطبيق إدارة الشبكة للموبايل مع API server وقاعدة بيانات PostgreSQL.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (React Native) — RTL Arabic, Cairo + Inter fonts, Dark theme
- **Data storage**: POS points stored in PostgreSQL (shared across all devices); installation tickets still in AsyncStorage locally

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## App: Network Management (تطبيق إدارة الشبكة)

### Login Codes
- Admin (المشرف): `1234` → محمد هاشم الزبود
- Engineer (المهندس): `5678`

### Screens
- `app/index.tsx` — Login screen (PIN keypad)
- `app/admin.tsx` — Admin dashboard (9 stat cards)
- `app/engineer.tsx` — Engineer dashboard

### Design System
- Dark theme: bg=#070f1e, surface=#0f1c2e, card=#131f33, border=#1e3050
- Primary=#3b82f6, Success=#10b981, Warning=#fbbf24, Danger=#f43f5e, Cyan=#22d3ee
- Fonts: Cairo (Arabic), Inter (numbers)
- All RTL, Feather icons only

## Database Schema (PostgreSQL)

### Tables

| الجدول | الوصف |
|--------|-------|
| `users` | المستخدمون (admin/engineer) — رمز الدخول، الاسم، الدور |
| `devices` | الأجهزة الشبكية — نوع، IP، موقع، حالة |
| `faults` | الأعطال والبلاغات — أولوية، حالة، مسؤول |
| `work_orders` | أوامر العمل — نوع، جدول زمني، مهندس مسؤول |
| `projects` | المشاريع — كود، نسبة إنجاز، ميزانية |
| `daily_reports` | التقارير اليومية للمهندسين |
| `notifications` | الإشعارات للمستخدمين |
| `maintenance_logs` | سجلات الصيانة لكل جهاز |

### Schema Files
- `lib/db/src/schema/users.ts`
- `lib/db/src/schema/devices.ts`
- `lib/db/src/schema/faults.ts`
- `lib/db/src/schema/work_orders.ts`
- `lib/db/src/schema/projects.ts`
- `lib/db/src/schema/daily_reports.ts`
- `lib/db/src/schema/notifications.ts`
- `lib/db/src/schema/maintenance_logs.ts`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
