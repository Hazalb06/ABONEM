# Faz 12: Bütçe ve Uyarılar

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 11](faz-11.md) tamamlanmış ve commit'lenmiş olmalı | 1 gün | `faz-12-butce-uyarilar` | [Faz 13](faz-13.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Aylık abonelik bütçesi, bütçe aşımı uyarısı ve fiyat artışı (zam) takibi.

## 🚫 Kapsam dışı
YZ önerileri.

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 12" maddelerini de yap ve orada işaretle

### Bütçe
- [x] Profil/panelde aylık bütçe belirleme; panelde ilerleme çubuğu (%80'de warning, %100'de danger token'ı; ikon ve metinle)
- [x] Yeni abonelik eklerken "Bu abonelikle bütçeni X ₺ aşacaksın" ön uyarısı
- [x] Bütçe aşımında bildirim (Faz 09 altyapısı)

### Fiyat artışı takibi
- [x] Kullanıcı fiyatı güncelleyince veya katalog fiyatı değişince `PriceHistory` kaydı
- [x] Zam bildirimi: "Spotify fiyatı 59,99 ₺ → 79,99 ₺ (%33). Yıllık etkisi: +240 ₺"
- [x] Abonelik ayrıntısında fiyat geçmişi mini grafiği
- [x] Basit yönetici sayfası (`/yonetim/katalog`, yalnızca ADMIN rolü): katalog fiyatlarını güncelle → o plana bağlı kullanıcılara "fiyat değişmiş olabilir, kontrol et" bildirimi

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Yönetici sayfası rol kontrolü sunucuda (`role === 'ADMIN'`); normal kullanıcı 404 görür. | ☑ |
| **(ii) Performans ve Hız** | Bütçe hesabı mevcut aylık toplamı yeniden kullanır, ek sorgu yok. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Uyarılar engelleyici değil, bilgilendirici; bütçe isteğe bağlı. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | İlerleme çubuğu warning ve danger token'larını kullanır; durum ikon ve metinle de belirtilir, yüzdesi metinle yazılıdır. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Bütçe %80 ve %100 eşiklerinde warning ve danger token'ları, ikon ve metinle bildirim
- [x] Fiyat güncellemesi geçmişe ve bildirime yansıyor
- [x] Uç durumlar: bütçe 0 veya boş → uyarı sistemi kapalı; fiyat düşüşü "indirim" olarak gösteriliyor; normal kullanıcı `/yonetim` → 404

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 12'ini yapıyoruz. Ekteki roadmap/faz-12.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-12): bütçe ve uyarılar"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Bütçe yönetimi ve zam takibi.
