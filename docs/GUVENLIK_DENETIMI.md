# Güvenlik denetimi (Faz 18)

Tarih: 27.12.2026

Her Server Action ve API rotası oturum, girdi doğrulama ve sahiplik açısından tek tek bakıldı. API rotaları `requireUser()` yerine `getSession()` kullanır; oturum yoksa giriş sayfasına yönlendirmek yerine **401** döner. Bu, JSON istemcileri için doğru davranıştır.

## Server Action'lar

| Uç nokta | Oturum | Zod / girdi | Sahiplik | Sonuç |
|---|---|---|---|---|
| `createSubscription` | `requireUser()` | `subscriptionWriteSchema` | yeni kayıt `userId` ile yazılır | ✅ |
| `updateSubscription` | `requireUser()` | id + yazma şeması | `findFirst({ id, userId })` | ✅ |
| `deleteSubscription` | `requireUser()` | `subscriptionIdSchema` | `deleteMany({ id, userId })` | ✅ |
| `setStatus` | `requireUser()` | id + `statusSchema` + dondurma notu/tarih | `findFirst({ id, userId })` | ✅ |
| `createCard` / `updateCard` / `deleteCard` | `requireUser()` | `cardWriteSchema` | `userId` filtresi; başka kart 404; silince abonelik kalır | ✅ |
| `applyCatalogPrice` | `requireUser()` | `subscriptionIdSchema` | `findFirst({ id, userId })` | ✅ |
| `checkInToday` | `requireUser()` | `checkInSchema` | `ownedTrackableSubscription` | ✅ |
| `saveUsageEstimate` | `requireUser()` | `usageEstimateSchema` | `ownedTrackableSubscription` | ✅ |
| `submitWeeklySurvey` | `requireUser()` | `weeklySurveySchema` | yalnızca kullanıcının abonelikleri | ✅ |
| `saveSharedSplit` | `requireUser()` | `saveSchema` | `findFirst({ id, userId })` | ✅ |
| `setMemberPaid` | `requireUser()` | üye id + boolean | `subscription.userId` | ✅ |
| `updateProfile` | `requireUser()` | `profileSchema` | yalnızca kendi `userId` | ✅ |
| `deleteAccount` | `getSession()` yoksa `/giris` | e-posta eşleşmesi, şifre | kendi hesabı | ✅ |
| `setLocale` | isteğe bağlı oturum | `isLocale` | oturum varsa kendi dil kaydı | ✅ |
| `applyAlternativeSuggestion` | `requireUser()` | `applySchema` | öneri + abonelik `userId` | ✅ |
| `applyValueDecision` | `requireUser()` | `applySchema` | rapor ve `findFirst({ id, userId })` | ✅ |
| `startPremiumTrial` | `requireUser()` | girdi yok | kendi `userPlan` | ✅ |
| `startPremiumCheckout` | `requireUser()` | `MONTHLY` / `YEARLY` | kendi ödeme kaydı | ✅ |
| `cancelPremiumAtPeriodEnd` | `requireUser()` | girdi yok | kendi `userPlan` | ✅ |
| `activateDemoPremium` | `requireUser()` | girdi yok; demo kapalıysa red | kendi `userPlan` | ✅ |
| `probeSharedFeature` | `requireUser()` | girdi yok | `hasFeature` sunucuda | ✅ |
| `updateCatalogPlanPrice` | `requireAdmin()` | `updateSchema` | yönetici; katalog ortak veri | ✅ |
| `saveOnboarding` | `requireUser()` | `onboardingSchema` | kendi `userSettings` | ✅ |
| `markNotificationRead` | `requireUser()` | bildirim id şeması | `updateMany({ id, userId })` | ✅ |
| `markAllNotificationsRead` | `requireUser()` | girdi yok | `userId` filtresi | ✅ |

## API rotaları

| Uç nokta | Oturum | Zod / girdi | Sahiplik | Sonuç |
|---|---|---|---|---|
| `GET/POST /api/auth/[...all]` | Better Auth | e-posta/şifre kancası; hız sınırı | kendi oturumu | ✅ |
| `GET /api/cron/fx` | `CRON_SECRET` | yok | kullanıcı verisi yok | ✅ |
| `GET /api/cron/prices` | `CRON_SECRET` | yok | kullanıcı verisi yok | ✅ |
| `GET /api/cron/reminders` | `CRON_SECRET` | yok | iş tüm kullanıcıları tarar, dışarı sızdırmaz | ✅ |
| `GET /api/disa-aktar/csv` | `getSession()` → 401 | yok | `buildSubscriptionsCsv(userId)` | ✅ |
| `GET /api/disa-aktar/json` | `getSession()` → 401 | yok | `buildOwnJsonExport(userId)` | ✅ |
| `GET/POST /api/odeme/iyzico` | iyzico token | token 1–200 karakter | ödeme kaydı token ile bulunur, sonuç sunucudan doğrulanır | ✅ |
| `POST /api/premium/asistan` | `getSession()` → 401 | `assistantQuestionSchema`, gövde boyutu | `getAssistantPayload(userId)` | ✅ |
| `GET /api/premium/oneriler` | `getSession()` → 401 | yok | `getAlternativesPageData(userId)` | ✅ |
| `POST /api/premium/paylasim` | `getSession()` → 401 | yok | `hasFeature` sunucuda | ✅ |
| `POST /api/push` | `getSession()` → 401 | `pushSubscribeSchema` | kayıt `userId` ile yazılır | ✅ |
| `DELETE /api/push` | `getSession()` → 401 | `pushUnsubscribeSchema` | `deleteMany({ userId, endpoint })` | ✅ |
| `GET /api/takvim/ics` | `getSession()` → 401 | yok | `getCalendarData(userId)` | ✅ |

## Diğer kontroller

- `npm audit`: 0 açık. Prisma 7.10.1 duruyor; `effect@3.22.1` ve `mysql2@3.25.0` override ile alındı.
- Hata sayfaları yığın izi göstermez (`error.tsx`, `global-error.tsx`).
- Loglarda e-posta, token ve şifre yok; yapay zekâ hatasında yalnızca tür ve HTTP kodu yazılır.
- KVKK aydınlatma metni ve zorunlu çerez bilgilendirmesi `/kvkk` ve `/gizlilik` sayfalarındadır.
