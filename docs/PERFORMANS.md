# Performans ölçümü (Faz 18)

Tarih: 26.12.2026

Ölçüm ortamı: yerel production (`npx next start -p 3001`), Lighthouse mobil, simüle yavaş 4G. Port 3000 geliştirme sunucusunda doluydu.

Uydurma sayı yoktur. Laboratuvar Lighthouse INP üretmedi; INP **ölçülemedi**.

## Lighthouse mobil: önce / sonra

Aynı makine, aynı sayfalar. “Önce” Faz 18 başlıkları eklenmeden, “sonra” sertleştirmeden sonra alındı.

| Sayfa | Ölçüm | Performance | Accessibility | Best Practices | SEO | LCP | CLS | INP | TBT |
|---|---|---|---|---|---|---|---|---|---|
| `/` | Önce | 96 | 100 | 100 | 100 | 0,9 sn | 0,126 | ölçülemedi | 30 ms |
| `/` | Sonra | 96 | 100 | 100 | 100 | 0,9 sn | 0,126 | ölçülemedi | 30 ms |
| `/giris` | Önce | 100 | 100 | 100 | 100 | 0,8 sn | 0 | ölçülemedi | 30 ms |
| `/giris` | Sonra | 100 | 100 | 100 | 100 | 0,8 sn | 0 | ölçülemedi | 30 ms |

Hedefler: Performance ≥ 90, LCP < 2,5 sn, CLS < 0,1, INP < 200 ms.

- Performance ve LCP tuttu.
- `/giris` CLS tuttu.
- `/` CLS 0,126 kaldı. Lighthouse film şeridinde “Ana ekrana ekle” kartı ilk boyadan sonra geliyor ve “Ne işe yarar?” bölümünü aşağı itiyor. Bu kart Faz 17 davranışıdır; tasarım değiştirilmedi.
- INP laboratuvarda ölçülemedi.

Kabul kriterindeki Lighthouse satırı (Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90) her iki sayfada da geçti.

Ara ölçümde CSP satır içi stil hataları Best Practices’i 92’ye düşürmüştü. Sonner stil etiketine nonce verildikten ve `style-src-attr` açıldıktan sonra Best Practices yeniden 100 oldu.

## Paket analizi

`@next/bundle-analyzer` Turbopack ile rapor üretmedi. Rapor `ANALYZE=true next build --webpack` ile alındı.

İstemci tarafında 100 KB üzeri parçalar:

| Parça | Yaklaşık boyut | Ne olduğu | Karar |
|---|---|---|---|
| Recharts | 354 KB | Grafik kütüphanesi | Analiz / kâr-zarar / fiyat geçmişinde `next/dynamic` ile yükleniyor |
| Next.js istemci | 241 KB | App Router | Çerçeve; bölünmedi |
| React DOM | 214 KB | React | Çerçeve; bölünmedi |
| Next.js main | 130 KB | Yönlendirici | Çerçeve; bölünmedi |
| Zod | 85 KB | Form doğrulama | 100 KB altında |

Gereksiz 100 KB üzeri istemci kodu bulunmadı; ek bölme yapılmadı.

## Veritabanı

Prisma sorguları yerelde ölçüldü (Neon ağı dahil):

| Sorgu | Süre |
|---|---|
| Kullanıcının aktif abonelikleri | 70 ms |
| `nextRenewalDate` filtresi | 63 ms |
| Son 7 gün `usedAt` | 62 ms |

`userId + status`, `nextRenewalDate` ve `subscriptionId + usedAt` indexleri şemada duruyor. 100 ms üzeri yavaş sorgu görülmedi; yeni index eklenmedi.

Önceki sorgu süreleri bu dosyaya yazılmadı: Faz 18 başındaki ham çıktı saklanmadı.

## Önbellek

- Katalog ve döviz kurları `cacheLife("hours")` ile önbellekte.
- Kişisel API yanıtları `Cache-Control: private, no-store`.
- Kişisel veri paylaşımlı önbelleğe konmadı.
