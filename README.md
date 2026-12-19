# MERIDIA — Global Luxury Travel & Hospitality Marketplace

منصة سفر وضيافة عالمية متعددة المزودين (*Multi-Vendor Marketplace*) مبنية باستخدام **Next.js 16 (App Router)** و**TypeScript (Strict Mode)** و**Tailwind CSS v4** و**Supabase (PostgreSQL + Auth + RLS)**.

## أبرز المميزات
- **هوية بصرية تحريرية (`Luxury Editorial Travel`)**: ألوان رسمية (`Midnight Navy`, `Warm Ivory`, `Champagne Gold`)، شعار SVG أصلي، وFavicon ديناميكي.
- **دعم كامل للغتين والعملات**: العربية (`RTL`) والإنجليزية (`LTR`)، مع محرك عرض وتحويل عملات (`USD`, `EUR`, `GBP`, `AED`, `SAR`, `EGP`).
- **مصادقة متكاملة (Supabase Auth)**: `/register`، `/login`، `/forgot-password`، و`/reset-password` مع مكون `OtpInput` (6 خانات بتنقل تلقائي ودعم اللصق).
- **ربط حيّ بقاعدة البيانات**:
  - قراءة الوجهات المفعلة وترجماتها من `/destinations`.
  - حفظ مسودات الرحلات متعددة الخدمات من `/trip-builder` وعرضها في `/account/trips` بعزل كامل عبر RLS.
  - فحص حالة النظام والتكاملات عبر `/api/health`.
- **قطاعات ومعماريات جاهزة للتوسع**: الفنادق والغرف، السيارات، الجولات والتجارب، طبقة تكامل الطيران (`FlightProviderAdapter`)، تجريد بوابات الدفع (`PaymentGatewayAdapter`)، محرك الحجوزات الموحد (`Booking State Machine`)، العمولات الديناميكية، ودفتر الأستاذ المالي (`financial_ledger`).
- **لوحات متعددة الأدوار**: المسافر (`account/trips`)، بوابة المزود (`provider/onboarding` و`provider/dashboard`)، والإدارة المركزية (`admin`).

## التقنيات المستخدمة
- **Frontend**: Next.js 16 (Turbopack), React, TypeScript Strict, Tailwind CSS v4, Lucide Icons, Zod.
- **Backend & Database**: Supabase PostgreSQL, Supabase Auth, Row Level Security (RLS), Next.js Server Actions & Route Handlers.
- **Deployment**: Vercel + Supabase Cloud.

## التشغيل المحلي (Local Setup)

1. تثبيت الحزم:
   ```bash
   npm install
   ```
2. إنشاء ملف `.env.local` انطلاقًا من `.env.example` وإضافة مفاتيح Supabase الخاصة بك:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(للخادم فقط — لا يُكشف في المتصفح)*
3. تشغيل ملفات قاعدة البيانات داخل **Supabase SQL Editor** بالترتيب:
   - `supabase/migrations/0001_identity_rbac.sql` → حتى `0009_rls_policies.sql`
   - ثم `supabase/seed/0001_demo_data.sql`
4. تشغيل خادم التطوير:
   ```bash
   npm run dev
   ```
5. التحقق من البناء الإنتاجي:
   ```bash
   npx tsc --noEmit
   npm run build
   ```

## ملاحظات الأمان والشفافية
- لا ترفع ملف `.env.local` إلى GitHub أبدًا (محمي عبر `.gitignore`).
- عروض الطيران والدفع الحالية في وضع `demo` وموسومة بوضوح بشارة `Demo Data` ولا تمثل تذاكر أو مدفوعات حقيقية إلا بعد ربط مفاتيح مزودي الخدمة الرسميين.
- جميع نسب العمولات تُدار ديناميكيًا من جدول `commission_rules` في قاعدة البيانات وليست ثابتة في الكود.