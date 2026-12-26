# Faz 11: Kâr/Zarar Şeması ve Karar Matrisi

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 10](faz-10.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-11-kar-zarar` | [Faz 12](faz-12.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Her abonelik için değer skoru hesaplamak ve kural tabanlı karar önermek: **Sürekli tut / İhtiyaç olunca al / Paylaş / İptal et**. (Ücretsiz sürüm; YZ yorumlu hâli Faz 16'da.)

## 🚫 Kapsam dışı
Yapay zekâ çağrıları.

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 11" maddelerini de yap ve orada işaretle

### Değer skoru (`src/lib/value.ts`, 0–100)
- [x] Girdiler: kullanım başı maliyet, kullanım sıklığı, önem derecesi, son kullanım tarihi, kategori içi muadil var mı
- [x] Formül belgelenir ve kodda tek yerde durur; ağırlıklar sabit (ör. kullanım %40, maliyet %30, önem %20, tazelik %10)

### Karar kuralları
- [x] **Sürekli tut:** skor ≥ 70
- [x] **İhtiyaç olunca al** (otomatik yenilemeyi kapat, gerektiğinde aç): skor 40–69 ve kullanım düzensiz
- [x] **Paylaş:** aile planı olan servis + kişi başı maliyet bireyselden düşük
- [x] **İptal et:** skor < 40 veya 30+ gün kullanılmamış
- [x] Her kararın yanında "Neden?" açıklaması (ör. "Ayda 1 kez kullanıyorsun, kullanım başı 229 ₺")
- [x] Aylık → yıllık plana geçiş tasarrufu (katalogda yıllık plan varsa)

### Görselleştirme
- [x] **Kâr/zarar matrisi:** X ekseni aylık maliyet, Y ekseni kullanım; 4 bölge (Değerli · Pahalı ama kullanılıyor · Ucuz ama gereksiz · Zarar)
- [x] Abonelik başına kâr/zarar çubuğu (kullanıcının biçtiği değer − maliyet)
- [x] "Tümünü uygularsan aylık X ₺, yıllık Y ₺ tasarruf" özeti

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Hesaplar sunucuda; istemci skoru değiştiremez. | ☑ |
| **(ii) Performans ve Hız** | Skorlar sayfa isteğinde hesaplanır (saf fonksiyon, veritabanı yükü yok); matris grafiği lazy. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Öneri dili yargılayıcı değil, önerici; son karar kullanıcıda ("Uygula" / "Yoksay"); "İptal et" önerisi iptal rehberine bağlanır. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | 4 karar türü için sabit renk + ikon + etiket; matris bölgeleri hafif arka plan tonlarıyla. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Vitest: her karar türü için en az 2 senaryo testi (toplam ≥ 10)
- [x] Uç durumlar: tek abonelik; hiç kullanım verisi yok (yalnızca tahmin); ücretsiz (0 ₺) abonelik → her zaman "tut"; deneme aboneliği → "deneme bitmeden karar ver" uyarısı
- [x] Tasarruf özeti, önerilen iptallerin aylık eşdeğer toplamına eşit

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 11'ini yapıyoruz. Ekteki roadmap/faz-11.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-11): kâr/zarar şeması ve karar matrisi"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Kâr/zarar şeması, değer skoru, karar matrisi.
