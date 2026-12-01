# شرح مشروع Food Rescue (إنقاذ الطعام) من الأول للآخر

> الملف ده معمول عشان أي حد في التيم يقدر يفهم المشروع كله ويشرحه في المناقشة.
> الكلام بالمصري، والكود وأسماء الملفات والأوامر بالإنجليزي زي ما هي في المشروع.
> اقراه بالترتيب: كل جزء بيبني على اللي قبله.

## الفهرس

1. [المشروع بيعمل إيه؟](#1-المشروع-بيعمل-إيه)
2. [الأدوات اللي استخدمناها وليه](#2-الأدوات-اللي-استخدمناها-وليه)
3. [شجرة الفولدرات: كل فولدر بيعمل إيه](#3-شجرة-الفولدرات-كل-فولدر-بيعمل-إيه)
4. [رحلة الطلب: من الزرار لحد قاعدة البيانات ورجوع (مثال الحجز)](#4-رحلة-الطلب-من-الزرار-لحد-قاعدة-البيانات-ورجوع)
5. [ملفات الإعدادات اللي في أول المشروع](#5-ملفات-الإعدادات-اللي-في-أول-المشروع)
6. [قاعدة البيانات](#6-قاعدة-البيانات)
7. [فولدر src/lib: المنطق كله](#7-فولدر-srclib-المنطق-كله)
8. [الـ API: كل route بيعمل إيه](#8-الـ-api-كل-route-بيعمل-إيه)
9. [اللغتين (عربي وإنجليزي) والاتجاه من اليمين للشمال](#9-اللغتين-والاتجاه-من-اليمين-للشمال)
10. [الصفحات](#10-الصفحات)
11. [المكونات (components)](#11-المكونات-components)
12. [التصميم والألوان](#12-التصميم-والألوان)
13. [الأمان: كل حماية في المشروع وليه](#13-الأمان-كل-حماية-في-المشروع-وليه)
14. [السرعة](#14-السرعة)
15. [الملفات اللي بتتعمل لوحدها](#15-الملفات-اللي-بتتعمل-لوحدها)
16. [تقسيم المشروع على 5 أفراد](#16-تقسيم-المشروع-على-5-أفراد)
17. [أسئلة متوقعة في المناقشة وإجاباتها](#17-أسئلة-متوقعة-في-المناقشة-وإجاباتها)

---

## 1. المشروع بيعمل إيه؟

موقع بيوصّل **الأكل الزيادة** لـ **الناس اللي محتاجاه** بدل ما يترمي.

فيه 3 أنواع مستخدمين (اسمهم في الكود `role`):

| الدور              | مين هو                                       | بيعمل إيه                                                   |
| ------------------ | -------------------------------------------- | ----------------------------------------------------------- |
| `donor` (متبرع)    | مطعم، مخبز، سوبر ماركت، أو حد بيطبخ في البيت | بينشر تبرع: نوع الأكل، الكمية، معاد الاستلام، المكان، وصورة |
| `receiver` (مستلم) | بنك طعام، دار أيتام، ملجأ، متطوع             | بيدوّر على أكل قريب منه، يحجزه، ويروح يستلمه                 |
| `admin` (أدمن)     | إدارة الموقع                                 | بيشوف أرقام المنصة، ويقدر يوقف حساب أو يشيل تبرع مش مناسب   |

**حياة التبرع باختصار:**

```
المتبرع ينشر  →  available (متاح)
المستلم يحجز  →  reserved (محجوز)        + حجز حالته pending (مستني)
المتبرع يأكد  →  الحجز يبقى confirmed    (دلوقتي كل واحد يشوف رقم تليفون التاني)
الاستلام تم    →  completed (اتسلّم)      + المستلم يقدر يقيّم المتبرع بالنجوم
```

ولو حد لغى الحجز، التبرع يرجع `available`. ولو وقته عدّى وهو لسه متاح، يبقى `expired`. ولو الأدمن شاله، يبقى `removed`.

**قاعدة مهمة في المشروع كله:** مفيش ولا رقم متألّف. كل رقم على الموقع (الإحصائيات، الرسوم البيانية، عدد الإشعارات) بيتحسب من قاعدة البيانات وقت ما الصفحة تفتح.

**الموقع بلغتين:** عربي (من اليمين للشمال) وإنجليزي (من الشمال لليمين)، وأي نص على الموقع موجود بالاتنين.

---

## 2. الأدوات اللي استخدمناها وليه

| الأداة                      | هي إيه                                          | ليه اخترناها                                                                                                                                         |
| --------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16**              | إطار عمل (framework) مبني على React             | بيدينا الصفحات والـ API (السيرفر) في مشروع واحد ولغة واحدة. الصفحة بتتعمل على السيرفر وتوصل جاهزة، وده أسرع وأحسن لمحركات البحث.                     |
| **React 19**                | مكتبة لبناء الواجهة من مكونات (components)      | كل جزء في الصفحة (كارت، زرار، فورم) بيتعمل مرة ويتستخدم في أماكن كتير.                                                                               |
| **TypeScript**              | JavaScript ومعاها "أنواع" (types)               | بتمسك الأخطاء قبل ما الكود يشتغل. مثلًا لو كتبت `user.nme` بدل `user.name`، البرنامج يقولك فورًا.                                                      |
| **Tailwind CSS 4**          | طريقة لكتابة التصميم بكلاسات صغيرة جوه الـ HTML | مش محتاجين ملفات CSS كبيرة. الألوان والمسافات ثابتة في مكان واحد، فالموقع كله شكله واحد. وبيدعم الاتجاه العربي بسهولة (`ps-4` بدل `pl-4`).           |
| **Prisma 7**                | أداة بتكلّم قاعدة البيانات (ORM)                 | بدل ما نكتب SQL بإيدنا، نكتب `db.user.findMany(...)` بـ TypeScript، فالأخطاء بتبان قبل التشغيل. وبتعمل الـ migrations (تاريخ تغييرات الجداول).       |
| **SQLite**                  | قاعدة بيانات في ملف واحد (`prisma/dev.db`)      | مش محتاجة سيرفر قاعدة بيانات منفصل، فأي حد في التيم يشغّل المشروع على جهازه في دقيقة. ولو احتجنا بعدين، Prisma يخلّينا ننقل لـ PostgreSQL بتغيير بسيط. |
| **better-sqlite3**          | الوصلة اللي Prisma بيستخدمها عشان يكلّم SQLite   | سريعة ومستقرة.                                                                                                                                       |
| **bcryptjs**                | تشفير الباسوردات بطريقة hashing                 | الباسورد عمره ما بيتخزن زي ما هو. bcrypt بطيء عن قصد، فاللي يسرق قاعدة البيانات ما يقدرش يجرّب ملايين الباسوردات بسرعة.                               |
| **jose**                    | بيعمل ويقرا JWT (توكن موقّع)                     | ده "تذكرة الدخول" اللي في الكوكي. موقّعة بمفتاح سري، فمحدش يقدر يزوّرها. وشغالة في أي بيئة Node.                                                       |
| **zod**                     | بيتأكد إن البيانات اللي جاية صح (validation)    | أي حاجة جاية من المستخدم بتتفحص قبل ما تلمس قاعدة البيانات: الإيميل شكله صح، الكمية رقم موجب، إلخ.                                                   |
| **nodemailer**              | بيبعت إيميلات                                   | بيبعت كود التأكيد (6 أرقام) عن طريق Gmail.                                                                                                           |
| **sharp**                   | معالجة الصور                                    | بيمسح بيانات الـ GPS ونوع الموبايل من الصورة (خصوصية)، وبيصغّر الصور الكبيرة.                                                                         |
| **Leaflet + react-leaflet** | خرايط                                           | خريطة التبرعات واختيار المكان. مجانية ومش محتاجة API key (بتستخدم OpenStreetMap).                                                                    |
| **Recharts**                | رسوم بيانية                                     | رسوم صفحة الأثر ولوحات التحكم.                                                                                                                       |
| **lucide-react**            | أيقونات                                         | أيقونات خفيفة وموحّدة الشكل.                                                                                                                          |
| **@fontsource-variable**    | الخطوط (Outfit و Lexend و Cairo)                | الخطوط بتتحمّل من سيرفرنا مش من Google، فأسرع ومحدش بيتتبع الزوار. Cairo للعربي.                                                                      |
| **ESLint**                  | بيدوّر على أخطاء وحاجات غلط في الكود             | —                                                                                                                                                    |
| **Prettier**                | بيظبط شكل الكود (مسافات، أسطر)                  | كل الملفات شكلها واحد مهما مين كتبها.                                                                                                                |

---

## 3. شجرة الفولدرات: كل فولدر بيعمل إيه

```
Food-rescue/
├── prisma/                      قاعدة البيانات
│   ├── schema.prisma            تعريف كل الجداول (أهم ملف في الداتابيز)
│   ├── migrations/              تاريخ كل تغيير حصل في الجداول، بالترتيب
│   ├── seed.ts                  بيملأ الداتابيز بحسابات وتبرعات تجريبية
│   └── dev.db                   ملف قاعدة البيانات نفسه (مش بيترفع على GitHub)
│
├── public/                      ملفات بتتعرض زي ما هي (صور الصفحة الرئيسية وصور أنواع الأكل)
├── uploads/                     الصور اللي المتبرعين بيرفعوها (برا public عن قصد، ومش بتترفع على GitHub)
├── docs/                        الشرح ده
│
├── src/                         كل الكود بتاعنا
│   ├── proxy.ts                 بيشتغل قبل أي صفحة: يحدد اللغة، ويمنع الزوار من الصفحات الخاصة
│   │
│   ├── app/                     الصفحات والـ API (Next.js بيقرا الفولدرات دي كعناوين)
│   │   ├── globals.css          الألوان والخطوط والتصميم العام
│   │   ├── [lang]/              كل الصفحات. [lang] = en أو ar
│   │   │   ├── layout.tsx       الـ <html> بتاع كل صفحة (اللغة والاتجاه والخطوط)
│   │   │   ├── not-found.tsx    صفحة 404
│   │   │   ├── (public)/        صفحات عامة: فوق navbar وتحت footer
│   │   │   │   ├── page.tsx           الصفحة الرئيسية /
│   │   │   │   ├── donations/         تصفح الأكل /donations وتفاصيل تبرع /donations/12
│   │   │   │   ├── impact/            صفحة الأثر /impact
│   │   │   │   ├── users/[id]/        البروفايل العام لأي مستخدم
│   │   │   │   ├── login/ register/ forgot-password/   الدخول والتسجيل ونسيت الباسورد
│   │   │   │   └── [...rest]/         أي عنوان غلط → 404
│   │   │   └── (app)/           صفحات المستخدم المسجّل: فيها السايدبار الأخضر
│   │   │       ├── dashboard/         لوحة التحكم (متبرع / مستلم / أدمن)
│   │   │       ├── reservations/      الحجوزات
│   │   │       ├── notifications/     الإشعارات
│   │   │       ├── profile/           تعديل بياناتي والباسورد
│   │   │       ├── admin/             لوحة الإدارة
│   │   │       ├── donations/new/     إضافة تبرع
│   │   │       ├── donations/[id]/edit/  تعديل تبرع
│   │   │       ├── success/           شاشة "تم بنجاح"
│   │   │       └── verify-email/      إدخال كود تأكيد الإيميل
│   │   └── api/                 الـ API: أي عملية بتغيّر حاجة بتعدّي من هنا
│   │       ├── auth/            تسجيل، دخول، خروج، أنا مين، تأكيد الإيميل، نسيت الباسورد
│   │       ├── donations/       التبرعات وصورها
│   │       ├── reservations/    الحجز وتغيير حالته
│   │       ├── reviews/         التقييم
│   │       ├── notifications/   الإشعارات
│   │       ├── profile/         تعديل البروفايل والباسورد
│   │       ├── users/[id]/reviews/  تقييمات مستخدم (عام)
│   │       ├── impact/          أرقام الأثر (عام)
│   │       ├── uploads/[file]/  بيعرض صورة تبرع
│   │       └── admin/           عمليات الأدمن
│   │
│   ├── components/              قطع بتتستخدم في صفحات كتير
│   │   ├── ui/                  أساسيات: شكل الزراير، التابات، صندوق "متأكد؟"، السهم
│   │   ├── auth/                قطع فورمات الدخول: خانة الباسورد، خانة الكود، إلخ
│   │   ├── nav/                 الـ navbar والقايمة الجانبية للموبايل
│   │   ├── shell/               إطار صفحات المستخدم المسجّل (السايدبار + الشريط اللي فوق)
│   │   ├── map/                 الخرايط
│   │   └── charts/              تحميل الرسوم البيانية وقت الحاجة بس
│   │
│   ├── lib/                     المنطق (بيشتغل على السيرفر): الداتابيز، الدخول، القواعد، الإيميل، الأرقام
│   ├── i18n/                    اللغتين: dictionaries/en.ts و ar.ts فيهم كل نص في الموقع
│   └── generated/prisma/        كود بيعمله Prisma لوحده (ما بنعدّلوش)
│
└── ملفات الإعدادات: package.json, tsconfig.json, next.config.ts, ... (شرحهم في الجزء 5)
```

**ليه الفولدرات اللي بين قوسين زي `(public)` و `(app)`؟**
في Next.js، الفولدر اللي اسمه بين قوسين اسمه "route group". بيجمّع صفحات تحت نفس الـ layout، **من غير** ما يظهر في العنوان. يعني `app/[lang]/(public)/donations/page.tsx` عنوانها `/donations` مش `/public/donations`. عملنا جروبين لأن الصفحات العامة شكلها (navbar فوق وfooter تحت) مختلف عن صفحات المستخدم المسجّل (سايدبار أخضر).

**ليه `[lang]`؟**
القوسين المربعين معناهم "جزء متغيّر". `[lang]` بيكون `en` أو `ar`. الزائر عمره ما بيشوفه في العنوان: ملف `proxy.ts` بيضيفه من ورا (هنشرح ده في الجزء 9). الفايدة إن Next.js يجهّز نسخة جاهزة من كل صفحة لكل لغة.

**ليه `lib` منفصل عن `app/api`؟**
الـ route في `app/api` بيعمل حاجة واحدة: يستقبل الطلب ويرجّع الرد. المنطق الحقيقي (القواعد، الداتابيز) موجود في `lib`. كده الصفحات نفسها تقدر تستخدم نفس المنطق من غير ما تكلّم الـ API، والكود مش بيتكرر.

---

## 4. رحلة الطلب: من الزرار لحد قاعدة البيانات ورجوع

أي عملية بتغيّر حاجة (تسجيل، حجز، تقييم...) بتمشي في نفس الطريق:

```
1. الصفحة (UI)            المستخدم يضغط زرار → fetch("/api/...")
2. API route              ملف route.ts يستقبل الطلب
3. التحقق من الدخول        requireUser() / requireVerifiedUser(): انت مين؟ مسموحلك؟
4. التحقق من البيانات      parseBody(request, schema) بـ zod: البيانات صح؟
5. المنطق (lib)            الدالة اللي بتعمل الشغل الحقيقي، جوه transaction
6. Prisma                 db.donation.updateMany(...)
7. قاعدة البيانات          SQLite بتنفّذ وترجّع
8. الرد (response)         NextResponse.json({...}) أو خطأ بكود زي "donationTaken"
9. الواجهة                 تعرض النتيجة، أو الخطأ بلغة المستخدم
```

ولو أي خطوة فشلت (مش داخل، بيانات غلط، التبرع اتحجز)، بيترمي `ApiError`. الدالة `handle()` بتمسكه وتحوّله لرد JSON فيه كود الخطأ، والصفحة تعرض النص بتاعه بلغة الزائر.

### مثال كامل: مستلم بيحجز تبرع

**الخطوة 1: الصفحة تقرر تعرض زرار الحجز ولا لأ**
`src/app/[lang]/(public)/donations/[id]/page.tsx`، جوه الدالة `Actions`:

```tsx
if (donation.status === "available") {
  return (
    <ReserveCard title={t.donation.reserveTitle} free={t.donation.free}>
      {user.emailVerifiedAt ? (
        <ReserveButton donationId={donation.id} />
      ) : (
        // a confirmed email is needed to reserve (the API checks it too)
        ...رابط لصفحة تأكيد الإيميل
```

لو التبرع متاح والمستلم مأكّد إيميله، يظهر زرار "احجز الآن". لو مش مأكّد، يظهر له رابط يأكّد الأول.

**الخطوة 2: الضغط على الزرار**
`src/app/[lang]/(public)/donations/[id]/ReserveButton.tsx`:

```tsx
const res = await fetch("/api/reservations", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ donationId }),
});
const data = await res.json().catch(() => ({}));
if (!res.ok) {
  setError(errorText(data));
  router.refresh(); // e.g. someone else just reserved it: show the new state
  return;
}
router.push(`/success?type=reservation&id=${data.reservation.id}`);
```

- بيبعت طلب `POST` فيه رقم التبرع بس. **مش** بيبعت مين المستلم: السيرفر بيعرف ده من الكوكي، ومحدش يقدر يحجز باسم حد تاني.
- لو الرد فيه خطأ: يعرضه بلغة المستخدم (`errorText`)، ويعمل refresh للصفحة عشان لو حد تاني لحق حجزه، الصفحة تبيّن ده.
- لو نجح: يروح على شاشة النجاح.

**الخطوة 3: الـ API route**
`src/app/api/reservations/route.ts`:

```ts
const bodySchema = z.object({
  donationId: z
    .number({ error: "donationIdInvalid" })
    .int({ error: "donationIdInvalid" })
    .positive({ error: "donationIdInvalid" }),
});

export const POST = handle(async (request: Request) => {
  const receiver = await requireVerifiedUser("receiver"); // a confirmed email is needed to reserve
  const { donationId } = await parseBody(request, bodySchema);

  const reservation = await reserveDonation(receiver, donationId);
  return NextResponse.json({ reservation }, { status: 201 });
});
```

- `bodySchema`: الـ body لازم يبقى فيه `donationId` رقم صحيح موجب. أي حاجة تانية تترفض بالكود `donationIdInvalid`.
- `handle(...)`: غلاف بيمسك أي خطأ ويحوّله لرد JSON مناسب (شرحه في الجزء 7).
- `requireVerifiedUser("receiver")`: لازم تكون داخل، وحسابك مش موقوف، ودورك مستلم، وإيميلك متأكّد. أي واحدة ناقصة ترجع خطأ (401 أو 403).
- `parseBody`: يقرا الـ JSON ويفحصه بالـ schema.
- `reserveDonation`: الشغل الحقيقي في `lib/reservations.ts`.
- `status: 201` معناها "اتعمل حاجة جديدة".

**الخطوة 4: المنطق (أهم جزء)**
`src/lib/reservations.ts`، الدالة `reserveDonation`:

```ts
await expireOldDonations();
const now = new Date();

return db.$transaction(async (tx) => {
  const { count } = await tx.donation.updateMany({
    where: { id: donationId, status: "available", expiryTime: { gt: now }, donor: { status: "active" } },
    data: { status: "reserved" },
  });
```

- `expireOldDonations()`: الأول يحوّل أي تبرع وقته خلص لـ `expired`، عشان ما نحجزش أكل بايظ.
- `db.$transaction(...)`: كل اللي جوه بيحصل **مرة واحدة أو ما يحصلش خالص**. لو حاجة فشلت في النص، كله يرجع زي ما كان.
- **السطر ده هو اللي بيمنع الحجز المزدوج:** بنقول للداتابيز "غيّر الحالة لـ reserved **بشرط** إنه لسه available ووقته ما خلصش وصاحبه مش موقوف". لو اتنين ضغطوا في نفس اللحظة، الداتابيز بتنفّذ واحد بس، والتاني يلاقي الحالة بقت `reserved` فيرجع `count = 0`.

```ts
  if (count === 0) {
    const donation = await tx.donation.findUnique({ ... });
    if (!donation || donation.donor.status !== "active") throw new ApiError(404, "donationNotFound");
    if (donation.status === "expired" || donation.expiryTime <= now) {
      throw new ApiError(409, "donationExpired");
    }
    throw new ApiError(409, "donationTaken", { status: donation.status });
  }
```

لو ما اتغيّرش ولا صف، بنشوف السبب عشان نقول للمستخدم رسالة واضحة: التبرع مش موجود، ولا وقته خلص، ولا حد سبقك. `409` معناها "تعارض": الحاجة اتغيّرت.

```ts
  const reservation = await tx.reservation.create({
    data: { donationId, receiverId: receiver.id, status: "pending" },
    include: { donation: true },
  });

  await notify(
    {
      userId: reservation.donation.donorId,
      type: "reservation_created",
      params: noteParams(receiver.name, reservation.donation),
      link: "/reservations",
    },
    tx,
  );

  return reservation;
});
```

- يعمل صف الحجز بحالة `pending` (مستني المتبرع يأكّد).
- يبعت إشعار للمتبرع **جوه نفس الـ transaction** (`tx`). لو الإشعار فشل، الحجز نفسه يتلغي، فما ينفعش يحصل حجز من غير ما المتبرع يعرف.

**الخطوة 5: الداتابيز والرد**
Prisma بيحوّل الكلام ده لـ SQL. SQLite بتنفّذه وترجّع. الـ route يرجّع `{ reservation }` بكود 201، والزرار يودّي المستخدم على `/success`.

**لو شلنا الشرط `status: "available"` من السطر بتاع `updateMany`؟** اتنين مستلمين يقدروا يحجزوا نفس الأكل، والمتبرع يلاقي اتنين جايين ياخدوا نفس الحاجة. عشان كده السطر ده من أهم سطور المشروع.

---

## 5. ملفات الإعدادات اللي في أول المشروع

### `package.json`: بطاقة تعريف المشروع

فيه اسم المشروع، والأوامر (`scripts`)، والمكتبات اللي محتاجها.

**الأوامر (`scripts`):**

```json
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "eslint",
"postinstall": "prisma generate",
"seed": "tsx prisma/seed.ts",
"format": "prettier --write .",
"format:check": "prettier --check ."
```

| الأمر            | بيعمل إيه                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run dev`    | يشغّل نسخة التطوير: بتتحدّث لوحدها مع كل تعديل، لكنها بطيئة في التنقل.                                             |
| `npm run build`  | يجهّز النسخة الحقيقية السريعة (يترجم ويضغط كل الكود).                                                             |
| `npm start`      | يشغّل النسخة اللي اتجهّزت بـ `build`.                                                                              |
| `npm run lint`   | يدوّر على أخطاء في الكود.                                                                                         |
| `postinstall`    | بيشتغل لوحده بعد `npm install`: يعمل كود Prisma (`src/generated/prisma`). من غيره المشروع مش هيشتغل بعد التسطيب. |
| `npm run seed`   | يملأ الداتابيز بالبيانات التجريبية. `tsx` بيشغّل ملف TypeScript على طول.                                          |
| `npm run format` | يظبط شكل كل الملفات بـ Prettier.                                                                                 |

**المكتبات:** `dependencies` محتاجينها والموقع شغال. `devDependencies` محتاجينها وإحنا بنكتب الكود بس (TypeScript, ESLint, Prettier, Tailwind, Prisma CLI). شرحنا كل مكتبة في الجزء 2. فيه كمان:

- `@prisma/adapter-better-sqlite3`: الوصلة بين Prisma و SQLite.
- `@react-leaflet/core`: جزء أساسي من react-leaflet، بنستخدمه لبناء الخريطة بتاعتنا (`LeafletMap`).
- `react-is`: Recharts محتاجها عشان يشتغل.
- `@types/...`: تعريفات الأنواع لمكتبات مكتوبة بـ JavaScript، عشان TypeScript يفهمها.
- `@next/env`: بيقرا ملف `.env.local` بنفس طريقة Next.js (بنستخدمه في `prisma.config.ts` و`seed.ts`).
- `@tailwindcss/turbopack`: بيخلّي Tailwind يشتغل مع Turbopack (اللي Next بيبني بيه).

### `package-lock.json`

بيسجّل **النسخة بالظبط** من كل مكتبة اتسطّبت (ومكتبات المكتبات). عشان أي حد يعمل `npm install` ياخد نفس النسخ بالظبط وما يحصلش "عندي شغال وعندك لأ". بيتعمل لوحده وما بنعدّلوش بإيدنا.

### `tsconfig.json`: إعدادات TypeScript

أهم السطور:

```json
"strict": true,
```

أشد درجة فحص: مثلًا ما ينفعش تستخدم قيمة ممكن تكون `null` من غير ما تتأكد الأول. بيمنع أخطاء كتير.

```json
"noEmit": true,
```

TypeScript بيفحص بس وما بيطلّعش ملفات. Next.js هو اللي بيبني.

```json
"paths": { "@/*": ["./src/*"] }
```

بيخلّينا نكتب `import { db } from "@/lib/db"` بدل `"../../../lib/db"`. `@` معناها فولدر `src`.

```json
"plugins": [{ "name": "next" }]
```

إضافة Next.js: بتعرّف أنواع زي `PageProps<"/[lang]/dashboard">` اللي بتقول بالظبط الصفحة دي بتاخد إيه.

### `next.config.ts`: إعدادات Next.js

```ts
cacheComponents: true,
```

بيشغّل طريقة "Partial Prerendering": الأجزاء الثابتة من الصفحة (العناوين والنصوص) بتتجهّز مرة وقت `build` وتتبعت فورًا، والأجزاء اللي بتتغير (الأرقام، بيانات المستخدم) بتيجي بعدها. عشان كده بتشوف في الكود `<Suspense>` كتير: ده اللي بيفصل بين الجزء الثابت والجزء اللي بيتحمّل.

```ts
partialPrefetching: true,
```

لما لينك يظهر في الشاشة، Next.js يجهّز الصفحة اللي بيودّي عليها في الخلفية، فلما تضغط تفتح على طول.

```ts
turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } }
```

بيقول لـ Turbopack (أداة البناء) إن ملفات CSS تعدّي على Tailwind الأول.

### `eslint.config.mjs`

بياخد قواعد Next.js الجاهزة (`core-web-vitals` للسرعة و`typescript`)، وبيقول ما يفحصش `.next` ولا `src/generated` (دول مش كودنا).

### `.prettierrc.json` و `.prettierignore`

إعدادات Prettier: السطر لحد 120 حرف، علامات تنصيص `"`، فاصلة في آخر الليستات، وترتيب كلاسات Tailwind تلقائي. `.prettierignore` فيه الحاجات اللي ما يلمسهاش (المولّدة والـ migrations والصور).

### `.gitattributes`

بيخلّي نهاية السطور في كل الملفات على نظام واحد (`LF`) حتى على Windows، عشان Git وPrettier ما يقولوش إن الملف اتغيّر وهو ما اتغيّرش.

### `.vscode/settings.json` و `extensions.json`

VS Code يظبط شكل الملف بـ Prettier أول ما تحفظ، ويقترح الإضافات اللي المشروع محتاجها.

### `prisma.config.ts`: إعدادات Prisma

```ts
loadEnvConfig(process.cwd());
```

Prisma 7 ما بيقراش `.env.local` لوحده، فبنقرأه إحنا بنفس طريقة Next.

```ts
schema: "prisma/schema.prisma",
migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
datasource: { url: env("DATABASE_URL") },
```

فين ملف الجداول، فين الـ migrations، إزاي يملأ البيانات التجريبية، وفين قاعدة البيانات.

### `.env.example` و `.env.local`

`.env.local` فيه الأسرار (مش بيترفع على GitHub). `.env.example` نسخة منه من غير قيم حقيقية، بتترفع عشان كل حد يعرف محتاج يحط إيه.

| المتغير                   | معناه                                           | لو مش موجود                                                                                        |
| ------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`            | مكان ملف الداتابيز: `file:./prisma/dev.db`      | الموقع ما يشتغلش (`db.ts` بيرمي خطأ واضح).                                                         |
| `JWT_SECRET`              | مفتاح سري طويل بيوقّع كوكي الدخول وأكواد الإيميل | ما حدش يقدر يدخل. ولو قصير (أقل من 32 حرف) بيترفض عن قصد.                                          |
| `SMTP_USER` / `SMTP_PASS` | إيميل Gmail و"App Password" بتاعه، لبعت الأكواد | في التطوير: الإيميل بيتطبع في التيرمنال بدل ما يتبعت. في النسخة الحقيقية: البعت يفشل برسالة واضحة. |
| `SMTP_FROM_NAME`          | اسم المرسل (اختياري)                            | الافتراضي "Food Rescue".                                                                           |

### `.gitignore`

الحاجات اللي ما تترفعش على GitHub:

- `node_modules`، `.next`، `src/generated/prisma`: بتتعمل لوحدها.
- `.env*` (ما عدا `.env.example`): أسرار.
- `*.db`: قاعدة البيانات. فيها بيانات ناس حقيقية، وكل واحد عنده نسخته.
- `/uploads`: صور المستخدمين.
- `/design`: ملفات التصميم المرجعية (من Stitch).

### `src/proxy.ts`: الحارس اللي على الباب

بيشتغل **قبل أي صفحة** (مش الـ API).

```ts
const PRIVATE_PAGES = ["/dashboard", "/profile", "/admin", "/success", "/verify-email"];

export function proxy(request: NextRequest) {
  if (PRIVATE_PAGES.includes(request.nextUrl.pathname) && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
```

لو رايح صفحة خاصة ومعندكش كوكي دخول أصلًا، يرجّعك لـ `/login` على طول. ده فحص سريع بس: كل صفحة بتتأكد تاني إن الكوكي سليم ودورك مسموح.

```ts
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}
```

يقرا اللغة من كوكي `lang` (والافتراضي إنجليزي)، ويحوّل `/donations` من جوه لـ `/ar/donations` أو `/en/donations`. ده `rewrite` مش `redirect`، يعني العنوان اللي في المتصفح ما بيتغيّرش.

```ts
export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
```

يشتغل على الصفحات بس: مش على `api/` ولا ملفات Next الداخلية (`_next/`) ولا أي ملف فيه نقطة (زي `favicon.ico`).

**لو شلنا `proxy.ts`؟** الصفحات مش هتلاقي `[lang]`، فكل حاجة تبقى 404.

---

## 6. قاعدة البيانات

### الفكرة

قاعدة البيانات **SQLite**: ملف واحد `prisma/dev.db`. بنوصفها في `prisma/schema.prisma`، وPrisma بيحوّل الوصف ده لجداول، وبيعمل لنا كود TypeScript نكلّمها بيه.

**الخطوات لما نغيّر حاجة في الجداول:**

1. نعدّل `schema.prisma`.
2. `npx prisma migrate dev --name what-changed` يعمل ملف SQL جديد في `migrations/` وينفّذه.
3. على أي جهاز تاني: `npx prisma migrate deploy` ينفّذ الـ migrations اللي لسه ما اتنفّذتش.

### `prisma/schema.prisma` سطر بسطر

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}
```

"اعمل كود العميل (Prisma Client) وحطه في `src/generated/prisma`". ده الكود اللي بنستورده في `db.ts`.

```prisma
datasource db {
  provider = "sqlite"
}
```

نوع قاعدة البيانات SQLite. مكانها جاي من `prisma.config.ts` (`DATABASE_URL`).

#### الـ Enums (القيم المسموحة)

```prisma
enum Role { donor receiver admin }
enum UserStatus { active suspended }
enum DonationStatus { available reserved completed expired removed }
enum ReservationStatus { pending confirmed completed cancelled }
```

الـ enum معناه "الحقل ده ما ياخدش غير القيم دي". SQLite بيخزنها كنص، لكن Prisma وTypeScript بيمنعوا أي قيمة غيرها، فمثلًا ما ينفعش حالة تبرع تبقى `"availble"` بالغلط.

#### جدول `User` (المستخدمين)

```prisma
model User {
  id            Int        @id @default(autoincrement())
```

`id` رقم مميز لكل مستخدم. `@id` = ده المفتاح الأساسي (primary key). `autoincrement` = بيزيد لوحده 1، 2، 3...

```prisma
  name          String
  email         String     @unique
```

`@unique`: ما ينفعش مستخدمين بنفس الإيميل. الداتابيز نفسها بتمنع ده، حتى لو اتنين سجّلوا في نفس اللحظة.

```prisma
  passwordHash  String
```

**الـ hash** بتاع الباسورد، مش الباسورد نفسه (الجزء 7، `password.ts`).

```prisma
  role          Role
  status        UserStatus @default(active)
```

الدور، والحالة (أي حساب جديد بيبدأ `active`، والأدمن يقدر يخليه `suspended`).

```prisma
  phone         String?
  address       String?
  lat           Float?
  lng           Float?
```

علامة `?` معناها "اختياري" (ممكن يبقى `null`). `lat`/`lng` = خط العرض وخط الطول لمكان المستخدم، وبنستخدمهم عشان نبعت إشعار للمستلمين القريبين من أي تبرع جديد.

```prisma
  ratingAverage Float      @default(0)
  ratingCount   Int        @default(0)
```

متوسط التقييم وعدده. ممكن نحسبهم كل مرة من جدول التقييمات، لكن بنخزنهم عشان العرض يبقى أسرع، وبنعيد حسابهم مع كل تقييم جديد (`refreshRating`).

```prisma
  createdAt     DateTime   @default(now())
  emailVerifiedAt DateTime?
  sessionVersion  Int       @default(0)
```

- `createdAt`: إمتى سجّل (بيتحط لوحده).
- `emailVerifiedAt`: إمتى أكّد إيميله. `null` = لسه ما أكّدش: يقدر يدخل ويتفرج، بس ما يقدرش ينشر أو يحجز أو يقيّم.
- `sessionVersion`: رقم بيزيد لما الباسورد يتغيّر. أي توكن دخول قديم فيه رقم أقل، فيترفض. كده تغيير الباسورد بيطلّع الشخص من كل الأجهزة.

```prisma
  donations       Donation[]
  reservations    Reservation[]
  reviewsWritten  Review[]       @relation("ReviewReviewer")
  reviewsReceived Review[]       @relation("ReviewReviewee")
  notifications   Notification[]
  emailCodes      EmailCode[]
```

دي **علاقات** مش أعمدة: "المستخدم ليه تبرعات كتير، وحجوزات كتير...". مش بتتخزن في جدول المستخدمين، لكن بتخلّينا نكتب مثلًا `include: { donations: true }`.
التقييمات ليها علاقتين بالمستخدم (اللي كتب واللي اتكتب عنه)، فلازم أسامي (`"ReviewReviewer"` و`"ReviewReviewee"`) عشان Prisma يفرّق بينهم.

```prisma
  @@map("users")
}
```

اسم الجدول في الداتابيز `users` (جمع وحروف صغيرة)، والموديل في الكود `User`.

**ليه المستخدمين عمرهم ما بيتمسحوا؟** لو مستخدم اتمسح، حجوزاته وتقييماته وإشعاراته تبقى بتشاور على حاجة مش موجودة. عشان كده كل علاقة بالمستخدم فيها `onDelete: Restrict`: الداتابيز **ترفض** تمسح مستخدم ليه بيانات. الأدمن بيوقف الحساب (`suspended`) بدل ما يمسحه.

#### جدول `EmailCode` (أكواد الإيميل)

```prisma
model EmailCode {
  id        Int       @id @default(autoincrement())
  userId    Int
  purpose   String          // "verify" أو "reset"
  codeHash  String          // hash للكود، مش الكود نفسه
  expiresAt DateTime        // بعد 10 دقايق
  attempts  Int       @default(0)   // كام محاولة غلط
  usedAt    DateTime?               // إمتى اتستخدم (null = لسه)
  createdAt DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, purpose])
  @@map("email_codes")
}
```

- `@relation(fields: [userId], references: [id])`: العمود `userId` بيشاور على `id` في جدول المستخدمين. ده اسمه **foreign key**: الداتابيز ما تقبلش `userId` مش موجود.
- `onDelete: Cascade`: لو المستخدم اتمسح، أكواده تتمسح معاه (عكس `Restrict`). الأكواد مالهاش قيمة من غير صاحبها.
- `@@index([userId, purpose])`: **فهرس**، زي فهرس الكتاب: بيخلّي البحث عن "آخر كود للمستخدم ده للغرض ده" سريع جدًا بدل ما الداتابيز تقرا الجدول كله.
- **ليه بنخزن hash؟** لو حد سرق نسخة من الداتابيز، ما يقدرش يعرف الأكواد ويدخل حسابات الناس.

#### جدول `RateLimitHit` (عدّاد المحاولات)

```prisma
model RateLimitHit {
  id        Int      @id @default(autoincrement())
  key       String          // مثلًا "forgot:ip:1.2.3.4"
  createdAt DateTime @default(now())

  @@index([key, createdAt])
  @@map("rate_limit_hits")
}
```

كل طلب حساس (تسجيل، نسيت الباسورد...) بيضيف صف. لو المفتاح ليه صفوف كتير في وقت قصير، الطلب يترفض. بنخزنه في الداتابيز (مش في الذاكرة) عشان ما يتنسيش لو السيرفر اتقفل واشتغل تاني. الفهرس على `[key, createdAt]` عشان "عدّ الصفوف بتاعة المفتاح ده في آخر ساعة" يبقى سريع.

#### جدول `Donation` (التبرعات)

```prisma
model Donation {
  id          Int            @id @default(autoincrement())
  donorId     Int                       // مين المتبرع
  foodType    String                    // "bakery", "cooked_meals"... (القيم في lib/donation-rules.ts)
  description String
  quantity    Float                     // Float عشان 2.5 كيلو مثلًا
  unit        String                    // "kg", "meals"...
  imageFile   String?                   // اسم ملف الصورة في uploads/ (null = من غير صورة)
  expiryTime  DateTime                  // الأكل صالح لحد إمتى
  pickupStart DateTime                  // الاستلام من...
  pickupEnd   DateTime                  // ...لحد
  address     String
  lat         Float
  lng         Float
  notes       String?                   // ملاحظات للمستلم
  status      DonationStatus @default(available)
  createdAt   DateTime       @default(now())

  donor        User          @relation(fields: [donorId], references: [id], onDelete: Restrict)
  reservations Reservation[]

  @@index([donorId])
  @@index([status])
  @@map("donations")
}
```

- `foodType` و`unit` نص عادي مش enum، لأن القيم المسموحة موجودة في الكود (`FOOD_TYPES` و`UNITS`) وzod بيفحصها. كده إضافة نوع أكل جديد ما تحتاجش migration.
- **ليه `imageFile` اسم ملف بس؟** الصورة نفسها في فولدر `uploads/`، والداتابيز فيها الاسم. تخزين صور جوه الداتابيز بيكبّرها جدًا ويبطّأها.
- الفهارس: `donorId` (تبرعات متبرع معيّن، في لوحة التحكم) و`status` (كل المتاح، في صفحة التصفح). دول أكتر استعلامين بيتعملوا.

#### جدول `Reservation` (الحجوزات)

```prisma
model Reservation {
  id          Int               @id @default(autoincrement())
  donationId  Int
  receiverId  Int
  status      ReservationStatus @default(pending)
  reservedAt  DateTime          @default(now())
  completedAt DateTime?                  // إمتى اتسلّم (للرسوم البيانية "استلامات كل يوم")

  donation Donation @relation(fields: [donationId], references: [id], onDelete: Cascade)
  receiver User     @relation(fields: [receiverId], references: [id], onDelete: Restrict)
  reviews  Review[]

  @@index([donationId])
  @@index([receiverId])
  @@map("reservations")
}
```

- التبرع لو اتمسح، حجوزاته تتمسح معاه (`Cascade`). المستلم ما ينفعش يتمسح وليه حجوزات (`Restrict`).
- **ليه الحجز جدول لوحده؟** نفس التبرع ممكن يتحجز ويتلغي ويتحجز تاني من حد تاني. كل محاولة صف لوحدها، فعندنا تاريخ كامل.

#### جدول `Review` (التقييمات)

```prisma
model Review {
  id            Int      @id @default(autoincrement())
  reservationId Int                  // التقييم ده عن أنهي استلام
  reviewerId    Int                  // مين كتب (المستلم)
  revieweeId    Int                  // عن مين (المتبرع)
  rating        Int                  // 1 لـ 5
  comment       String?
  createdAt     DateTime @default(now())
  ...
  @@unique([reservationId, reviewerId])
  @@index([reviewerId])
  @@index([revieweeId])
  @@map("reviews")
}
```

- `@@unique([reservationId, reviewerId])`: نفس الشخص ما يقدرش يقيّم نفس الاستلام مرتين. **الداتابيز نفسها** بتمنعها، فحتى لو اتبعت طلبين في نفس اللحظة، واحد بس هينجح.
- الـ 1 لـ 5 متأمّن في الـ SQL نفسه: `CHECK ("rating" BETWEEN 1 AND 5)` في ملف الـ migration. يعني حتى لو حصل خطأ في الكود، الداتابيز ترفض تقييم 7.

#### جدول `Notification` (الإشعارات)

```prisma
model Notification {
  id        Int      @id @default(autoincrement())
  userId    Int
  message   String           // نسخة إنجليزي من الرسالة (للسجلات)
  type      String           // "reservation_created", "donation_nearby"...
  link      String?          // الضغط عليه يودّي فين
  params    String?          // JSON بالتفاصيل: {"name":"سارة","qty":10,...}
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())
  ...
  @@index([userId, isRead])
  @@map("notifications")
}
```

- **ليه `params` بدل ما نخزن الرسالة؟** لو خزنّا "سارة حجزت 10 وجبات" بالعربي، الإنجليزي هيشوفها عربي. فبنخزن **النوع + التفاصيل**، وكل زائر بيشوف الرسالة متكوّنة بلغته وقت العرض.
- الفهرس `[userId, isRead]` عشان "عدد الإشعارات اللي ما اتقرتش" (الرقم الأحمر على الجرس) بيتحسب كل 30 ثانية، فلازم يبقى سريع.

### `prisma/migrations/`: تاريخ الجداول

كل فولدر = تغيير واحد، واسمه تاريخ + وصف، وجواه `migration.sql`:

| الـ migration                          | عمل إيه                                                                                                                                                         |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `20261127164450_init`                  | أول نسخة من كل الجداول.                                                                                                                                         |
| `20261127181129_restrict_user_deletes` | خلّى كل العلاقات بالمستخدمين `Restrict` (ما ينفعش تمسح مستخدم ليه بيانات).                                                                                       |
| `20261128143028_notification_params`   | ضاف عمود `params` للإشعارات (عشان تتعرض بلغة القارئ).                                                                                                           |
| `20261129100000_donation_photo_file`   | الصور بقت ملفات مرفوعة (`imageFile`) بدل لينكات (`imageUrl`).                                                                                                   |
| `20261201160000_email_verification`    | ضاف `emailVerifiedAt` و`sessionVersion`، وجدولي `email_codes` و`rate_limit_hits`. واعتبر الحسابات القديمة متأكّدة، عشان محدش من المستخدمين الموجودين يتقفل فجأة. |

`migration_lock.toml` بيقول إن الـ migrations دي معمولة لـ SQLite.

**ليه migrations ومش بنعدّل الداتابيز بإيدنا؟** عشان أي جهاز (جهاز زميلك، السيرفر الحقيقي) يوصل لنفس الجداول بالظبط بأمر واحد، ونعرف إمتى وإزاي كل حاجة اتغيّرت.

### `prisma/seed.ts`: البيانات التجريبية

بيعمل 7 حسابات تجريبية (أدمن، 3 متبرعين، 3 مستلمين) كلهم بباسورد `Password123` وإيميلهم متأكّد، و8 تبرعات.

```ts
const user = await db.user.upsert({ where: { email: u.email }, update: data, create: data });
```

`upsert` = لو موجود حدّثه، لو مش موجود اعمله. عشان كده تشغيل `npm run seed` كذا مرة ما بيكرّرش الحسابات.

```ts
await db.donation.deleteMany({ where: { donorId: { in: donorIds } } });
```

بيمسح تبرعات **الحسابات التجريبية بس** (وصورها) ويعملها من جديد بمواعيد جديدة من دلوقتي. بيانات أي حد تاني ما بتتلمسش.

### `src/lib/db.ts`: الوصلة الوحيدة بالداتابيز

```ts
function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is missing. Copy .env.example to .env.local.");
  }
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}
```

يفتح الداتابيز. لو `DATABASE_URL` مش موجود، يقول رسالة واضحة بدل خطأ غامض.

```ts
const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db = globalForDb.db ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
```

في التطوير، Next.js بيعيد تحميل الملفات مع كل تعديل. من غير الحركة دي كان هيفتح وصلة جديدة بالداتابيز كل مرة لحد ما الوصلات تخلص. فبنحفظ الوصلة في `globalThis` (مكان بيفضل موجود بين التحميلات) ونستخدمها تاني.

**في أي مكان في المشروع:** `import { db } from "@/lib/db"` وبعدين `db.user.findMany(...)`.

---

## 7. فولدر `src/lib`: المنطق كله

كل ملف هنا بيشتغل على السيرفر بس، ما عدا `donation-rules.ts` و`photo-type.ts` و`photo-url.ts`: دول ما فيهمش داتابيز ولا ملفات، فالمتصفح كمان بيستخدمهم. الـ API routes والصفحات بيستخدموا الدوال دي.

### 7.1 الدخول والأمان

#### `lib/password.ts`: تشفير الباسورد

```ts
const ROUNDS = 10;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

- **hash** = تحويل في اتجاه واحد: من الباسورد تطلع نص زي `$2b$10$Xy...`، لكن من النص ده ما ينفعش ترجع للباسورد.
- bcrypt بيضيف "ملح" (salt) عشوائي لكل باسورد، فحتى لو اتنين ليهم نفس الباسورد، الـ hash بتاعهم مختلف.
- `ROUNDS = 10`: درجة البطء. كل ما الرقم يزيد، تخمين الباسورد يبقى أبطأ على المهاجم (وعلى السيرفر كمان). 10 هو الرقم الشائع.
- `verifyPassword`: عند الدخول، bcrypt بيعمل hash للباسورد المكتوب ويقارنه بالمتخزن.

#### `lib/session.ts`: كوكي الدخول (JWT)

**JWT** = نص فيه بيانات (رقم المستخدم) + **توقيع**. التوقيع معمول بمفتاح سري (`JWT_SECRET`) عند السيرفر بس. لو حد غيّر حرف واحد في التوكن، التوقيع يبقى غلط ويترفض.

```ts
export const SESSION_COOKIE = "fr_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
```

اسم الكوكي، والدخول يفضل 7 أيام.

```ts
function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short (min 32 chars). See .env.example.");
  }
  return new TextEncoder().encode(secret);
}
```

بيرفض أي مفتاح أقصر من 32 حرف، لأن المفتاح القصير ممكن يتخمّن وساعتها أي حد يقدر يعمل توكن مزوّر ويدخل بأي حساب.

```ts
export async function createSession(userId: number, sessionVersion: number): Promise<void> {
  const token = await new SignJWT({ sv: sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecret());
```

بيعمل التوكن: جواه رقم المستخدم (`sub`) ورقم الجلسة (`sv`) ووقت الانتهاء، وبيوقّعه بـ HS256.

```ts
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript in the browser cannot read it
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}
```

- `httpOnly`: أي JavaScript في الصفحة (حتى لو كود خبيث اتحقن) **ما يقدرش يقرا الكوكي**. ده بيحمي من سرقة الجلسة (XSS).
- `secure`: في النسخة الحقيقية الكوكي بيتبعت على HTTPS بس.
- `sameSite: "lax"`: المتصفح ما يبعتش الكوكي مع طلبات `POST` جاية من مواقع تانية. ده بيحمي من هجوم CSRF (موقع تاني يعمل عمليات باسمك).

```ts
export async function readSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    const sessionVersion = typeof payload.sv === "number" ? payload.sv : 0;
    return Number.isInteger(userId) && userId > 0 ? { userId, sessionVersion } : null;
  } catch {
    return null;
  }
}
```

بيقرا الكوكي ويتأكد من التوقيع وإن التوكن ما انتهاش. أي مشكلة = `null` (مش داخل). `algorithms: ["HS256"]` بتمنع حيلة معروفة إن المهاجم يغيّر نوع التوقيع.

```ts
export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
```

الخروج = مسح الكوكي.

#### `lib/auth.ts`: مين داخل؟

```ts
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  phone: true,
  address: true,
  lat: true,
  lng: true,
  ratingAverage: true,
  ratingCount: true,
  createdAt: true,
  emailVerifiedAt: true,
} as const;
```

الحقول اللي ينفع تتبعت للمتصفح. **ما فيهاش `passwordHash` ولا `sessionVersion`**. أي مكان بيجيب مستخدم عشان يبعته بيستخدم القائمة دي، فما ينفعش الـ hash يتسرّب بالغلط.

```ts
async function sessionUser() {
  const session = await readSession();
  if (!session) return null;
  const version = await db.user.findUnique({ where: { id: session.userId }, select: { sessionVersion: true } });
  if (!version || version.sessionVersion !== session.sessionVersion) return null;
  return db.user.findUnique({ where: { id: session.userId }, select: publicUserSelect });
}
```

بيقرا الكوكي، وبعدين **بيروح للداتابيز كل مرة**. لو رقم الجلسة اللي في التوكن مختلف عن اللي في الداتابيز (الباسورد اتغيّر)، يتعامل كأنه مش داخل.
**ليه كل مرة للداتابيز؟** عشان لو الأدمن وقف حساب، أو الباسورد اتغيّر، الشخص يتقفل **فورًا** مش بعد 7 أيام لما التوكن يخلص.

```ts
export async function requireUser(...roles: Role[]) {
  const user = await sessionUser();
  if (!user) throw new ApiError(401, "loginRequired");
  if (user.status === "suspended") throw new ApiError(403, "suspended");
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw new ApiError(403, "forbidden");
  }
  return user;
}
```

للـ API. `requireUser()` = أي حد داخل. `requireUser("admin")` = أدمن بس. `requireUser("donor", "receiver")` = واحد من الاتنين.

- `401` = "مش عارفين انت مين" (سجّل دخول).
- `403` = "عارفينك، بس مش مسموحلك".

```ts
export async function getCurrentUser() {
  const user = await sessionUser();
  return user && user.status === "active" ? user : null;
}
```

للصفحات: بيرجّع المستخدم أو `null` من غير ما يرمي خطأ، فالصفحة تقرر تعرض إيه.

```ts
export async function requireVerifiedUser(...roles: Role[]) {
  const user = await requireUser(...roles);
  if (!user.emailVerifiedAt) throw new ApiError(403, "emailNotVerified");
  return user;
}
```

زي `requireUser` + لازم يكون أكّد إيميله. بيتستخدم في: نشر تبرع، الحجز، التقييم.

#### `lib/api.ts`: الأخطاء والتحقق في الـ API

```ts
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    public params?: Params,
    public fields?: FieldErrors,
  ) {
    super(translateError(en, code, params));
  }
}
```

خطأ مقصود. `status` = كود HTTP (400، 404، 409...). `code` = مفتاح النص في القاموس (مثلًا `"donationTaken"`). `params` = قيم بتتحط في النص. `fields` = خطأ لكل خانة في الفورم. ونوع `ErrorCode` بيمنع إننا نكتب كود مالوش نص في القاموس.

```ts
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const toCode = (message: string): ErrorCode => (isErrorCode(en, message) ? message : "invalidValue");
  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    fields[key] ??= toCode(issue.message);
  }
  throw new ApiError(400, toCode(result.error.issues[0].message), undefined, fields);
}
```

بيفحص القيمة بـ zod. لو فيها أخطاء، بيجمعها: لكل خانة أول خطأ فيها، فالفورم يعرض كل خطأ تحت الخانة بتاعته. رسائل zod عندنا هي أكواد أخطاء، وأي رسالة مش معروفة تبقى `"invalidValue"`.

```ts
export async function parseBody(request, schema) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "invalidJson");
  }
  return validate(schema, body);
}
```

يقرا الـ JSON من الطلب ويفحصه. JSON بايظ = 400.

`parseQuery` نفس الفكرة للـ `?a=1&b=2` (والقيم الفاضية بتتجاهل). `parseId` بيحوّل `[id]` لرقم صحيح موجب أو يرجّع 404.

```ts
export function handle(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      unstable_rethrow(error);
      if (error instanceof ApiError) {
        return NextResponse.json(
          { error: error.message, code: error.code, ...params, ...fields },
          { status: error.status },
        );
      }
      console.error(error);
      return NextResponse.json({ error: en.errors.generic, code: "generic" }, { status: 500 });
    }
  };
}
```

كل route ملفوف بـ `handle`:

- `ApiError` → رد JSON بالكود والحالة.
- أي خطأ تاني (bug) → يتكتب في سجل السيرفر، والمستخدم ياخد رسالة عامة "حصل خطأ". **تفاصيل الخطأ ما بتطلعش للمستخدم**، عشان ما نكشفش حاجة عن السيرفر.
- `unstable_rethrow`: إشارات Next.js الداخلية (مش أخطاء حقيقية) تعدّي من غير ما نمسكها.

#### `lib/validation.ts`: قواعد الدخول والتسجيل

```ts
export const ROLES = ["donor", "receiver", "admin"] as const;
const SIGNUP_ROLES = ["donor", "receiver"] as const;
```

**الأدمن ما ينفعش يتعمل من فورم التسجيل.** حتى لو حد بعت `role: "admin"` بإيده، zod يرفضه.

```ts
const email = z
  .string({ error: "emailRequired" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "emailInvalid" }));
```

الإيميل: يشيل المسافات ويحوّل لحروف صغيرة (عشان `Sara@X.com` و`sara@x.com` يبقوا نفس الحساب)، وبعدين يتأكد إن شكله إيميل.

```ts
export const registerSchema = z.object({
  name: z.string(...).trim().min(2).max(100),
  email,
  password: z.string(...).min(8).max(200),
  role: z.enum(SIGNUP_ROLES),
  phone: ..., address: ..., lat: ..., lng: ...   // اختياري
});
```

الباسورد 8 حروف على الأقل. والـ `max` في كل حاجة عشان محدش يبعت نص مليون حرف يبطّأ السيرفر.

```ts
const code = z
  .string()
  .transform((s) => s.replace(/\s+/g, ""))
  .pipe(z.string().regex(/^\d{6}$/));
```

كود الإيميل: يشيل أي مسافات (عشان لو حد لصق "123 456") ولازم يبقى 6 أرقام بالظبط.

#### `lib/email-codes.ts`: أكواد الـ 6 أرقام

```ts
const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;
export const RESEND_SECONDS = 60;
```

الكود صالح 10 دقايق، 5 محاولات غلط وبعدها يقفل، وما ينفعش تطلب كود جديد غير بعد 60 ثانية.

```ts
function hashCode(userId: number, purpose: CodePurpose, code: string): string {
  return createHmac("sha256", secret()).update(`${purpose}:${userId}:${code}`).digest("hex");
}
```

بنخزن **HMAC** للكود: hash بمفتاح سري. ومعاه رقم المستخدم والغرض، فكود "تأكيد الإيميل" ما ينفعش يتستخدم في "تغيير الباسورد"، ولا كود حد ينفع لحد تاني.
**ليه HMAC مش hash عادي؟** الأكواد 6 أرقام بس (مليون احتمال). hash عادي يتكسر في ثانية بتجربة المليون. مع HMAC، من غير المفتاح السري ما ينفعش تجرّب.

```ts
function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}
```

مقارنة "في وقت ثابت": المقارنة العادية بتقف عند أول حرف مختلف، فالوقت ممكن يكشف كام حرف صح. `timingSafeEqual` بياخد نفس الوقت دايمًا.

```ts
export async function sendCode(user, purpose) {
  const wait = await resendWaitSeconds(user.id, purpose);
  if (wait > 0) throw new ApiError(429, "resendTooSoon", { seconds: wait });

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.$transaction([
    db.emailCode.updateMany({ where: { userId: user.id, purpose, usedAt: null }, data: { usedAt: now } }),
    db.emailCode.create({ data: { userId: user.id, purpose, codeHash: hashCode(...), expiresAt: ... } }),
  ]);
  try {
    await sendMail(codeEmail({ locale: await requestLocale(), purpose, to: user.email, name: user.name, code }));
  } catch (error) {
    throw new ApiError(502, "emailSendFailed");
  }
}
```

- `randomInt` من مكتبة `crypto`: عشوائي بجد (مش `Math.random` اللي ممكن يتوقّع).
- `padStart(6, "0")`: الرقم 42 يبقى "000042".
- أي كود قديم مش مستخدم بيتلغي، والجديد بيتعمل، **في transaction واحد**: فيه دايمًا كود واحد بس شغال.
- الإيميل بيتبعت بلغة الزائر (من كوكي `lang`).

```ts
export async function checkCode(userId, purpose, code, now = new Date()) {
  const current = await db.emailCode.findFirst({ where: { userId, purpose, usedAt: null }, orderBy: { createdAt: "desc" } });
  if (!current) throw new ApiError(400, "codeInvalid");
  if (current.attempts >= MAX_ATTEMPTS) throw new ApiError(400, "codeTooManyAttempts");
  if (current.expiresAt <= now) throw new ApiError(400, "codeExpired");

  if (!sameHash(current.codeHash, hashCode(userId, purpose, code))) {
    const { attempts } = await db.emailCode.update({ ..., data: { attempts: { increment: 1 } } });
    throw new ApiError(400, attempts >= MAX_ATTEMPTS ? "codeTooManyAttempts" : "codeInvalid");
  }

  const used = await db.emailCode.updateMany({ where: { id: current.id, usedAt: null }, data: { usedAt: now } });
  if (used.count !== 1) throw new ApiError(400, "codeInvalid");
}
```

يجيب أحدث كود، ويتأكد إنه ما خلصش وما اتقفلش. لو غلط: يزوّد عدد المحاولات. لو صح: يعلّمه "اتستخدم" **بشرط** إنه لسه ما اتستخدمش، فلو طلبين وصلوا في نفس اللحظة واحد بس ينجح.

#### `lib/mailer.ts`: بعت الإيميل

```ts
export async function sendMail(mail: Mail): Promise<void> {
  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured: set SMTP_USER and SMTP_PASS (see .env.example).");
    }
    console.log(`\n[dev email] to ${mail.to}\n  subject: ${mail.subject}\n...`);
    return;
  }
  await getTransport().sendMail({ from: ..., to: mail.to, subject: mail.subject, text: mail.text, html: mail.html });
}
```

- من غير إعدادات Gmail وإحنا بنطوّر: الإيميل يتطبع في التيرمنال، فنقدر نجرّب من غير إيميل حقيقي.
- في النسخة الحقيقية من غير إعدادات: يفشل بصوت عالي (أحسن ما الناس تستنى كود عمره ما هيوصل).
- `getTransport()` بيفتح وصلة SMTP مع Gmail مرة واحدة وبيعيد استخدامها. Port 465 = اتصال مشفّر من الأول.

#### `lib/email-templates.ts`: شكل الإيميل

بيعمل الإيميل بنسختين: نص عادي (`text`) وHTML. الـ HTML معمول بجداول وستايل جوه كل عنصر، لأن برامج الإيميل (Gmail, Outlook) بتتجاهل أغلب الـ CSS. لو اللغة عربي: `dir="rtl"` وخط Tahoma.

```ts
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
```

لو حد سمّى نفسه `<script>`، الاسم يظهر نص عادي في الإيميل ومش هيشتغل ككود.

#### `lib/rate-limit.ts`: منع المحاولات الكتير

```ts
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}
```

عنوان IP بتاع الزائر.

```ts
export async function rateLimit(key: string, limit: number, windowMinutes: number) {
  const since = new Date(now - windowMinutes * 60_000);
  const hits = await db.rateLimitHit.findMany({ where: { key, createdAt: { gte: since } }, ... });
  if (hits.length >= limit) {
    const freeAt = hits[0].createdAt.getTime() + windowMinutes * 60_000;
    throw new ApiError(429, "rateLimited", { minutes: Math.max(1, Math.ceil((freeAt - now) / 60_000)) });
  }
  await db.rateLimitHit.create({ data: { key } });
  await db.rateLimitHit.deleteMany({ where: { key, createdAt: { lt: new Date(now - 24 * 3_600_000) } } });
}
```

يعدّ الطلبات للمفتاح ده في آخر X دقيقة. لو وصل للحد: `429` (طلبات كتير) ومعاها "استنى كام دقيقة". غير كده يسجّل الطلب، ويمسح أي حاجة أقدم من يوم عشان الجدول ما يكبرش.

`rateLimitBoth` بيطبّق الحد مرتين: مرة على الـ IP ومرة على الإيميل. ده بيمنع حد يجرّب إيميلات كتير من جهاز واحد، ويمنع حد يضرب إيميل واحد من أجهزة كتير.

### 7.2 التبرعات

#### `lib/donation-rules.ts`: إيه المسموح في التبرع

```ts
export const FOOD_TYPES = [
  "cooked_meals",
  "bakery",
  "fruits_vegetables",
  "dairy",
  "meat_poultry",
  "canned_goods",
  "dry_goods",
  "beverages",
  "other",
] as const;
export const UNITS = ["meals", "portions", "kg", "pieces", "boxes", "bags", "liters"] as const;
```

الأنواع والوحدات بتتخزن بالإنجليزي، والكلمة اللي بتظهر جاية من القاموس بلغة الزائر. الملف ده **ما فيهوش أي كود داتابيز**، فالفورم في المتصفح بيستخدم نفس القواعد ويوري الأخطاء قبل ما يبعت.

```ts
const donationFields = z.object({
  foodType: z.enum(FOOD_TYPES, { error: "foodTypeInvalid" }),
  description: z.string().trim().min(3).max(1000),
  quantity: z.number().gt(0).max(100000),
  unit: z.enum(UNITS),
  expiryTime: dateTime("expiryInvalid"),
  pickupStart: dateTime("pickupStartInvalid"),
  pickupEnd: dateTime("pickupEndInvalid"),
  address: z.string().trim().min(3).max(300),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  notes: z.preprocess(blankToNull, z.string().trim().max(500).nullable().optional()),
});
```

كل خانة وقاعدتها: الكمية أكبر من صفر، خط العرض بين -90 و90، إلخ. `blankToNull`: خانة الملاحظات لو اتبعتت فاضية تبقى `null` (يعني مسحتها).

```ts
export function checkDonationTimes(d, now = new Date()) {
  const errors = {};
  if (d.expiryTime <= now) errors.expiryTime = "expiryFuture";
  if (d.pickupStart >= d.pickupEnd) errors.pickupEnd = "pickupEndAfterStart";
  else if (d.pickupEnd > d.expiryTime) errors.pickupEnd = "pickupBeforeExpiry";
  return errors;
}
```

قواعد المواعيد: الأكل لازم يكون صالح في المستقبل، والاستلام يبدأ قبل ما يخلص، والاستلام يخلص قبل ما الأكل ينتهي (ما ينفعش حد ييجي ياخد أكل بايظ).

- `createDonationSchema` = الخانات + قواعد المواعيد.
- `updateDonationSchema` = أي جزء من الخانات (التعديل ممكن يغيّر خانة واحدة)، وقواعد المواعيد بتتفحص بعد ما نجمع القديم مع الجديد.
- `listDonationsQuery` = فلاتر صفحة التصفح: النوع، البحث، المكان، المسافة القصوى. ومعاها قاعدتين: `lat` و`lng` يا الاتنين يا ولا واحد، والمسافة محتاجة مكان.

#### `lib/geo.ts`: المسافة بين نقطتين (Haversine)

```ts
const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}
```

الأرض كروية، فالمسافة مش خط مستقيم على ورقة. معادلة **Haversine** بتحسب المسافة على سطح الكرة: بتحوّل الدرجات لراديان، وتحسب الفرق، وتضرب في نصف قطر الأرض (6371 كم). النتيجة بالكيلومتر، ودقيقة كفاية لمسافات داخل مدينة.

#### `lib/donations.ts`: استعلامات التبرعات

```ts
export const donorPublicSelect = { id: true, name: true, ratingAverage: true, ratingCount: true } as const;
```

اللي ينفع أي حد يشوفه عن المتبرع: الاسم والتقييم. **من غير تليفون أو إيميل.**

```ts
export async function expireOldDonations(now = new Date()) {
  const { count } = await db.donation.updateMany({
    where: { status: "available", expiryTime: { lte: now } },
    data: { status: "expired" },
  });
  return count;
}
```

**إزاي التبرع بيبقى expired؟** مفيش برنامج شغال في الخلفية. قبل أي قراية للتبرعات، الدالة دي بتحوّل أي حاجة متاحة ووقتها عدّى لـ `expired`. ده بسيط وما بيفوّتش حاجة: محدش يقدر يشوف أو يحجز أكل خلص وقته.

```ts
export async function listDonations(filters, donorId?) {
  await expireOldDonations();
  const where = donorId ? { donorId } : { status: "available", donor: { status: "active" } };
  if (filters.foodType) where.foodType = filters.foodType;
  if (filters.q) where.OR = [{ foodType: { contains: filters.q } }, { description: { contains: filters.q } }, { address: { contains: filters.q } }];

  const rows = await db.donation.findMany({ where, include: { donor: { select: donorPublicSelect } },
    orderBy: donorId ? { createdAt: "desc" } : { expiryTime: "asc" }, take: 200 });
```

- للعامة: المتاح بس، ومن متبرعين مش موقوفين.
- لصاحب التبرعات: كل تبرعاته بأي حالة.
- البحث بيدوّر في النوع والوصف والعنوان.
- الترتيب العام: **اللي هيخلص الأول يظهر الأول**، عشان يتلحق.
- `take: 200`: حد أقصى عشان الصفحة ما تتقلش.

```ts
return rows
  .map((d) => ({ ...d, distanceKm: Math.round(distanceKm(lat, lng, d.lat, d.lng) * 10) / 10 }))
  .filter((d) => maxKm === undefined || d.distanceKm <= maxKm)
  .sort((a, b) => a.distanceKm - b.distanceKm);
```

لو الزائر ادّى مكانه: نحسب المسافة لكل تبرع، نشيل الأبعد من الحد، ونرتّب الأقرب الأول.

- `getDonation(id)`: تبرع واحد مع متبرعه، ومعاه `donorActive` (المتبرع موقوف ولا لأ).
- `isHiddenFrom`: التبرع المشال (`removed`) أو بتاع متبرع موقوف ما يظهرش لحد غير صاحبه والأدمن.
- `hasActiveReservation`: فيه حجز شغال (`pending` أو `confirmed`)؟

#### `lib/photo-type.ts`: نوع الصورة الحقيقي

```ts
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

export function detectPhotoType(bytes: Uint8Array): PhotoType | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (bytes.length >= 3 && starts([0xff, 0xd8, 0xff])) return { ext: "jpg", mime: "image/jpeg" };
  if (bytes.length >= 8 && starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: "png", ... };
  if (bytes.length >= 12 && starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return { ext: "webp", ... };
  return null;
}
```

**ليه ما نثقش في امتداد الملف؟** أي حد يقدر يسمّي ملف `virus.exe` باسم `photo.jpg`. كل نوع صورة بيبدأ بـ"توقيع" ثابت في أول كام بايت (magic numbers): JPG بيبدأ بـ `FF D8 FF`، وPNG بـ `89 50 4E 47...`. بنقرا أول البايتات ونحكم منها.
الملف ده ما فيهوش داتابيز ولا ملفات، فالمتصفح بيستخدمه كمان عشان يقولك فورًا لو الصورة مش مناسبة.

#### `lib/uploads.ts`: حفظ الصور

```ts
const PHOTO_DIR = path.join(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"), "donations");
const NAME = /^[0-9a-f]{32}\.(jpg|png|webp)$/;
```

الصور في `uploads/donations/` **برا `public/`**، فما ينفعش حد يوصل لأي ملف هناك غير عن طريق الـ route بتاعنا اللي بيفحص الاسم. وأي اسم لازم يبقى 32 حرف hex + امتداد صورة.

```ts
export async function savePhotoFrom(value) {
  if (!value || typeof value === "string" || value.size === 0) throw new ApiError(400, "photoRequired", ...);
  if (value.size > MAX_PHOTO_BYTES) throw new ApiError(413, "photoTooBig", { mb: MAX_PHOTO_MB }, ...);
  const bytes = new Uint8Array(await value.arrayBuffer());
  const type = detectPhotoType(bytes);
  if (!type) throw new ApiError(400, "photoType", ...);

  const clean = await withoutMetadata(bytes, type);
  const name = `${randomBytes(16).toString("hex")}.${type.ext}`;
  await mkdir(PHOTO_DIR, { recursive: true });
  await writeFile(path.join(PHOTO_DIR, name), clean, { flag: "wx" });
  return name;
}
```

بالترتيب: فيه ملف؟ ← أقل من 5 ميجا؟ ← صورة بجد؟ ← نضّفها ← اسم عشوائي ← احفظ.

- **الاسم العشوائي** (32 حرف): محدش يقدر يخمّن أسماء صور تانية، ومستحيل يطلع اسمين زي بعض. واسم الملف الأصلي (اللي ممكن يكون فيه `../`) ما بيتستخدمش خالص.
- `flag: "wx"`: ما يكتبش فوق ملف موجود أبدًا.

```ts
const MAX_SIDE = 1600;

async function withoutMetadata(bytes, type) {
  try {
    const image = sharp(bytes, { failOn: "error" })
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true });
    const out = type.ext === "jpg" ? image.jpeg({ quality: 88, mozjpeg: true })
      : type.ext === "png" ? image.png({ compressionLevel: 9 }) : image.webp({ quality: 88 });
    return await out.toBuffer();
  } catch {
    throw new ApiError(400, "photoType", ...);
  }
}
```

**ليه بنعيد حفظ الصورة؟** صور الموبايل جواها بيانات مخفية (EXIF): **مكان التصوير بالـ GPS**، ونوع الموبايل، ووقت التصوير. لو متبرع صوّر الأكل في بيته، أي حد ينزّل الصورة يعرف عنوان بيته. sharp لما بيعيد الحفظ بيرمي البيانات دي كلها.

- `rotate()`: الموبايل بيخزن "لف الصورة" في البيانات دي. بنلف الصورة نفسها الأول عشان ما تطلعش مقلوبة بعد ما نشيل البيانات.
- `resize(... 1600, fit: "inside", withoutEnlargement)`: صورة موبايل 4000 بكسل تتصغّر لـ 1600 (بنفس الشكل)، والصغيرة تفضل زي ما هي. كده الصفحات أخف.
- لو الملف شكله صورة بس sharp مش قادر يفتحه (ملف مزوّر) → مرفوض.

- `readForm`: قبل ما يقرا الفورم، يرفض أي طلب حجمه أكبر بكتير من 5 ميجا (من الـ header)، فما يحمّلش ملف ضخم في الذاكرة.
- `readPhoto(name)`: يرجّع الصورة لو الاسم سليم وموجودة.
- `deletePhoto(name)`: يمسح الصورة. لو مش موجودة يتجاهل، وأي مشكلة تانية تتسجّل بس من غير ما توقف العملية.

#### `lib/photo-url.ts`

```ts
export const photoUrl = (imageFile: string) => `/api/uploads/${imageFile}`;
```

عنوان أي صورة مرفوعة. ملف لوحده عشان المتصفح يقدر يستورده (مافيهوش أي حاجة سيرفر).

### 7.3 الحجوزات والإشعارات والتقييمات

#### `lib/reservations.ts`

شرحنا `reserveDonation` بالتفصيل في الجزء 4. الباقي:

```ts
const RULES = {
  confirm: { who: ["donor"], from: ["pending"], to: "confirmed", wrongStatus: "cantConfirm" },
  complete: { who: ["donor"], from: ["confirmed"], to: "completed", wrongStatus: "cantComplete" },
  cancel: { who: ["donor", "receiver"], from: ["pending", "confirmed"], to: "cancelled", wrongStatus: "cantCancel" },
} as const;
```

جدول القواعد: كل إجراء مين يعمله، ومن أنهي حالة، ولأنهي حالة. القواعد في جدول بدل `if` كتير، عشان تتقري وتتعدّل بسهولة.

`changeReservation(user, reservationId, action)` بالترتيب:

1. يجيب الحجز. مش موجود → 404.
2. انت المتبرع ولا المستلم؟ ولا ده ولا ده → 403 `reservationNotYours`.
3. دورك مسموح بالإجراء ده؟ (المستلم ما يقدرش يأكّد) → 403.
4. الحالة الحالية مسموح منها؟ (ما ينفعش تأكّد حجز ملغي) → 400.
5. يغيّر الحالة **بشرط** إنها لسه زي ما قريناها:

```ts
const { count } = await tx.reservation.updateMany({
  where: { id: reservationId, status: { in: [...rule.from] } },
  data: { status: rule.to, ...(action === "complete" ? { completedAt: now } : {}) },
});
if (count === 0) throw new ApiError(409, "reservationChanged");
```

لو المستلم لغى والمتبرع أكّد في نفس اللحظة، واحد بس ينجح والتاني ياخد "الحجز اتغيّر".

6. يظبط التبرع معاه: اتسلّم ← التبرع `completed`. اتلغى ← التبرع يرجع `available` (أو `expired` لو وقته عدّى).
7. يبعت إشعار للطرف التاني.

```ts
export function canSeePhone(status: string): boolean {
  return status === "confirmed" || status === "completed";
}
```

**خصوصية التليفون:** رقم كل طرف ما يظهرش للتاني غير بعد ما المتبرع يأكّد. ما ينفعش أي حد يحجز عشان ياخد أرقام الناس.

`listMyReservations`: المستلم يشوف حجوزاته، والمتبرع يشوف الحجوزات اللي على تبرعاته. ولكل حجز بيرجّع "الشخص التاني" وتليفونه بس لو مسموح.

#### `lib/notifications.ts`

```ts
function toRow(input) {
  return {
    userId: input.userId,
    type: input.type,
    link: input.link,
    params: JSON.stringify(input.params),
    message: notificationText(en, enFormat, input.type, input.params),
  };
}
export async function notify(input, client = db) {
  return client.notification.create({ data: toRow(input) });
}
```

بيخزن النوع والتفاصيل (JSON) ونسخة إنجليزي. `client = db` افتراضيًا، أو `tx` لو جوه transaction.

```ts
export const NEARBY_KM = 10;

export async function notifyNearbyReceivers(donation) {
  const dLat = NEARBY_KM / 111;
  const dLng = NEARBY_KM / (111 * Math.cos((donation.lat * Math.PI) / 180));
  const candidates = await db.user.findMany({ where: { role: "receiver", status: "active",
    lat: { gte: donation.lat - dLat, lte: donation.lat + dLat }, lng: { gte: ..., lte: ... } } });
  const nearby = candidates.map((u) => ({ id: u.id, km: distanceKm(...) })).filter((u) => u.km <= NEARBY_KM);
  await db.notification.createMany({ data: nearby.map(...) });
}
```

لما تبرع جديد يتنشر، كل مستلم على بعد 10 كم ياخد إشعار.
**ليه "مربع" الأول؟** حساب Haversine لكل مستلم في الداتابيز بطيء لو عندنا آلاف. فالأول نجيب اللي جوه مربع تقريبي حوالين التبرع (الداتابيز بتعمله بسرعة، لأن درجة خط العرض ≈ 111 كم)، وبعدين نحسب المسافة الحقيقية للقلة دي بس.

#### `lib/reviews.ts`

```ts
export const createReviewSchema = z.object({
  reservationId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v : undefined)),
});
```

`createReview` جوه transaction:

1. الحجز موجود؟ ده حجزك انت (انت المستلم)؟ حالته `completed`؟ (ما ينفعش تقيّم قبل ما تستلم).
2. قيّمت قبل كده؟ → 409.
3. يحفظ التقييم، ويعيد حساب متوسط المتبرع (`refreshRating`)، ويبعت له إشعار.
4. لو طلبين وصلوا في نفس اللحظة: القاعدة `@@unique` في الداتابيز بتمنع التاني، والكود بيترجم الخطأ ده (`P2002`) لـ "قيّمت قبل كده".

```ts
export async function refreshRating(userId, client = db) {
  const agg = await client.review.aggregate({
    where: { revieweeId: userId },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await client.user.update({
    where: { id: userId },
    data: {
      ratingAverage: Math.round((agg._avg.rating ?? 0) * 100) / 100,
      ratingCount: agg._count._all,
    },
  });
}
```

**بيعيد الحساب من الصفر** بدل ما يضيف على المتوسط القديم، فالرقم يفضل صح دايمًا حتى لو تقييم اتمسح.

### 7.4 المستخدمين والأدمن والأرقام

#### `lib/users.ts`

- `publicProfileSelect` + `getPublicProfile`: البروفايل العام: الاسم والدور والتقييم وتاريخ التسجيل بس. **من غير إيميل ولا تليفون ولا عنوان ولا مكان.** والموقوف مالوش بروفايل عام.
- `updateProfileSchema`: تعديل الاسم والتليفون والعنوان والمكان. `.strict()` معناها أي خانة زيادة (زي `role` أو `email`) تترفض، فمحدش يقدر يغيّر دوره لأدمن.
- `changePassword`: لازم الباسورد الحالي يبقى صح والجديد مختلف عنه، وبعدين يزوّد `sessionVersion`، فكل الأجهزة التانية تخرج.

#### `lib/admin.ts`

- `getAdminCounters`: عدد المستخدمين حسب الدور، والتبرعات والحجوزات حسب الحالة. `tally` بتحط صفر لأي حالة مالهاش صفوف.
- `listUsers` و`listAllDonations`: جداول الأدمن مع البحث والفلاتر (200 بالكتير).
- `setUserStatus`: إيقاف/تفعيل حساب. **الأدمن ما يقدرش يوقف نفسه** (`cantSuspendSelf`)، عشان ما يقفلش الإدارة كلها بالغلط.
- `removeDonation`: "إخفاء" التبرع (`removed`). أي حجز شغال عليه يتلغي ويتبعت إشعار للمستلم، والمتبرع ياخد إشعار. كله في transaction واحد.
- `deleteDonation`: مسح نهائي، بس لو مفيش حجز شغال. بعد المسح يعيد حساب تقييم المتبرع (لأن التقييمات المرتبطة اتمسحت معاه)، ويمسح الصورة **بعد** ما المسح يتأكد.

#### `lib/admin-analytics.ts`: أرقام لوحة الأدمن

بيجيب كل الأرقام في **11 استعلام بيشتغلوا في نفس الوقت** (`Promise.all`)، فالصفحة ما تستناش كل واحد لوحده:

- إجمالي المستخدمين حسب الدور والحالة، واللي ما أكّدوش إيميلهم.
- التبرعات والحجوزات حسب الحالة.
- لكل يوم من آخر 30 يوم (بتوقيت القاهرة): تبرعات منشورة، استلامات، متبرعين جداد، مستلمين جداد.
- آخر 7 أيام مقارنة بالـ 7 اللي قبلهم (للأسهم ↑↓).
- **نسبة نجاح الاستلام** = المكتمل ÷ (المكتمل + الملغي).
- أنشط 5 متبرعين، وآخر 6 حسابات، وآخر 6 تبرعات.

#### `lib/stats.ts`

- `getPlatformStats`: الأرقام الأربعة في الصفحة الرئيسية.
- `getDonorDashboard`: أرقام المتبرع، والحجوزات اللي مستنياه، وكل تبرعاته، واستلامات كل يوم، و"اتنقذ كام" لكل وحدة.
- `getReceiverDashboard`: حجوزات المستلم الشغالة، واللي استلمه، وأقرب 6 تبرعات ليه.

#### `lib/impact.ts`: أرقام صفحة الأثر

```ts
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });
export const cairoDay = (date: Date) => dayKeyFormat.format(date);
```

اليوم بتوقيت **القاهرة** (مش UTC). استلام حصل الساعة 1 بالليل في القاهرة يتحسب على اليوم الصح.

**قاعدة مهمة:** "كيلو" و"وجبة" ما بيتجمعوش مع بعض أبدًا. الأثر بيتعرض لكل وحدة لوحدها (355 وجبة، 10 قطع)، لأن تحويل الكيلو لوجبات يبقى رقم متألّف.

#### `lib/shell.ts`

```ts
export const getShellInfo = cache(async () => { ... });
```

بيجيب للسايدبار والشريط اللي فوق: المستخدم، وعدد الإشعارات اللي ما اتقرتش، وعدد الحجوزات المفتوحة. `cache()` من React: السايدبار والشريط الاتنين بيطلبوه، لكن الداتابيز بتتسأل مرة واحدة في الطلب.

---

## 8. الـ API: كل route بيعمل إيه

كل ملف `route.ts` بيصدّر دوال باسم نوع الطلب (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`). وكلهم على نفس الشكل:

```ts
export const POST = handle(async (request: Request) => {
  const user = await requireUser(...);              // 1. مين؟
  const input = await parseBody(request, schema);   // 2. البيانات صح؟
  const result = await someLibFunction(user, input); // 3. اعمل الشغل
  return NextResponse.json({ result });             // 4. رد
});
```

بعض الـ routes بتبدأ بـ `await connection()`. دي بتقول لـ Next.js "ما تجهّزش الرد ده وقت الـ build، اعمله كل مرة حد يطلبه"، لأنه بيعتمد على بيانات بتتغيّر.

### الدخول والحساب (`api/auth/`)

| الطلب                            | مين يقدر       | بيعمل إيه                                                                                             |
| -------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------- |
| `POST /api/auth/register`        | أي حد          | يعمل حساب متبرع أو مستلم، ويدخّله على طول، ويبعت كود تأكيد. حد أقصى 10 حسابات في الساعة من نفس الـ IP. |
| `POST /api/auth/login`           | أي حد          | يتأكد من الإيميل والباسورد ويحط الكوكي.                                                               |
| `POST /api/auth/logout`          | أي حد          | يمسح الكوكي.                                                                                          |
| `GET /api/auth/me`               | الداخل         | "أنا مين؟".                                                                                           |
| `POST /api/auth/verify-email`    | الداخل         | يأكّد الإيميل بالكود.                                                                                  |
| `POST /api/auth/resend-code`     | الداخل         | كود تأكيد جديد.                                                                                       |
| `POST /api/auth/forgot-password` | أي حد          | يبعت كود تغيير الباسورد.                                                                              |
| `POST /api/auth/reset-password`  | أي حد معاه كود | باسورد جديد بالكود، ويخرّج كل الأجهزة.                                                                 |

**تفاصيل مهمة في التسجيل (`register/route.ts`):**

```ts
const existing = await db.user.findUnique({ where: { email: data.email }, select: { id: true } });
if (existing) throw new ApiError(409, "emailTaken");
let user;
try {
  user = await db.user.create({
    data: { ...data, passwordHash: await hashPassword(password) },
    select: publicUserSelect,
  });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new ApiError(409, "emailTaken");
  }
  throw error;
}
```

بنتأكد إن الإيميل مش مستخدم. ولو اتنين سجّلوا بنفس الإيميل في نفس اللحظة وعدّوا الفحص الأول الاتنين، الـ `@unique` في الداتابيز يرفض التاني بالخطأ `P2002`، وبنترجمه لنفس رسالة "الإيميل مستخدم".

```ts
await createSession(user.id, 0);
let codeSent = true;
try {
  await sendCode(user, "verify");
} catch {
  codeSent = false;
}
```

الحساب بيتعمل حتى لو الإيميل فشل يتبعت، والشخص يقدر يضغط "ابعت الكود تاني" بعدين.

**تفاصيل مهمة في الدخول (`login/route.ts`):**

```ts
const dummyHash = hashPassword("dummy-password-for-timing");
...
const passwordOk = await verifyPassword(password, account?.passwordHash ?? (await dummyHash));
if (!account || !passwordOk) throw new ApiError(401, "invalidCredentials");
```

- لو الإيميل مش موجود، بنقارن الباسورد بـ hash وهمي. ليه؟ bcrypt بياخد وقت. لو رجّعنا الرد فورًا للإيميل الغلط وبعد وقت للإيميل الصح، المهاجم يقيس الوقت ويعرف مين عنده حساب. كده الوقت واحد في الحالتين.
- نفس الرسالة "الإيميل أو الباسورد غلط" في الحالتين، فما نقولش أنهي واحد فيهم الغلط.

**نسيت الباسورد (`forgot-password/route.ts`):**

```ts
return NextResponse.json({ ok: true });
```

الرد **دايمًا** `ok: true`، سواء الإيميل مسجّل ولا لأ، عشان محدش يستخدم الصفحة دي يعرف مين عنده حساب. والحد: 5 مرات في الساعة لكل إيميل، و10 لكل IP.

**تغيير الباسورد بالكود (`reset-password/route.ts`):**

```ts
await db.user.update({
  where: { id: user.id },
  data: {
    passwordHash: await hashPassword(newPassword),
    sessionVersion: { increment: 1 }, // log out everywhere
    emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
  },
});
await clearSession();
```

الباسورد الجديد، وكل الأجهزة تخرج. وبما إنه استلم الكود على إيميله، يبقى الإيميل بتاعه فعلًا، فنعتبره متأكّد.

### التبرعات (`api/donations/`)

| الطلب                              | مين               | بيعمل إيه                                                                 |
| ---------------------------------- | ----------------- | ------------------------------------------------------------------------- |
| `GET /api/donations`               | أي حد             | التبرعات المتاحة مع الفلاتر والمسافة. `?mine=1` = تبرعاتي كلها (للمتبرع). |
| `POST /api/donations`              | متبرع مأكّد إيميله | ينشر تبرع (بصورة أو من غير)، ويبعت إشعار للمستلمين اللي على بعد 10 كم.    |
| `GET /api/donations/[id]`          | أي حد             | تفاصيل تبرع. المشال وبتاع الموقوف يظهروا لصاحبه والأدمن بس.               |
| `PATCH /api/donations/[id]`        | صاحبه             | تعديل، وبس لو لسه `available`.                                            |
| `DELETE /api/donations/[id]`       | صاحبه             | مسح، بس لو مش محجوز.                                                      |
| `PUT /api/donations/[id]/photo`    | صاحبه             | يضيف أو يغيّر الصورة.                                                      |
| `DELETE /api/donations/[id]/photo` | صاحبه             | يشيل الصورة.                                                              |

**النشر بصورة (`donations/route.ts`):**

```ts
if ((request.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
  const form = await readForm(request);
  fields = JSON.parse(String(form.get("data") ?? ""));
  data = validate(createDonationSchema, fields); // check the fields BEFORE saving any file
  const photo = form.get("photo");
  if (photo && typeof photo !== "string" && photo.size > 0) imageFile = await savePhotoFrom(photo);
}
```

الطلب بيبقى `multipart/form-data` (النوع اللي بيشيل ملفات): الخانات JSON في `data`، والصورة في `photo`. **بنفحص الخانات الأول** قبل ما نحفظ الصورة، عشان لو الخانات غلط ما يتسابش ملف على الهارد مالوش لازمة.

```ts
try {
  donation = await db.donation.create({ ... });
} catch (error) {
  await deletePhoto(imageFile); // no donation = no orphan file
  throw error;
}
```

لو حفظ التبرع فشل، نمسح الصورة اللي اتحفظت.

```ts
try {
  notifiedReceivers = await notifyNearbyReceivers({ ... });
} catch (error) {
  console.error("Failed to notify nearby receivers", error);
}
```

لو الإشعارات فشلت، **التبرع ما يتلغيش**. التبرع أهم من الإشعار.

**التعديل (`[id]/route.ts`، PATCH):**

```ts
const merged = { ...donation, ...changes };
const timeErrors = checkDonationTimes(merged);
```

لو غيّرت ميعاد واحد بس، بنفحص قواعد المواعيد على القديم والجديد مع بعض.

**تغيير الصورة (`[id]/photo/route.ts`):**

```ts
async function swapPhoto(donation, next) {
  const { count } = await db.donation.updateMany({
    where: { id: donation.id, status: "available", imageFile: donation.imageFile },
    data: { imageFile: next },
  });
  return count === 1;
}
```

بيغيّر الصورة **بشرط** إن التبرع لسه متاح ولسه عليه نفس الصورة القديمة. لو حد حجزه في نفس اللحظة، التغيير يترفض والصورة الجديدة تتمسح من الهارد.

### الحجوزات (`api/reservations/`)

| الطلب                          | مين                | بيعمل إيه                                        |
| ------------------------------ | ------------------ | ------------------------------------------------ |
| `POST /api/reservations`       | مستلم مأكّد         | يحجز تبرع (الجزء 4).                             |
| `PATCH /api/reservations/[id]` | المتبرع أو المستلم | `confirm` أو `complete` أو `cancel` حسب القواعد. |
| `GET /api/reservations/mine`   | متبرع أو مستلم     | حجوزاتي، والتليفون بس لما يبقى مسموح.            |

### الباقي

| الطلب                              | مين        | بيعمل إيه                                                                                                          |
| ---------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `POST /api/reviews`                | مستلم مأكّد | يقيّم المتبرع بعد استلام مكتمل، مرة واحدة.                                                                          |
| `GET /api/notifications`           | الداخل     | آخر 50 إشعار + عدد اللي ما اتقرتش. `?countOnly=1` = العدد بس (الجرس بيسأل كل 30 ثانية).                            |
| `PATCH /api/notifications`         | الداخل     | `{ id: 12 }` يعلّم واحد مقروء، `{ all: true }` يعلّم الكل. وما يقدرش يلمس إشعارات حد تاني (الشرط `userId: user.id`). |
| `PATCH /api/profile`               | الداخل     | تعديل الاسم والتليفون والعنوان والمكان.                                                                            |
| `POST /api/profile/password`       | الداخل     | تغيير الباسورد. الأجهزة التانية تخرج وده يفضل داخل.                                                                |
| `GET /api/users/[id]/reviews`      | أي حد      | البروفايل العام وتقييماته.                                                                                         |
| `GET /api/impact`                  | أي حد      | أرقام الأثر.                                                                                                       |
| `GET /api/uploads/[file]`          | أي حد      | يعرض صورة تبرع.                                                                                                    |
| `GET /api/admin/stats`             | أدمن       | العدادات.                                                                                                          |
| `GET /api/admin/users`             | أدمن       | البحث في المستخدمين.                                                                                               |
| `PATCH /api/admin/users/[id]`      | أدمن       | إيقاف/تفعيل حساب.                                                                                                  |
| `GET /api/admin/donations`         | أدمن       | كل التبرعات بأي حالة.                                                                                              |
| `PATCH /api/admin/donations/[id]`  | أدمن       | إخفاء تبرع (`remove`).                                                                                             |
| `DELETE /api/admin/donations/[id]` | أدمن       | مسح نهائي.                                                                                                         |

**عرض الصور (`uploads/[file]/route.ts`):**

```ts
return new Response(new Uint8Array(photo.bytes), {
  headers: {
    "Content-Type": photo.mime,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
  },
});
```

- `Cache-Control ... immutable`: اسم الصورة عمره ما بيتغيّر، فالمتصفح يحفظها سنة وما يطلبهاش تاني.
- `nosniff`: المتصفح ما يخمّنش نوع الملف (ما يتعاملش معاه كصفحة HTML مثلًا).
- `Content-Security-Policy`: حتى لو الملف اتفتح لوحده، ما يقدرش يشغّل أي سكريبت.

---

## 9. اللغتين والاتجاه من اليمين للشمال

### الفكرة في 4 خطوات

1. الزائر يختار اللغة من زرار `EN / عربي`. الاختيار بيتحفظ في كوكي `lang` لمدة سنة (`LanguageToggle.tsx`)، والصفحة تعمل reload.
2. `proxy.ts` يقرا الكوكي ويحوّل `/donations` من جوه لـ `/ar/donations`.
3. `app/[lang]/layout.tsx` بياخد `lang` ويحط `<html lang="ar" dir="rtl">`.
4. كل صفحة بتاخد النصوص من القاموس بتاع اللغة دي.

### الملفات (`src/i18n/`)

| الملف                   | بيعمل إيه                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `config.ts`             | اللغات (`en`, `ar`)، والافتراضية (إنجليزي)، واسم الكوكي، و`dirOf` (عربي = `rtl`).      |
| `dictionaries/en.ts`    | **كل نص في الموقع بالإنجليزي**، متقسّم أقسام (`nav`, `home`, `dashboard`, `errors`...). |
| `dictionaries/ar.ts`    | نفس المفاتيح بالظبط بالعربي. TypeScript بيرفض لو مفتاح ناقص في العربي.                 |
| `dictionaries/index.ts` | `getDictionary(locale)`: يرجّع القاموس المناسب.                                         |
| `core.ts`               | `fmt` (يملا `{name}`)، `plural` (المفرد والجمع)، وترجمة أكواد الأخطاء.                 |
| `format.ts`             | `createFormatter`: التاريخ والوقت والأرقام والكميات بلغة الزائر وتوقيت القاهرة.        |
| `server.ts`             | `getI18n()` للـ Server Components.                                                     |
| `client.tsx`            | `I18nProvider` و`useI18n()` للـ Client Components.                                     |
| `notification-text.ts`  | يكوّن نص الإشعار بلغة القارئ من النوع والتفاصيل.                                        |

### الاستخدام

```tsx
// Server Component
const { t, f } = await getI18n();
<h1>{t.dashboard.title}</h1>
<p>{f.dateTime(donation.expiryTime)}</p>

// Client Component
const { t, f } = useI18n();
```

### `core.ts`: ملء القوالب والجمع

```ts
export function fmt(template: string, vars: Vars = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (!(key in vars)) return match;
    const value = String(vars[key]);
    return /^[\d.,\s-]+$/.test(value) ? value : `${FSI}${value}${PDI}`;
  });
}
```

`fmt("أهلًا {name}", { name: "Sara" })` ← "أهلًا Sara".
**ليه FSI و PDI؟** دول حرفين خفيين بيعزلوا القيمة. من غيرهم، اسم إنجليزي جوه جملة عربي ممكن يقلب ترتيب الكلام اللي حواليه (مشكلة معروفة في النصوص المخلوطة).

```ts
export function plural(locale: Locale, forms: Plural, count: number, vars: Vars = {}): string {
  const rule = new Intl.PluralRules(locale).select(count);
  return fmt(forms[rule] ?? forms.other, { count, ...vars });
}
```

العربي فيه لحد 6 أشكال للعدد حسب الرقم (`zero`, `one`, `two`, `few` من 3 لـ 10، `many` من 11 لـ 99، `other`). `Intl.PluralRules` (جوه المتصفح وNode) بيقول أنهي شكل يتستخدم مع الرقم، والقاموس فيه الأشكال المطلوبة:

```ts
meals: p({ one: "وجبة", few: "وجبات", many: "وجبةً", other: "وجبة" }),
```

فيطلع: "1 وجبة"، "5 وجبات"، "25 وجبةً"، "100 وجبة". أي شكل مش مكتوب (زي `two`) بياخد `other`. والإنجليزي محتاج `one` و`other` بس ("1 meal"، "5 meals").

### `format.ts`: التواريخ والأرقام

```ts
export const APP_TIME_ZONE = "Africa/Cairo";
```

كل التواريخ بتوقيت القاهرة، فالسيرفر وأي زائر يشوفوا نفس الميعاد.

```ts
export function intlLocale(locale: Locale): string {
  return locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
}
```

(في `config.ts`) `-u-nu-latn` = الأرقام في العربي تفضل 0-9 مش ٠-٩، عشان الأرقام والتليفونات تبقى واضحة.

الدوال: `f.dateTime` (الجمعة 28 نوفمبر، 6:00 م)، `f.pickupWindow` (من - لحد)، `f.expiresIn` (ينتهي خلال 5 ساعات)، `f.timeAgo` (منذ 5 دقائق)، `f.food` و`f.status` (ترجمة النوع والحالة)، `f.quantity` (10 وجبات، والكلمة متظبطة على الرقم)، `f.number`.

### الاتجاه (RTL) في التصميم

بدل `left` و`right` بنستخدم كلاسات **منطقية** في Tailwind، بتتقلب لوحدها في العربي:

| بدل                  | بنستخدم                   | معناها                              |
| -------------------- | ------------------------- | ----------------------------------- |
| `ml-4` / `mr-4`      | `ms-4` / `me-4`           | margin في **البداية** / **النهاية** |
| `pl-4` / `pr-4`      | `ps-4` / `pe-4`           | padding في البداية / النهاية        |
| `left-0` / `right-0` | `inset-s-0` / `inset-e-0` | المكان من البداية / النهاية         |
| `text-left`          | `text-start`              | محاذاة للبداية                      |

"البداية" = الشمال في الإنجليزي واليمين في العربي.
وللأيقونات اللي ليها اتجاه (زي السهم): `rtl:-scale-x-100` يقلبها في العربي.
الخرايط والرسوم البيانية جوه `dir="ltr"` لأن مكتباتها مش بتدعم RTL، والقلب بنعمله إحنا بإيدنا (المحور بيمشي من اليمين في العربي).

### الخطوط

إنجليزي: **Outfit** للعناوين و**Lexend** للكلام. عربي: **Cairo** للاتنين، ومسافة أكبر بين السطور عشان التشكيل (`globals.css`).

---

## 10. الصفحات

**أنواع المكونات في Next.js (مهم تفهمها):**

- **Server Component** (الافتراضي): بيشتغل على السيرفر بس. يقدر يكلّم الداتابيز مباشرة، والكود بتاعه ما بيروحش للمتصفح، فالصفحة أخف.
- **Client Component** (الملف بيبدأ بـ `"use client"`): بيشتغل في المتصفح. محتاجينه لأي حاجة تفاعلية: زرار بيتضغط، فورم، خريطة، state.

القاعدة: الصفحة نفسها Server Component بتجيب البيانات، والأجزاء التفاعلية جواها Client Components صغيرة.

**`<Suspense>` والـ skeleton:** أغلب الصفحات شكلها كده:

```tsx
export default function DashboardPage({ searchParams }) {
  return (
    <main>
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
```

الجزء الثابت بيظهر فورًا، ومكان البيانات فيه "هيكل" رمادي (`Skeleton`) لحد ما الداتابيز ترد. كده الصفحة ما تبقاش بيضا وإنت مستني.

### الصفحات العامة: `app/[lang]/(public)/`

| الملف                                     | العنوان            | بيعمل إيه                                                                                                                                                                |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `layout.tsx`                              | —                  | يحط الـ navbar فوق والـ footer تحت.                                                                                                                                      |
| `page.tsx`                                | `/`                | الصفحة الرئيسية: الهيرو، 4 أرقام حية، إزاي بيشتغل، للمتبرعين، للمستلمين، أحدث التبرعات المتاحة. لو الداتابيز مش شغالة، الأجزاء الحية **بتختفي** بدل ما تعرض أرقام غلط.   |
| `donations/page.tsx`                      | `/donations`       | تصفح الأكل: قايمة، أو قايمة + خريطة (`?view=map`). الفلاتر في العنوان (`?foodType=...&q=...&maxKm=...`) فتقدر تبعت لينك البحث لحد.                                       |
| `donations/DonationFilters.tsx`           | —                  | البحث والمسافة و"استخدم موقعي". كل تغيير بيحدّث العنوان.                                                                                                                  |
| `donations/[id]/page.tsx`                 | `/donations/12`    | تفاصيل التبرع: الصورة والمعلومات والوصف والمتبرع والخريطة. و`Actions` بتقرر إيه اللي يظهر: لصاحبه تعديل/مسح ومين حاجز، وللمستلم "احجز" أو حالة حجزه، وللزائر "سجّل دخول". |
| `donations/[id]/ReserveButton.tsx`        | —                  | زرار الحجز (الجزء 4).                                                                                                                                                    |
| `donations/[id]/DeleteDonationButton.tsx` | —                  | زرار المسح لصاحب التبرع: يسأل "متأكد؟" الأول.                                                                                                                            |
| `impact/page.tsx`                         | `/impact`          | صفحة الأثر: الأرقام والرسوم. كل رسم معاه جدول مخفي لقارئ الشاشة (للمكفوفين).                                                                                             |
| `impact/ImpactCharts.tsx`                 | —                  | الرسمين (استلامات كل يوم، والتبرعات حسب النوع).                                                                                                                          |
| `users/[id]/page.tsx`                     | `/users/5`         | البروفايل العام: الاسم والدور والتقييم، وتبرعاته المتاحة، وتقييماته. الموقوف = 404.                                                                                      |
| `login/`                                  | `/login`           | فورم الدخول.                                                                                                                                                             |
| `register/`                               | `/register`        | فورم التسجيل: يختار متبرع أو مستلم، ويقدر يشارك مكانه. بعد التسجيل يروح يأكّد إيميله.                                                                                     |
| `forgot-password/`                        | `/forgot-password` | 3 خطوات في صفحة واحدة: الإيميل ← الكود والباسورد الجديد ← تم.                                                                                                            |
| `[...rest]/page.tsx`                      | أي عنوان غلط       | يعرض 404. `[...rest]` معناها "أي حاجة".                                                                                                                                  |

`app/[lang]/not-found.tsx`: صفحة 404 بلغة الزائر، فيها بحث عن أكل ولينكين.

### صفحات المستخدم المسجّل: `app/[lang]/(app)/`

`layout.tsx` بيحط كل الصفحات دي جوه `AppShell` (السايدبار الأخضر + الشريط اللي فوق). **وكل صفحة بتتأكد بنفسها** إن فيه حد داخل وإن دوره مسموح، لأن `proxy.ts` بيشوف الكوكي موجود ولا لأ بس.

| الفولدر                               | العنوان                    | بيعمل إيه                                                                                                                                 |
| ------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `dashboard/page.tsx`                  | `/dashboard`               | التحية حسب الوقت (صباح الخير/مساء الخير بتوقيت القاهرة)، وبعدين الـ view المناسب للدور.                                                   |
| `dashboard/shared.tsx`                | —                          | قطع مشتركة: عنوان القسم (`SectionHead`) وكارت الرقم (`DashStat`).                                                                         |
| `dashboard/DonorView.tsx`             | —                          | المتبرع: أرقامه، والحجوزات اللي مستنية يأكّدها، ورسم الاستلامات، و"أنقذت كام"، وتبرعاته بالتابات (متاح، محجوز...).                         |
| `dashboard/ReceiverView.tsx`          | —                          | المستلم: أرقامه، وحجوزاته الشغالة، والأكل القريب منه (خريطة + قايمة).                                                                     |
| `dashboard/NearbyLocation.tsx`        | —                          | "المسافات محسوبة من..." وزرار "استخدم موقعي". المكان بيتحط في العنوان (`?lat=&lng=`).                                                     |
| `dashboard/AdminView.tsx`             | —                          | الأدمن: 4 كروت بأرقام ومقارنة بالأسبوع اللي فات، و"يحتاج متابعة"، ورسمين، والتبرعات حسب الحالة، وأنشط المتبرعين، وآخر الحسابات والتبرعات. |
| `dashboard/AdminCharts.tsx`           | —                          | رسمين الأدمن (خطين، وأعمدة فوق بعض).                                                                                                      |
| `reservations/page.tsx`               | `/reservations`            | تابين: "الشغالة" (pending, confirmed) و"اللي فاتت" (completed, cancelled). كل كارت فيه الأكل والحالة والطرف التاني والزراير المناسبة.     |
| `reservations/ReservationActions.tsx` | —                          | الزراير: المتبرع (أكّد، اتسلّم، الغي)، والمستلم (الغي).                                                                                     |
| `reservations/RateDonor.tsx`          | —                          | "قيّم المتبرع": صندوق بالنجوم وتعليق.                                                                                                      |
| `notifications/page.tsx`              | `/notifications`           | آخر 50 إشعار، كل واحد مكتوب بلغة القارئ.                                                                                                  |
| `notifications/NotificationList.tsx`  | —                          | الفلاتر وتعليم الإشعار مقروء لما تضغط عليه. بعدها يطلق حدث `notifications:changed` فالجرس يتحدّث فورًا.                                     |
| `profile/`                            | `/profile`                 | بياناتي (الاسم، التليفون، العنوان، المكان على الخريطة) وتغيير الباسورد. الإيميل والدور بيظهروا بس ما يتغيّروش.                             |
| `admin/page.tsx`                      | `/admin`                   | لوحة الإدارة: العدادات، وتابين (المستخدمين، التبرعات) فيهم بحث وفلاتر.                                                                    |
| `admin/AdminActions.tsx`              | —                          | زراير الأدمن: إيقاف/تفعيل، إخفاء، مسح. كلها بتسأل "متأكد؟" الأول.                                                                         |
| `donations/new/page.tsx`              | `/donations/new`           | فورم تبرع جديد (للمتبرعين بس، والباقي بيشوف شرح).                                                                                         |
| `donations/[id]/edit/page.tsx`        | `/donations/12/edit`       | تعديل تبرع (لصاحبه بس، ولو لسه متاح).                                                                                                     |
| `success/page.tsx`                    | `/success?type=...&id=...` | شاشة "تم بنجاح" بعد الحجز أو النشر. ما تفتحش غير لصاحبها.                                                                                 |
| `verify-email/`                       | `/verify-email`            | خانة الكود و"ابعت تاني".                                                                                                                  |

---

## 11. المكونات (components)

### `components/` (الجذر)

| الملف                                      | بيعمل إيه                                                                                                                                                              | مين بيستخدمه                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `DonationCard.tsx`                         | كارت التبرع: صورة، نوع، الوقت الفاضل، المتبرع، الكمية، ميعاد الاستلام، العنوان. شكلين: عمودي (`column`) للشبكة، وأفقي (`row`) للقايمة. الكارت كله لينك لصفحة التفاصيل. | الرئيسية، التصفح، لوحة التحكم، البروفايل |
| `DonationPhoto.tsx`                        | صورة التبرع: المرفوعة، أو صورة جاهزة لنوع الأكل لو مفيش. بتعدّي على "محسّن الصور" بتاع Next، فبتنزل بالمقاس اللي هتتعرض بيه (`size`: thumb, popup, card, large).         | في كل مكان فيه تبرع                      |
| `DonationForm.tsx`                         | فورم إضافة/تعديل تبرع: 7 أقسام مترقّمة، والصورة، والخريطة، ومعاينة حيّة. بيعرض كل خطأ تحت خانته.                                                                         | `/donations/new` و`/edit`                |
| `DonationPreview.tsx`                      | المعاينة الحية: الكارت زي ما المستلم هيشوفه، بيتحدّث وإنت بتكتب.                                                                                                        | الفورم                                   |
| `PhotoPicker.tsx`                          | اختيار الصورة ومعاينتها، وفحص سريع (النوع الحقيقي والحجم) قبل الرفع.                                                                                                   | الفورم                                   |
| `StatusBadge.tsx`                          | الحالة في شكل كبسولة ملونة: أخضر (متاح)، برتقالي (مستني)، رمادي (خلص)، أحمر (ملغي/منتهي/موقوف).                                                                        | كل مكان                                  |
| `Stars.tsx`                                | 5 نجوم للتقييم.                                                                                                                                                        | الكروت والبروفايل                        |
| `Navbar.tsx`                               | الشريط اللي فوق في الصفحات العامة. الجزء الخاص بالمستخدم بيتحمّل لوحده (`Suspense`).                                                                                    | `(public)/layout.tsx`                    |
| `NavUser.tsx`                              | بيجيب المستخدم وعدد الإشعارات على السيرفر ويسلّمهم لـ `NavActions`.                                                                                                     | الـ Navbar                               |
| `Footer.tsx`                               | الفوتر.                                                                                                                                                                | الصفحات العامة                           |
| `LanguageToggle.tsx`                       | زرار `EN / عربي`: يحفظ الكوكي ويعمل reload.                                                                                                                            | الـ Navbar والسايدبار                    |
| `LogoutButton.tsx`                         | `useLogout()`: يكلّم `/api/auth/logout` ويرجع للرئيسية.                                                                                                                 | القوايم                                  |
| `NotificationBell.tsx`                     | الجرس بالرقم الأحمر.                                                                                                                                                   | الـ Navbar والشريط                       |
| `useUnreadCount.ts`                        | عدد الإشعارات **مشترك** بين كل الأماكن اللي بتعرضه، فالصفحة بتسأل السيرفر مرة واحدة كل 30 ثانية (مش مرة لكل مكون). وبيوقف لو التاب مش ظاهرة.                           | الجرس والسايدبار                         |
| `notification-events.ts`                   | اسم الحدث `notifications:changed`: بعد ما تقرا إشعار، الجرس يتحدّث فورًا من غير ما يستنى الـ 30 ثانية.                                                                   | —                                        |
| `VerifyBanner.tsx` و`VerifyBannerView.tsx` | الشريط البرتقالي "أكّد إيميلك" للي لسه ما أكّدش.                                                                                                                         | `AppShell`                               |
| `useIsClient.ts`                           | يقولك إنت في المتصفح ولا على السيرفر. محتاجينه لأي حاجة بتعتمد على توقيت الزائر (خانات التاريخ).                                                                       | الفورم                                   |
| `form-styles.ts`                           | كلاسات موحّدة للخانات والعناوين ورسائل الخطأ.                                                                                                                           | كل الفورمات                              |

### `components/ui/`: الأساسيات

| الملف               | بيعمل إيه                                                                                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `button.ts`         | `button("primary", "lg")` بيرجّع كلاسات الزرار. أنواع: `primary` (أخضر غامق)، `accent` (برتقالي، لأهم زرار)، `secondary` (بإطار)، `ghost`، `danger`، `light`. ودالة مش مكون، عشان تنفع على `<button>` و`<Link>` الاتنين. |
| `Tabs.tsx`          | تابات كل واحدة فيها لينك (`?tab=...`)، فتشتغل من غير JavaScript وينفع تبعت لينكها.                                                                                                                                      |
| `ConfirmButton.tsx` | زرار بيفتح صندوق "متأكد؟" (`<dialog>`) قبل أي عملية خطيرة (مسح، إيقاف). `<dialog>` بيمسك الكيبورد جواه، وEscape يقفله، والصفحة اللي ورا ما تتلمسش.                                                                      |
| `EmptyState.tsx`    | "مفيش حاجة هنا" بأيقونة وزرار.                                                                                                                                                                                          |
| `Container.tsx`     | يحط المحتوى في النص بعرض أقصى ومسافات جانبية.                                                                                                                                                                           |
| `Logo.tsx`          | اللوجو (فاتح أو غامق).                                                                                                                                                                                                  |
| `Forward.tsx`       | سهم "→" بيتقلب في العربي.                                                                                                                                                                                               |
| `styles.ts`         | كلاسات مشتركة: الكارت، عنوان القسم، إلخ.                                                                                                                                                                                |

### `components/auth/`

- `AuthLayout.tsx`: إطار صفحات الدخول: صورة ونص على جنب، والفورم في كارت أبيض.
- `PasswordInput.tsx`: خانة الباسورد بزرار العين (إظهار/إخفاء) وشريط قوة الباسورد.
- `CodeInput.tsx`: خانة الـ 6 أرقام. `autoComplete="one-time-code"` بيخلّي الموبايل يقترح الكود من الرسايل لوحده.
- `ResendCodeButton.tsx`: "ابعت الكود تاني" بعدّاد تنازلي 60 ثانية.
- `WithEmail.tsx`: يعرض الإيميل جوه جملة عربي من غير ما يتلخبط اتجاهه.

### `components/nav/` و`components/shell/`

- `menu.ts`: **كل لينكات القوايم في مكان واحد**، فالـ navbar وقايمة الموبايل والسايدبار يعرضوا نفس الصفحات لنفس الناس (الأدمن يشوف "الإدارة"، والمتبرع يشوف "أضف تبرع"...).
- `NavList.tsx`: قايمة لينكات رأسية، والصفحة الحالية متلوّنة. لو أكتر من لينك ينطبق (`/donations` و`/donations/new`)، الأطول يكسب.
- `NavLink.tsx`: لينك الـ navbar، والصفحة الحالية عليها `aria-current="page"` (قارئ الشاشة بيقول "الصفحة الحالية").
- `Drawer.tsx`: قايمة الموبايل الجانبية (خضرا)، معمولة بـ `<dialog>`.
- `NavActions.tsx`: الجزء الأخير من الـ navbar: دخول/تسجيل، أو الجرس وقايمة الحساب.
- `shell/AppShell.tsx`: إطار صفحات المستخدم: السايدبار على الشاشات الكبيرة، والشريط اللي فوق. الأجزاء اللي محتاجة المستخدم بتتحمّل لوحدها.
- `shell/AppNav.tsx`: السايدبار والشريط وقايمة الموبايل بتاعة صفحات المستخدم.

### `components/map/`: الخرايط

**Leaflet بيشتغل في المتصفح بس** (بيلمس `window` أول ما يتحمّل)، فلو اتحمّل على السيرفر الموقع يقع. عشان كده:

- `MapLoaders.tsx`: بيحمّل الخرايط بـ `dynamic(..., { ssr: false })` (في المتصفح بس)، ومكانها "جاري تحميل الخريطة". **الصفحات بتستورد من هنا بس.**
- `LeafletMap.tsx`: الخريطة نفسها. عملناها بنفسنا بدل `<MapContainer>` بتاع react-leaflet، لأن الجاهزة كانت بتبوظ لما ترجع لصفحة كانت مفتوحة قبل كده (Next 16 بيخبّي الصفحات القديمة ويرجّعها).
- `DonationsMap.tsx`: خريطة التبرعات: دبوس لكل تبرع (برتقالي لو قرّب يخلص)، والضغط عليه يعرض التفاصيل ولينك.
- `LocationPicker.tsx`: اختيار مكان بالضغط على الخريطة أو سحب الدبوس.
- `PinMap.tsx`: خريطة صغيرة بدبوس واحد (مكان الاستلام).
- `mapShared.tsx`: الدبوس متعمل SVG بإيدنا (صور Leaflet الافتراضية بتبوظ بعد الـ build)، والقاهرة كنقطة البداية.

### `components/charts/LazyCharts.tsx`

مكتبة الرسوم (Recharts) أتقل ملف في الموقع. الملف ده **ما بيحمّلهاش غير لما الرسم يقرّب يظهر في الشاشة** (`IntersectionObserver`)، ولحد ما يظهر بيحط مكانه مربع رمادي **بنفس الطول بالظبط**، فالصفحة ما تتهزّش لما الرسم يوصل.

---

## 12. التصميم والألوان

كل الألوان والخطوط والضلال في مكان واحد: `src/app/globals.css`، جوه `@theme`:

```css
@theme {
  --color-primary: #012d1d;   /* أخضر غامق: الزراير الأساسية والعناوين */
  --color-forest: #1a4331;    /* أخضر أفتح: hover */
  --color-accent: #fdac6a;    /* برتقالي: أهم زرار في الصفحة */
  --color-mint: #c6f0da;      /* أخضر فاتح: نجاح وتمييز */
  --color-cream: #f9faf5;     /* خلفية الصفحة */
  --color-danger: #93000a;    /* أحمر: أخطاء */
  --color-ink: #1a1c19;       /* لون الكلام */
  ...
  --font-heading: "Outfit Variable", "Cairo Variable", ...;
  --font-sans: "Lexend Variable", "Cairo Variable", ...;
  --shadow-card: ...; --shadow-lift: ...; --shadow-modal: ...;
}
```

**ليه كده؟** Tailwind بيحوّل كل `--color-xxx` لكلاسات: `bg-primary`، `text-ink`، `border-mint`. لو حبينا نغيّر الأخضر في الموقع كله، نغيّر سطر واحد.
دي اسمها **design tokens** (قيم التصميم الأساسية)، وجاية من نظام التصميم "Nile Harvest Reserve" (من Stitch).

```css
:root[lang="ar"] {
  --font-heading: "Cairo Variable", ...;
  --font-sans: "Cairo Variable", ...;
}
```

في العربي، الخط Cairo للعناوين والكلام.

```css
:focus-visible {
  outline: 2px solid var(--color-forest);
  outline-offset: 2px;
}
```

اللي بيستخدم الكيبورد (Tab) بيشوف إطار واضح حوالين العنصر اللي هو عليه. والضغط بالماوس ما بيظهرهوش.

**الشكل العام:** الصفحات العامة فيها navbar شفاف فوق وfooter غامق. صفحات المستخدم فيها سايدبار أخضر غامق (`bg-primary`) على الشمال في الإنجليزي وعلى اليمين في العربي، وعلى الموبايل بيتحوّل لقايمة جانبية بتتفتح من زرار.

---

## 13. الأمان: كل حماية في المشروع وليه

| الحماية                                      | فين                                    | بتمنع إيه                                                           |
| -------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------- |
| الباسورد متخزن bcrypt hash                   | `lib/password.ts`                      | لو الداتابيز اتسرقت، الباسوردات ما تتعرفش.                          |
| الكوكي `httpOnly`                            | `lib/session.ts`                       | سكريبت خبيث في الصفحة يسرق جلسة الدخول (XSS).                       |
| الكوكي `sameSite: lax`                       | `lib/session.ts`                       | موقع تاني يعمل عمليات باسمك (CSRF).                                 |
| الكوكي `secure`                              | `lib/session.ts`                       | الكوكي يتبعت على اتصال مش مشفّر.                                     |
| JWT موقّع + مفتاح 32 حرف على الأقل            | `lib/session.ts`                       | حد يزوّر توكن ويدخل بحساب غيره.                                      |
| المستخدم بيتقري من الداتابيز كل طلب          | `lib/auth.ts`                          | الموقوف يفضل داخل لحد ما توكنه يخلص.                                |
| `sessionVersion`                             | `lib/auth.ts`                          | الباسورد اتغيّر والجهاز المسروق لسه داخل.                            |
| فحص الدور في كل API                          | `requireUser("admin")`                 | مستخدم عادي يعمل عمليات أدمن.                                       |
| فحص الملكية                                  | `donation.donorId !== user.id`         | حد يعدّل أو يمسح تبرع مش بتاعه.                                      |
| zod لكل مدخل                                 | `lib/validation.ts` وأخواته            | بيانات غلط أو ضخمة أو خانات زيادة (`.strict()`).                    |
| `publicUserSelect`                           | `lib/auth.ts`                          | الـ hash يتسرّب في أي رد.                                            |
| التليفون بعد التأكيد بس                      | `canSeePhone`                          | حد يحجز بس عشان ياخد أرقام الناس.                                   |
| البروفايل العام من غير بيانات شخصية          | `lib/users.ts`                         | تسريب إيميل أو تليفون أو عنوان.                                     |
| التحقق من الإيميل                            | `requireVerifiedUser`                  | حسابات وهمية بإيميلات مش حقيقية تنشر أو تحجز.                       |
| الأكواد HMAC، 10 دقايق، 5 محاولات، مرة واحدة | `lib/email-codes.ts`                   | تخمين الكود أو استخدامه تاني.                                       |
| Rate limiting                                | `lib/rate-limit.ts`                    | حد يضرب التسجيل أو نسيت الباسورد آلاف المرات (spam أو تخمين).       |
| نفس رد "نسيت الباسورد" دايمًا                 | `forgot-password`                      | معرفة مين عنده حساب.                                                |
| hash وهمي في الدخول                          | `login`                                | معرفة مين عنده حساب من وقت الرد.                                    |
| رسالة واحدة للإيميل أو الباسورد الغلط        | `login`                                | معرفة أنهي واحد فيهم الغلط.                                         |
| شروط في الـ update (atomic)                  | `reserveDonation`، `changeReservation` | حجز مزدوج، أو تغيير متعارض في نفس اللحظة.                           |
| Transactions                                 | كل العمليات المركّبة                    | نص العملية يتنفّذ والنص التاني لأ.                                   |
| `@unique` و`CHECK` في الداتابيز              | `schema.prisma` والـ migration         | إيميل مكرر، أو تقييم مرتين، أو تقييم 7 نجوم، حتى لو الكود فيه غلطة. |
| `onDelete: Restrict`                         | `schema.prisma`                        | مسح مستخدم وبياناته تبقى بتشاور على لا شيء.                         |
| فحص نوع الصورة من البايتات                   | `lib/photo-type.ts`                    | ملف خبيث متسمّي `.jpg`.                                              |
| إعادة حفظ الصورة بـ sharp                    | `lib/uploads.ts`                       | تسريب مكان المتبرع (GPS) ونوع موبايله.                              |
| أسماء صور عشوائية، برا `public`              | `lib/uploads.ts`                       | تخمين صور، أو `../` للوصول لملفات السيرفر.                          |
| `nosniff` و CSP على الصور                    | `api/uploads/[file]`                   | الملف يتعامل كصفحة ويشغّل سكريبت.                                    |
| `escapeHtml` في الإيميل                      | `lib/email-templates.ts`               | اسم فيه HTML يتنفّذ جوه الإيميل.                                     |
| React بيعمل escape للنصوص تلقائيًا            | كل الصفحات                             | أي نص مكتوب من مستخدم يتنفّذ ككود (XSS).                             |
| الأدمن ما يوقفش نفسه                         | `setUserStatus`                        | الإدارة تتقفل بالغلط.                                               |
| الأدمن ما يتعملش من التسجيل                  | `SIGNUP_ROLES`                         | أي حد يعمل نفسه أدمن.                                               |
| `handle()` ما بيطلّعش تفاصيل الأخطاء          | `lib/api.ts`                           | كشف معلومات عن السيرفر.                                             |
| `.env.local` والداتابيز والصور مش على GitHub | `.gitignore`                           | تسريب الأسرار وبيانات الناس.                                        |

---

## 14. السرعة

| إيه                                                   | فين                         | الفايدة                                                                  |
| ----------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------ |
| Server Components                                     | الصفحات                     | الكود اللي بيجيب البيانات ما بيروحش للمتصفح، فالصفحة أخف.                |
| Partial Prerendering (`cacheComponents`) + `Suspense` | `next.config.ts` والصفحات   | الجزء الثابت يظهر فورًا، والبيانات تيجي وراه.                             |
| Prefetch للينكات                                      | `partialPrefetching`        | لما تضغط لينك، الصفحة تكون اتجهّزت.                                       |
| الصورة الكبيرة فوق تتحمّل الأول (`preload`)            | الصفحات و`DonationPhoto`    | المحتوى الأساسي يبان أسرع.                                               |
| محسّن الصور + `sizes`                                  | `DonationPhoto`             | الصورة الصغيرة تنزل بمقاس صغير.                                          |
| تصغير الصور لـ 1600 وقت الرفع                         | `lib/uploads.ts`            | صور الموبايل الضخمة ما تتعرضش زي ما هي.                                  |
| الرسوم بتتحمّل وقت ما تظهر                             | `LazyCharts.tsx`            | مكتبة الرسوم ما تهنّجش الصفحة وهي بتفتح.                                  |
| الخرايط بتتحمّل في المتصفح بس                          | `MapLoaders.tsx`            | الصفحة ما تستناش الخريطة.                                                |
| فهارس في الداتابيز                                    | `schema.prisma`             | الاستعلامات الكتير سريعة.                                                |
| `Promise.all`                                         | `admin-analytics.ts` وغيرها | الاستعلامات تشتغل مع بعض مش ورا بعض.                                     |
| `cache()`                                             | `lib/shell.ts`              | نفس البيانات ما تتجابش مرتين في نفس الطلب.                               |
| `take: 200` / `take: 50`                              | الاستعلامات                 | الصفحة ما تحمّلش آلاف الصفوف.                                             |
| عدد الإشعارات مشترك + وقف في الخلفية                  | `useUnreadCount.ts`         | طلب واحد كل 30 ثانية، ولا حاجة والتاب مقفولة.                            |
| الخطوط من سيرفرنا                                     | `@fontsource-variable`      | من غير طلبات لـ Google.                                                  |
| النسخة الحقيقية (`build` + `start`)                   | —                           | التنقل بين الصفحات 0.02-0.07 ثانية، مقابل 0.4-1.3 ثانية في نسخة التطوير. |

---

## 15. الملفات اللي بتتعمل لوحدها

ما بنكتبهاش بإيدنا وما بنعدّلهاش:

| الفولدر/الملف           | هو إيه                                                          | بيتعمل إمتى                                                    |
| ----------------------- | --------------------------------------------------------------- | -------------------------------------------------------------- |
| `node_modules/`         | كل المكتبات المتسطّبة (ضخم).                                     | `npm install`                                                  |
| `package-lock.json`     | النسخ بالظبط من كل مكتبة.                                       | `npm install`                                                  |
| `.next/`                | النسخة المبنية من الموقع والكاش.                                | `npm run dev` أو `npm run build`                               |
| `src/generated/prisma/` | كود Prisma المبني من `schema.prisma` (الأنواع ودوال الداتابيز). | `npm install` (عن طريق `postinstall`) أو `npx prisma generate` |
| `next-env.d.ts`         | أنواع Next.js لـ TypeScript.                                    | Next.js                                                        |
| `tsconfig.tsbuildinfo`  | كاش TypeScript عشان الفحص يبقى أسرع.                            | TypeScript                                                     |
| `AGENTS.md`             | ملاحظات بيكتبها Next.js لأدوات الذكاء الاصطناعي.                | `next dev`                                                     |

لو اتمسحوا كلهم: `npm install` ثم `npm run build` يرجّعوهم.

---

## 16. تقسيم المشروع على 5 أفراد

كل فرد مسؤول يشرح الجزء بتاعه في المناقشة.

### الفرد 1: الأساس وقاعدة البيانات

- `package.json`، `tsconfig.json`، `next.config.ts`، `prisma.config.ts`، `.env.example`، `.gitignore`
- `prisma/schema.prisma`، `prisma/migrations/`، `prisma/seed.ts`
- `src/lib/db.ts`، `src/lib/api.ts`
- `src/proxy.ts`
- **لازم يعرف يشرح:** الجداول والعلاقات، و`Restrict` مقابل `Cascade`، والفهارس، والـ migrations، و`handle`/`ApiError`.

### الفرد 2: الدخول والأمان

- `src/lib/password.ts`، `session.ts`، `auth.ts`، `validation.ts`، `email-codes.ts`، `mailer.ts`، `email-templates.ts`، `rate-limit.ts`
- `src/app/api/auth/*` (كلهم)، `src/app/api/profile/*`
- الصفحات: `login/`، `register/`، `forgot-password/`، `verify-email/`، `profile/`
- `src/components/auth/*`، `VerifyBanner*.tsx`
- **لازم يعرف يشرح:** bcrypt، وJWT والكوكي، و`requireUser`، و`sessionVersion`، والأكواد، والـ rate limiting.

### الفرد 3: التبرعات والصور والخرايط

- `src/lib/donation-rules.ts`، `donations.ts`، `geo.ts`، `photo-type.ts`، `photo-url.ts`، `uploads.ts`
- `src/app/api/donations/*`، `src/app/api/uploads/*`
- الصفحات: `(public)/donations/*`، `(app)/donations/new` و`edit`
- `DonationCard`، `DonationForm`، `DonationPreview`، `DonationPhoto`، `PhotoPicker`، `components/map/*`
- **لازم يعرف يشرح:** قواعد المواعيد، وHaversine، والانتهاء التلقائي، وفحص الصورة ومسح الـ GPS.

### الفرد 4: الحجوزات والإشعارات والتقييمات والأدمن

- `src/lib/reservations.ts`، `notifications.ts`، `reviews.ts`، `users.ts`، `admin.ts`
- `src/app/api/reservations/*`، `notifications`، `reviews`، `users/*`، `admin/*`
- الصفحات: `reservations/`، `notifications/`، `success/`، `admin/`، `(public)/users/[id]`
- `NotificationBell`، `useUnreadCount`، `StatusBadge`، `Stars`، `ConfirmButton`
- **لازم يعرف يشرح:** منع الحجز المزدوج، وقواعد التأكيد والإلغاء، وخصوصية التليفون، والإشعارات القريبة، والتقييم مرة واحدة.

### الفرد 5: الواجهة واللغتين ولوحات التحكم

- `src/i18n/*` (كلهم)
- `src/app/globals.css`، `app/[lang]/layout.tsx`، `not-found.tsx`، الـ layouts
- `src/lib/stats.ts`، `impact.ts`، `admin-analytics.ts`، `shell.ts`
- الصفحات: الرئيسية، `impact/`، `dashboard/*`
- `components/ui/*`، `nav/*`، `shell/*`، `charts/*`، `Navbar`، `Footer`، `LanguageToggle`
- **لازم يعرف يشرح:** إزاي اللغة بتشتغل، وRTL والكلاسات المنطقية، والجمع العربي، والـ design tokens، والسرعة (Suspense والتحميل وقت الحاجة).

---

## 17. أسئلة متوقعة في المناقشة وإجاباتها

### عام

**1. المشروع بيحل مشكلة إيه؟**
أكل كتير بيترمي كل يوم في المطاعم والمخابز، وفي ناس محتاجاه. الموقع بيوصّل الاتنين ببعض: المتبرع ينشر، والمستلم القريب يحجز ويستلم.

**2. مين بيستخدم الموقع؟**
3 أدوار: متبرع (`donor`)، مستلم (`receiver`)، أدمن (`admin`). وكل API بيتأكد من الدور قبل ما يعمل أي حاجة.

**3. ليه Next.js؟**
لأنه بيدينا الواجهة والسيرفر (API) في مشروع واحد بلغة واحدة. والصفحات بتتعمل على السيرفر فبتوصل جاهزة وأسرع، وفيه دعم جاهز للصور والخطوط والـ routing.

**4. ليه TypeScript مش JavaScript؟**
بيمسك الأخطاء وإحنا بنكتب: لو اسم حقل غلط، أو قيمة ممكن تكون `null` ما اتفحصتش. وكمان أنواع Prisma بتخلّي أي استعلام غلط يبان قبل التشغيل.

**5. ليه SQLite؟**
ملف واحد، مش محتاج سيرفر قاعدة بيانات، فأي حد يشغّل المشروع في دقيقة. كفاية جدًا لحجم المشروع. ولو كبر، Prisma يخلّينا ننقل لـ PostgreSQL بتغيير `provider` وعمل migrations جديدة.

**6. يعني إيه ORM، وليه Prisma؟**
أداة بتخلّينا نكلّم الداتابيز بكود بدل SQL: `db.user.findMany()`. Prisma بيدّي أنواع TypeScript للجداول، وبيعمل migrations، وبيحمي من SQL Injection لأن القيم مش بتتلزق في نص الاستعلام.

**7. ليه Tailwind؟**
الستايل جنب الـ HTML، فمفيش ملفات CSS كبيرة ملخبطة. والألوان والمسافات ثابتة من مكان واحد، وبيدعم RTL بالكلاسات المنطقية (`ms-`, `ps-`).

### قاعدة البيانات

**8. فيه كام جدول؟**
7: `users`, `donations`, `reservations`, `reviews`, `notifications`, `email_codes`, `rate_limit_hits`.

**9. إيه العلاقات؟**
المستخدم ليه تبرعات (متبرع) وحجوزات (مستلم) وتقييمات كتبها وتقييمات اتكتبت عنه وإشعارات. التبرع ليه حجوزات كتير (عشان ممكن يتحجز ويتلغي ويتحجز تاني). الحجز ليه تقييمات.

**10. إيه الفرق بين `Restrict` و`Cascade`؟**
`Cascade`: امسح الأب يتمسح الابن معاه (التبرع يتمسح ← حجوزاته تتمسح). `Restrict`: الداتابيز ترفض تمسح الأب لو ليه أبناء (ما ينفعش تمسح مستخدم ليه بيانات). المستخدمين عندنا بيتوقفوا مش بيتمسحوا.

**11. إيه هي الـ migration؟**
ملف SQL بيوصف تغيير في الجداول. بنحتفظ بيهم بالترتيب، فأي جهاز يوصل لنفس الجداول بالظبط بأمر واحد (`prisma migrate deploy`)، وعندنا تاريخ كل تغيير.

**12. إيه فايدة الـ index؟**
زي فهرس الكتاب: الداتابيز تلاقي الصفوف من غير ما تقرا الجدول كله. حطّينا فهارس على الحاجات اللي بنبحث بيها كتير (تبرعات المتبرع، الحالة، إشعارات المستخدم اللي ما اتقرتش).

**13. ليه `ratingAverage` متخزن ومش بيتحسب كل مرة؟**
عشان العرض أسرع (بيظهر على كل كارت). بس بنعيد حسابه **من الصفر** مع كل تقييم (`refreshRating`)، فما يبقاش غلط أبدًا.

### الدخول والأمان

**14. الباسورد بيتخزن إزاي؟**
bcrypt hash، عمره ما بيتخزن زي ما هو. bcrypt بيضيف salt عشوائي وبطيء عن قصد، فتخمين الباسوردات من نسخة مسروقة من الداتابيز صعب جدًا.

**15. الدخول بيشتغل إزاي؟**
بعد ما الباسورد يتأكد، السيرفر بيعمل JWT فيه رقم المستخدم، موقّع بمفتاح سري، ويحطه في كوكي `httpOnly` لمدة 7 أيام. مع كل طلب السيرفر يتأكد من التوقيع، ويجيب المستخدم من الداتابيز.

**16. ليه بتروح للداتابيز كل طلب لو التوكن فيه رقم المستخدم؟**
عشان لو الأدمن وقف الحساب، أو الباسورد اتغيّر، الشخص يتقفل **فورًا**، مش بعد أسبوع لما التوكن يخلص.

**17. إزاي تغيير الباسورد بيخرّج كل الأجهزة؟**
كل مستخدم عنده `sessionVersion`، وكل توكن فيه الرقم وقت ما اتعمل. تغيير الباسورد بيزوّد الرقم، فكل التوكنات القديمة رقمها أقل وتترفض.

**18. إيه هو `httpOnly`؟ وإيه هو `sameSite`؟**
`httpOnly`: JavaScript في الصفحة ما يقدرش يقرا الكوكي، فلو حصل XSS ما يتسرقش. `sameSite: lax`: المتصفح ما يبعتش الكوكي مع طلبات `POST` جاية من مواقع تانية (حماية من CSRF).

**19. إيه الفرق بين 401 و403؟**
401: مش عارفين انت مين (مش داخل). 403: عارفينك بس مش مسموحلك (دورك غلط، أو موقوف، أو إيميلك مش متأكّد).

**20. تأكيد الإيميل بيشتغل إزاي؟**
بعد التسجيل بيتبعت كود 6 أرقام. الكود متخزن HMAC، صالح 10 دقايق، 5 محاولات، ومرة واحدة. ولحد ما تأكّد، تقدر تتفرج بس، ما تقدرش تنشر ولا تحجز ولا تقيّم (`requireVerifiedUser`).

**21. ليه الكود متخزن HMAC مش hash عادي؟**
6 أرقام = مليون احتمال بس، وأي hash عادي يتكسر بتجربتهم كلهم في ثانية. HMAC محتاج المفتاح السري اللي على السيرفر.

**22. إيه هو الـ rate limiting وفين؟**
حد أقصى لعدد المحاولات في وقت معيّن، متخزن في الداتابيز (عشان ما يتنسيش لو السيرفر اتقفل). على التسجيل (10 في الساعة لكل IP)، ونسيت الباسورد (5 لكل إيميل و10 لكل IP في الساعة)، وإعادة بعت الكود، وتغيير الباسورد، وتأكيد الإيميل. بيمنع الـ spam وتخمين الأكواد.

**23. ليه "نسيت الباسورد" بيرد بنفس الرد دايمًا؟**
عشان محدش يستخدمه يعرف الإيميل ده مسجّل عندنا ولا لأ.

**24. ليه في الدخول بتعمل hash وهمي لو الإيميل مش موجود؟**
عشان الرد ياخد نفس الوقت في الحالتين. من غيرها، المهاجم يقيس الوقت ويعرف الإيميلات المسجّلة.

**25. إزاي بتمنع حد يعمل نفسه أدمن؟**
فورم التسجيل بيقبل `donor` أو `receiver` بس (`SIGNUP_ROLES`). وتعديل البروفايل `.strict()` بيرفض أي خانة زي `role`. الأدمن بيتعمل من الـ seed بس.

**26. إزاي بتحمي من SQL Injection؟**
Prisma بيبعت القيم منفصلة عن الاستعلام (parameterized)، فأي نص بيكتبه المستخدم بيتعامل كقيمة، عمره ما بيتنفّذ كأمر.

**27. وXSS؟**
React بيحوّل أي نص لنص آمن قبل ما يعرضه. الكوكي `httpOnly`. والإيميلات فيها `escapeHtml`. والصور بتتبعت بـ `nosniff` وCSP.

### التبرعات والحجوزات

**28. إزاي بتمنع اتنين يحجزوا نفس التبرع؟**
بتحديث مشروط واحد: "غيّر الحالة لـ reserved **بشرط** إنها لسه available". الداتابيز بتنفّذ ده مرة واحدة، فالتاني يلاقي `count = 0` وياخد "حد سبقك". وده جوه transaction مع إنشاء الحجز والإشعار.

**29. يعني إيه transaction؟**
مجموعة عمليات بتحصل كلها أو ولا واحدة. لو الإشعار فشل بعد ما الحجز اتعمل، الحجز يتلغي، فما يبقاش فيه بيانات نصها متعمل.

**30. إيه اللي يحصل لو المتبرع والمستلم ضغطوا (تأكيد) و(إلغاء) في نفس اللحظة؟**
نفس الفكرة: كل تغيير مشروط بإن الحالة لسه زي ما اتقرت. واحد بس ينجح، والتاني ياخد "الحجز اتغيّر" (409).

**31. التبرع بيبقى expired إزاي؟ فيه حاجة شغالة في الخلفية؟**
لأ. قبل أي قراية للتبرعات، `expireOldDonations()` بتحوّل أي متاح وقته عدّى لـ `expired`. بسيط، ومستحيل حد يشوف أو يحجز أكل منتهي.

**32. إمتى المستلم يشوف تليفون المتبرع؟**
بعد ما المتبرع يأكّد الحجز بس (`canSeePhone`). قبل كده لأ، عشان محدش يحجز بس عشان ياخد الأرقام.

**33. المسافة بتتحسب إزاي؟**
معادلة Haversine: بتحسب المسافة على سطح كرة (الأرض) من خطوط الطول والعرض، والنتيجة بالكيلومتر.

**34. إزاي المستلمين القريبين بياخدوا إشعار؟**
لما تبرع يتنشر: نجيب المستلمين اللي جوه مربع تقريبي حواليه (سريع في الداتابيز)، وبعدين نحسب المسافة الحقيقية ونبعت إشعار لكل اللي على بعد 10 كم أو أقل.

**35. إيه اللي بيحصل للصورة لما المتبرع يرفعها؟**
نتأكد إنها أقل من 5 ميجا، ونشوف نوعها الحقيقي من أول بايتات (مش من الاسم)، وsharp يعيد حفظها: يلفها صح، ويشيل الـ GPS ونوع الموبايل، ويصغّرها لـ 1600 بكسل. وتتحفظ باسم عشوائي برا `public`.

**36. ليه ما بتحفظش الصور في الداتابيز؟**
الصور كبيرة، فالداتابيز هتكبر وتبطأ. الداتابيز فيها اسم الملف بس.

**37. الإشعار بيظهر بلغة القارئ إزاي؟**
بنخزن نوع الإشعار والتفاصيل (JSON)، مش الجملة نفسها. ووقت العرض بنكوّن الجملة من القاموس بلغة اللي بيقرا.

**38. التقييم مرة واحدة: إزاي متأكدين؟**
الكود بيتأكد، وكمان الداتابيز فيها `@@unique([reservationId, reviewerId])`. فحتى لو طلبين وصلوا في نفس اللحظة، التاني يترفض. والتقييم من 1 لـ 5 متأمّن بـ `CHECK` في الداتابيز.

### الواجهة واللغات والسرعة

**39. اللغتين بيشتغلوا إزاي؟**
كوكي `lang` ← `proxy.ts` يحوّل العنوان من جوه لـ `/ar/...` ← الـ layout يحط `dir="rtl"` ← كل نص جاي من `dictionaries/ar.ts` أو `en.ts`. العنوان اللي في المتصفح ما بيتغيّرش.

**40. RTL اتعمل إزاي؟**
`dir="rtl"` على `<html>`، وكلاسات Tailwind المنطقية (`ms-`, `pe-`, `inset-s-`, `text-start`) بتتقلب لوحدها. والأيقونات اللي ليها اتجاه بتتقلب بـ `rtl:-scale-x-100`.

**41. الجمع العربي (وجبة / وجبات / وجبةً) اتعمل إزاي؟**
`Intl.PluralRules` بيقول أنهي شكل يتستخدم مع الرقم، والقاموس فيه الأشكال لكل كلمة.

**42. يعني إيه Server Component وClient Component؟**
Server: بيشتغل على السيرفر، يكلّم الداتابيز، وكوده ما بيروحش للمتصفح. Client (`"use client"`): بيشتغل في المتصفح، للحاجات التفاعلية (أزرار، فورمات، خرايط).

**43. يعني إيه `Suspense` وskeleton؟**
الجزء الثابت من الصفحة يظهر فورًا، ومكان البيانات فيه هيكل رمادي لحد ما الداتابيز ترد. الصفحة ما تبقاش بيضا وإنت مستني.

**44. عملتوا إيه للسرعة؟**
Server Components، والجزء الثابت متجهّز مسبقًا، وتجهيز الصفحات قبل الضغط على اللينك، والصورة الأساسية تتحمّل الأول، والصور بالمقاس الصح، والرسوم والخرايط بتتحمّل وقت الحاجة، وفهارس في الداتابيز، واستعلامات بتشتغل مع بعض.

**45. ليه الخريطة بتتحمّل بطريقة مختلفة؟**
Leaflet بيلمس `window` (موجود في المتصفح بس)، فلو اتحمّل على السيرفر يقع. بنحمّله بـ `dynamic(..., { ssr: false })`.

**46. الأرقام اللي في الموقع حقيقية؟**
كلها بتتحسب من الداتابيز وقت فتح الصفحة. مفيش رقم ثابت أو متألّف. والكيلو والوجبات عمرهم ما بيتجمعوا مع بعض.

### "لو حصل كذا..."

**47. لو الداتابيز وقعت؟**
الصفحة الرئيسية بتخبّي الأجزاء الحية (الأرقام والتبرعات) بدل ما تعرض أرقام غلط. والـ API بيرجّع "حصل خطأ" من غير ما يكشف تفاصيل.

**48. لو الإيميل ما اتبعتش وقت التسجيل؟**
الحساب بيتعمل عادي، والشخص يضغط "ابعت الكود تاني".

**49. لو حد عدّل التوكن اللي في الكوكي؟**
التوقيع ما يطابقش، فـ `jwtVerify` يفشل والشخص يتعامل كأنه مش داخل.

**50. لو حد رفع ملف `.exe` واسمه `.jpg`؟**
أول بايتات مش بتاعة صورة، فيترفض بـ `photoType`. ولو عدّى بطريقة ما، sharp مش هيقدر يفتحه ويترفض برضه.

**51. لو المتبرع حاول يمسح تبرع محجوز؟**
409 `donationReservedNoDelete`. لازم الحجز يتلغي الأول.

**52. لو الأدمن شال تبرع عليه حجز؟**
الحجز يتلغي، والمستلم ياخد إشعار، والمتبرع ياخد إشعار، كله في transaction واحد.

**53. لو حد شغّل المشروع من غير `JWT_SECRET`؟**
السيرفر يرفض يعمل أي جلسة ويقول رسالة واضحة. ونفس الحكاية لو المفتاح أقصر من 32 حرف.
