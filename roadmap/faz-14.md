# Faz 14: Premium Üyelik Altyapısı

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 13](faz-13.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-14-premium` | [Faz 15](faz-15.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Ücretsiz/Premium plan ayrımını, sunucu tarafı özellik kilidini (feature gating) ve iyzico sandbox ile test ödemesini kurmak.

## 🚫 Kapsam dışı
Gerçek para tahsilatı (yalnızca sandbox).

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 14" maddelerini de yap ve orada işaretle

### Model ve yetki
- [x] `UserPlan`: userId, plan (FREE/PREMIUM), status, currentPeriodEnd, provider, providerRef
- [x] `src/server/entitlements.ts`: `hasFeature(user, 'ai_suggestions' | 'ai_report' | 'export' | 'shared' | 'budget_alerts')`: tek yetki kaynağı
- [x] Premium özellikler hem arayüzde (kilit rozeti) hem **sunucuda** kontrol edilir
- [x] 7 günlük ücretsiz Premium deneme (kart istemeden, bir kez)

### Ödeme (iyzico sandbox)
- [x] `/premium` fiyat sayfası: aylık ve yıllık seçenek, özellik karşılaştırma tablosu
- [x] iyzico Checkout Form (sandbox anahtarları `.env`'de) → başarılı ödeme sonrası callback'te **sunucudan** ödeme durumu doğrulanır → `UserPlan` güncellenir — anahtar bekliyor
- [x] Sandbox test kartları yalnızca geliştirme notlarında; kart bilgisi uygulamada hiç tutulmaz/görülmez (iyzico formu)
- [x] Profilde "Premium'u yönet": bitiş tarihi, iptal (dönem sonunda biter)
- [x] Ödeme anahtarı yoksa "Demo modu": danışman sunumu için Premium'u test olarak açan düğme (yalnızca `DEMO_MODE=true` iken)

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Ödeme sonucu istemciden gelen parametreye değil, iyzico API doğrulamasına dayanır; callback idempotent; anahtarlar yalnızca sunucuda; kart verisi uygulamaya hiç uğramaz. | ☑ |
| **(ii) Performans ve Hız** | Yetki kontrolü oturumla birlikte tek sorgu; sonuç istek boyunca önbellekte (`cache()`). | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Kilitli özellikte "Premium ile aç" açıklaması ve önizleme; ödeme sonrası net başarı/başarısızlık ekranı. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Premium rozet ve fiyat kartları marka renginde; önerilen plan vurgulu. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Ücretsiz kullanıcı Premium Server Action'ını doğrudan çağırınca 403
- [x] Sandbox ödemesi sonrası Premium açılıyor, süre bitince FREE'ye dönüyor — anahtar bekliyor
- [x] Uç durumlar: aynı callback iki kez gelince çift kayıt yok; ödeme iptal edilince plan değişmiyor; deneme ikinci kez başlatılamıyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 14'ini yapıyoruz. Ekteki roadmap/faz-14.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-14): premium üyelik altyapısı"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Premium plan altyapısı ve test ödemesi.
