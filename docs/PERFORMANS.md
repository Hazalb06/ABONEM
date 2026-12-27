# Performans ölçümü (Faz 18)

Tarih: 27.12.2026

Ölçüm ortamı: yerel production, Lighthouse mobil, simüle yavaş 4G.

- Önce: Faz 17 birleşmesi (`44b3def`), `next start -p 3002`. Güvenlik başlıkları yoktu.
- Sonra: Faz 18 dalı, `next start -p 3001`. Nonce’lu CSP ve HSTS vardı.

Uydurma sayı yoktur. Laboratuvar Lighthouse INP üretmedi; INP **ölçülemedi**.

## Lighthouse mobil: önce / sonra

| Sayfa | Ölçüm | Performance | Accessibility | Best Practices | SEO | LCP | CLS | INP | TBT |
|---|---|---|---|---|---|---|---|---|---|
| `/` | Önce | 96 | 100 | 100 | 100 | 0,9 sn | 0,126 | ölçülemedi | 30 ms |
| `/` | Sonra | 96 | 100 | 100 | 100 | 0,9 sn | 0,126 | ölçülemedi | 30 ms |
| `/giris` | Önce | 100 | 100 | 100 | 100 | 0,8 sn | 0 | ölçülemedi | 30 ms |
| `/giris` | Sonra | 100 | 100 | 100 | 100 | 0,8 sn | 0 | ölçülemedi | 30 ms |

Hedefler: Performance ≥ 90, LCP < 2,5 sn, CLS < 0,1, INP < 200 ms.

- Performance ve LCP tuttu.
- `/giris` CLS tuttu.
- `/` CLS 0,126 kaldı. Kayma, “Ne işe yarar?” bölümünün “Ana ekrana ekle” kartı geldikten sonra aşağı inmesinden. Bu kart Faz 17 davranışıdır; tasarım ve kedi logosu değiştirilmedi.
- INP laboratuvarda ölçülemedi.

**Kontrol sonrası (27.12.2026):** Kart sayfanın en altına alındı. Chromium ile 412 px genişlikte, kart görünürken `/` CLS **0** ölçüldü. Lighthouse yeniden çalıştırılmadı.

Kabul kriterindeki Lighthouse satırı (Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90) her iki sayfada da geçti.

## Paket analizi

`@next/bundle-analyzer` bu doğrulamada yeniden çalıştırılmadı. Önceki webpack raporu duruyor; aşağıdaki boyutlar bu oturumda yeniden ölçülmedi.

İstemci tarafında 100 KB üzeri parçalar (önceki rapor):

| Parça | Yaklaşık boyut | Ne olduğu | Karar |
|---|---|---|---|
| Recharts | 354 KB | Grafik kütüphanesi | Analiz / kâr-zarar / fiyat geçmişinde `next/dynamic` ile yükleniyor |
| Next.js istemci | 241 KB | App Router | Çerçeve; bölünmedi |
| React DOM | 214 KB | React | Çerçeve; bölünmedi |
| Next.js main | 130 KB | Yönlendirici | Çerçeve; bölünmedi |
| Zod | 85 KB | Form doğrulama | 100 KB altında |

Gereksiz 100 KB üzeri istemci kodu bulunmadı; ek bölme yapılmadı.

## Veritabanı

Prisma sorguları 27.12.2026’da yerelde ölçüldü (Neon ağı dahil):

| Sorgu | Süre |
|---|---|
| Kullanıcının aktif abonelikleri | 70 ms |
| `nextRenewalDate` filtresi | 66 ms |
| Son 7 gün `usedAt` | 64 ms |

`userId + status`, `nextRenewalDate` ve `subscriptionId + usedAt` indexleri şemada duruyor. 100 ms üzeri yavaş sorgu görülmedi; yeni index eklenmedi.

## Önbellek

- Katalog ve döviz kurları `cacheLife("hours")` ile önbellekte.
- Kişisel API yanıtları `Cache-Control: private, no-store`.
- Kişisel veri paylaşımlı önbelleğe konmadı.
