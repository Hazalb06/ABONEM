# Faz 06: Kategori ve Döviz Desteği

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 05](faz-05.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-06-kategori-doviz` | [Faz 07](faz-07.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
USD/EUR ile ödenen abonelikleri TCMB kuru ile TL'ye çevirmek ve tüm abonelikleri ortak bir "aylık eşdeğer" tutara getiren hesaplama motorunu yazmak.

## 🚫 Kapsam dışı
Grafikler ve panel (Faz 07–08).

## ✅ Yapılacaklar (TODO)

### Kur servisi
- [x] `src/server/fx.ts`: TCMB `https://www.tcmb.gov.tr/kurlar/today.xml` adresinden USD ve EUR **ForexSelling** değerini çek, `ExchangeRate` tablosuna yaz
- [x] Günde bir kez güncelle: Vercel Cron (`vercel.json`, hafta içi 15:45 sonrası) + `/api/cron/fx` (CRON_SECRET ile korunur) — CRON_SECRET eklendi, anahtarsız çağrı 401 doğrulandı; zamanlanmış çalışma Faz 20 yayınıyla başlar
- [x] Kur alınamazsa (hafta sonu/tatil/hata) en son kayıtlı kur kullanılır ve arayüzde "Kur: GG.AA.YYYY" notu gösterilir

### Hesaplama motoru (`src/lib/calc.ts`, saf fonksiyonlar)
- [x] `toMonthly(priceMinor, cycle)`: haftalık × 52/12, 3 aylık ÷ 3, yıllık ÷ 12
- [x] `toTRY(amountMinor, currency, rates)`
- [x] `monthlyTotal(subs, rates)`, `yearlyTotal`, `byCategory`
- [x] Yuvarlama kuralı tek yerde: hesaplar kuruşta, gösterimde 2 basamak

### Kategori
- [x] Abonelik listesinde kategori filtresi; özel aboneliklere kategori seçimi
- [x] Kategori başına aylık toplam fonksiyonu (Faz 08'de grafikte kullanılacak)

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Cron uç noktası `Authorization: Bearer CRON_SECRET` olmadan 401 döner; dış XML güvenli ayrıştırılır (yalnızca beklenen alanlar). | ☑ |
| **(ii) Performans ve Hız** | Kur her istekte çekilmez; veritabanından okunur ve önbelleklenir (`unstable_cache`/`use cache`, 1 saat). | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Dövizli aboneliklerde hem orijinal tutar hem TL karşılığı: "$20,00 ≈ 690,40 ₺". | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Döviz rozetleri (USD/EUR) küçük ve tutarlı. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Vitest: `calc.ts` için en az 15 birim testi (tüm döngüler, tüm para birimleri)
- [x] Uç durumlar: kur tablosu boşsa uygulama çökmeden "kur bilgisi yok" uyarısı; 0 tutar; çok büyük tutarda taşma yok; haftalık 9,99 → aylık doğru
- [x] Cron uç noktası gizli anahtarsız çağrılınca 401

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 06'ini yapıyoruz. Ekteki roadmap/faz-06.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-06): kategori ve döviz desteği"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Döviz servisi, aylık eşdeğer hesaplama motoru (testli).
