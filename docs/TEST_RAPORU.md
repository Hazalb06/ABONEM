# Test raporu (Faz 19)

Tarih: 27.12.2026

Bu dosyaya yalnızca gerçekten denenenler yazıldı. Denenmeyen satırda **denenmedi** durur. Uydurma sonuç yoktur.

Ortam: yerel production (`next start`), ayrı test veritabanı `abonem_e2e`. Mevcut kullanıcı verisine dokunulmadı. E2E kendi hesabını açtı, iş bitince sildi.

## Birim testleri ve kapsam

`npm run test:coverage` → 310 test geçti.

| Dosya | Satır | Fonksiyon |
|---|---|---|
| `calc.ts` | %90,07 | %100 |
| `usage.ts` | %96,15 | %95,23 |
| `value.ts` | %90,38 | %97,29 |
| `split.ts` | %95,45 | %100 |
| `history.ts` | %90,99 | %94,33 |
| `format.ts` | %97,43 | %100 |

Hepsi %80 eşiğinin üstünde.

## Uç durumlar

| Durum | Nasıl denendi | Sonuç |
|---|---|---|
| Tarih kenarı: 31 Ocak aylık yenileme | Birim test + arayüzde başlangıç 31.01.2026 | Sonraki ödeme 31.12.2026 göründü. Şubat kayması birim testte 28/29 Şubat. |
| Tarih kenarı: 29 Şubat | Birim test (`calc`, hatırlatma) | Artık yılda 29 Şubat, diğer yılda 28 Şubat. Arayüzde 29 Şubat **denenmedi**. |
| 0 ₺ | Arayüzde özel abonelik, tutar 0 | Kayıt oldu. Listede kullanım başı **0,00 ₺**. |
| Dövizsiz kur | Test veritabanında kur tablosu boş; ChatGPT Go $8 eklendi | Uyarı: “Kur bilgisi yok…”. ChatGPT satırında “Kur yok”. Aylık toplam dövizi eklemedi: **1.000.389,99 ₺**. |
| Büyük tutar | 1.000.000,00 ₺ kaydedildi | Detayda **1.000.000,00 ₺** göründü. |
| Üst sınır aşımı | 1.000.000,01 ₺ kaydı denendi | “Tutar izin verilen üst sınırı aşıyor.” Kayıt olmadı. |
| Boş veri | Yeni hesap, abonelik yok | “3 aboneliğini ekle, harcamanı gör” çıktı. |
| Yetkisiz erişim | Çıkış sonrası `/panel` | `/giris?next=%2Fpanel` sayfasına yönlendi. E2E de geçti. |
| Çevrimdışı | Playwright: panel kopyası hazırlandı, ağ kapatıldı, `/` açıldı | Ana sayfa (panel kopyası) açıldı, çevrimdışı şerit göründü. Gerçek telefonda uçak modu **denenmedi**. |
| 360 px telefon | Playwright + tarayıcı, genişlik 360 | Yatay taşma 0. Açık ve koyu tema bakıldı. |
| Aynı ağdan farklı hesaplar | E2E, iki ayrı hesap | İkisi de giriş yaptı. |
| Aynı hesapla 6. deneme | E2E | 6. deneme engellendi. |
| Yanlış şifreyle hesap silme | E2E | Silinmedi, “Şifre hatalı.” |
| Premium kilidi | `/rapor` ücretsiz hesap | “Premium ile aç” göründü. |
| Production’da demo | `next start`, Premium sayfası | Demo düğmesi yok. Ödeme anahtarı boş olduğu için plan düğmeleri kapalı. |

## E2E

`npm run test:e2e` → 7 test geçti.

Kritik akış süresi (kayıt → silme) 90 sn sınırının altında kaldı. Ana sayfa production’da yaklaşık 421 ms’de yüklendi (yerel ölçüm).

## Veritabanı

- `abonem_e2e` üzerinde `prisma migrate deploy`: 13 migration, bekleyen yok.
- `prisma db seed`: 16 kategori, 189 servis, 574 plan.
- Seed sonrası kullanıcı sayısı 0. Test kullanıcısı oluşmadı.
- Mevcut `neondb` sıfırlanmadı. `prisma migrate reset` ve `db push` çalıştırılmadı.

## Production build boyutları

`npm run build` Next.js 16.5.3 ile geçti, uyarı görünmedi. `.next/diagnostics/route-bundle-stats.json` içindeki ilk yükleme JS (sıkıştırılmamış):

| Sayfa | Bayt |
|---|---|
| `/` | 698070 |
| `/panel` | 802954 |
| `/giris` | 887829 |
| `/kayit` | 889481 |

## Production turu

`next start` ile kayıt, boş ana sayfa, Netflix ekleme, aylık toplam 389,99 ₺, check-in, kâr/zarar, Premium kilidi, çıkış, tekrar giriş, hesap silme denendi. Tur hesabı silindi.

## Denenmedi

- Gerçek telefonda uçak modu ve ana ekrana ekleme
- Lighthouse (bu fazda yeniden ölçülmedi)
- Canlı Gemini, iyzico veya e-posta (testlerde sahte/boş anahtar kullanıldı)
- Vercel üzerinde production yayını (Faz 20)
- Kalan 420 doğrulanamayan katalog fiyatı (resmî sayfada net fiyat görülmedi, boş bırakıldı)

## Fiyat

Resmî sayfada görülen güncel fiyatlar:

- YouTube Premium Bireysel yıllık: 1.199,99 ₺
- ChatGPT Go: 8 USD / ay

Diğer boş fiyatlar uydurulmadı.
