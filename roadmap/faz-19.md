# Faz 19: Test ve Production Hazırlığı

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| E | [Faz 18](faz-18.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-19-test-production` | [Faz 20](faz-20.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Fonksiyonel ve uç durum testlerini tamamlamak, production build hatalarını gidermek, ortam değişkenlerini ve veritabanı geçişlerini canlıya hazır hâle getirmek.

## 🚫 Kapsam dışı
Sunucuya yükleme (Faz 24).

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 19" maddelerini de yap ve orada işaretle

### Testler
- [x] Vitest birim testleri: `calc`, `usage`, `value`, `split`, `history`, `format` → bu dosyalarda kapsam ≥ %80
- [x] Playwright E2E kritik akışlar: kayıt → abonelik ekle → panelde toplam → check-in → kâr/zarar → çıkış; Premium kilidi; hesap silme
- [x] `docs/TEST_RAPORU.md`: uç durum test listesi ve sonuçları (tarih kenarları, 0 ₺, dövizsiz kur, büyük tutar, boş veri, yetkisiz erişim, çevrimdışı)
- [x] CI'a `npm test` ve Playwright (headless) ekle

### Production hazırlığı
- [x] `npm run build` uyarısız; tip ve lint hatası sıfır
- [x] `.env.example` güncel ve eksiksiz; production için ayrı Neon dalı (branch) / veritabanı
- [x] `prisma migrate deploy` ile temiz veritabanına tüm migration'lar sorunsuz uygulanıyor; production seed (yalnızca katalog, test kullanıcısı yok)
- [x] `DEMO_MODE`, test anahtarları ve debug logları production'da kapalı
- [x] Hata izleme: `error.tsx` + `global-error.tsx`; sunucu hataları loglanıyor
- [x] `npm run start` ile production modunda yerelde tam tur deneme

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Production ortam değişkenleri yalnızca Vercel panelinde; test kullanıcıları ve demo anahtarları production'a taşınmaz. | ☑ |
| **(ii) Performans ve Hız** | Production build boyutları kaydedilir; E2E testlerde sayfa yükleme süreleri izlenir. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Testler gerçek kullanıcı akışlarını (mobil viewport dahil) kapsar. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Playwright ile ana sayfaların ekran görüntüleri `docs/ekran-goruntuleri/` klasörüne alınır. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] `npm test` ve E2E testleri yeşil
- [x] CI yeşil (PR açılınca bakılacak)
- [x] Boş bir veritabanında `migrate deploy` + seed hatasız
- [x] `npm run build && npm run start` → tüm akışlar hatasız
- [x] `docs/TEST_RAPORU.md` uç durum tablosu dolu

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 19'ini yapıyoruz. Ekteki roadmap/faz-19.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-19): test ve production hazırlığı"` → `dev` dalına Pull Request (birleştirilmedi)
- [x] **Çıktı:** Test raporu, hatasız production build, hazır migration'lar.
