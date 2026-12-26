# Faz 17: PWA, Mobil Uyum ve Erişilebilirlik

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 16](faz-16.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-17-pwa-mobil` | [Faz 18](faz-18.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Abonem'i telefona uygulama gibi yüklenebilir (PWA) hâle getirmek, web push bildirimlerini eklemek ve tüm uygulamada erişilebilirlik denetimi yapmak.

## 🚫 Kapsam dışı
App Store / Play Store yayını.

## ✅ Yapılacaklar (TODO)

### PWA
- [x] `src/app/manifest.ts`: ad "Abonem", kısa ad, tema rengi, 192/512 px ve maskable ikonlar
- [x] `public/sw.js` (ek paket olmadan): statik dosyaları önbellekle, çevrimdışı açılışta son görülen paneli göster + "çevrimdışısın" şeridi
- [x] "Ana ekrana ekle" yönlendirmesi (Android'de kurulum isteği, iOS'ta talimat kartı)

### Web push
- [x] VAPID anahtarları (`.env`), `PushSubscription` tablosu, profilde "Telefon bildirimleri" anahtarı
- [x] Faz 09 hatırlatmaları e-postaya ek olarak push ile de gönderilir

### Mobil ve erişilebilirlik denetimi
- [x] Tüm sayfaları 360 px'te gez: taşma, kesilen metin, küçük dokunma hedefi düzelt
- [x] axe DevTools / Lighthouse ile her sayfa: eksik etiket, kontrast, başlık sırası, form `label` eşleşmeleri
- [x] Klavye ile tam gezinme; Dialog açılınca odak içeride kalır, Esc ile kapanır
- [x] `prefers-reduced-motion` desteği

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Service worker yalnızca kendi kökeninde; kişisel API yanıtları uzun süre önbelleklenmez; push uç noktası oturum ister. | ☑ |
| **(ii) Performans ve Hız** | Statik varlıklar önbellekten; tekrar ziyarette anında açılış. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Telefonda gerçek uygulama hissi (tam ekran, alt gezinme); çevrimdışı durumda açık mesaj. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Uygulama ikonu ve açılış ekranı marka renginde; güvenli alan (notch) boşlukları. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Android Chrome'da "Uygulamayı yükle" çıkıyor, yüklenince tam ekran açılıyor
- [ ] Uçak modunda uygulama açılıyor ve çevrimdışı şeridi görünüyor
- [ ] Lighthouse: PWA kontrolleri geçer, Erişilebilirlik ≥ 95 (panel, abonelikler, analiz)
- [ ] Uç durumlar: bildirim izni reddedilince e-postaya düşüş; iOS'ta push desteklenmiyorsa anahtar gizli

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 17'ini yapıyoruz. Ekteki roadmap/faz-17.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-17): pwa, mobil uyum ve erişilebilirlik"` → `dev` dalına Pull Request açıldı; birleştirme onay bekliyor
- [x] **Çıktı:** Yüklenebilir PWA, push bildirimleri, erişilebilirlik denetimi.
