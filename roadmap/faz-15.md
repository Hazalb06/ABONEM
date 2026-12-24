# Faz 15: Yapay Zekâ: Alternatif Abonelik Önerisi

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 14](faz-14.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-15-yz-alternatif` | [Faz 16](faz-16.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Premium kullanıcılara yapay zekâ ile daha uygun fiyatlı plan/servis önerileri sunmak: öğrenci/aile planı, yıllık plan, muadil servis, rotasyon planı.

## 🚫 Kapsam dışı
Sohbet asistanı (Faz 16'da isteğe bağlı).

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 15" maddelerini de yap ve orada işaretle

### YZ altyapısı
- [x] `npm i -E ai@7` (AI SDK); AI Gateway anahtarı ve model adı `.env`'de (`AI_GATEWAY_API_KEY`, `AI_MODEL`)
- [x] `@ai-sdk/google` 4.x; `GOOGLE_GENERATIVE_AI_API_KEY` varsa doğrudan Gemini (`GEMINI_MODEL`, öntanım `gemini-3.5-flash-lite`)
- [x] `src/server/ai/client.ts`: tek giriş noktası, zaman aşımı (20 sn), hata yakalama
- [x] `src/server/ai/prompts/` altında sürümlü prompt dosyaları (`alternatives.v1.ts`)
- [x] Yapılandırılmış çıktı: Zod şeması ile (`generateObject` / structured output), serbest metin ayrıştırılmaz — AI SDK 7'de `generateText` + `Output.object`

### Öneri motoru
- [x] **Halüsinasyonu önleme:** Modele yalnızca kullanıcının abonelikleri + **katalogdaki gerçek planlar ve fiyatlar** verilir; model katalog dışı fiyat uyduramaz; dönen her öneri katalogla sunucuda doğrulanır, eşleşmeyen atılır
- [x] Öneri türleri: daha ucuz plan (öğrenci/aile/yıllık), muadil servis (aynı kategoride daha ucuz), paylaşım, **rotasyon planı** (ör. "Ocak–Mart Netflix, Nisan–Haziran Disney+")
- [x] Her öneri: başlık, açıklama ("neden"), aylık tasarruf (₺, sunucuda yeniden hesaplanır), güven düzeyi
- [x] Sonuç `AiInsight` tablosunda önbelleklenir; abonelikler değişmedikçe yeniden üretilmez (girdi hash'i)

### Arayüz
- [x] `/analiz/oneriler`: öneri kartları, "Uygula" (ör. planı değiştir), "İlgilenmiyorum"; paylaş önerisinde kayıt değişmez, "Paylaşımı ayarla" ortak bölüme gider
- [x] Ücretsiz kullanıcıya bulanık önizleme + "Premium ile aç"

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Modele ad/e-posta/kişisel veri gönderilmez (yalnızca servis, plan, tutar, kullanım sıklığı); prompt enjeksiyonuna karşı kullanıcı notları modele gönderilmez; kullanıcı başı günlük YZ kotası (ör. 10 istek) ve hız sınırı. | ☑ |
| **(ii) Performans ve Hız** | Önbellek ile tekrar eden çağrı yok; istek akışlı (streaming) gösterilir veya iskelet ekranla beklenir; hızlı/ucuz model. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Önerinin nedeni ve tasarruf tutarı açık; "YZ önerisidir, fiyatları kontrol et" notu; hata olursa kural tabanlı önerilere (Faz 11) geri düşülür. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | YZ kartları ayırt edici ama abartısız (küçük ✨ ikonu); tasarruf tutarı vurgulu. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Katalogda olmayan bir servis/fiyat önerisi asla ekrana gelmiyor (sunucu doğrulaması testi)
- [x] Aynı aboneliklerle ikinci istek önbellekten geliyor (LLM çağrısı yok) — birim testi ve canlı `/api/premium/oneriler` (`fromCache: true`) doğrulandı
- [x] Uç durumlar: API anahtarı yok/hata → kural tabanlı öneriye düşüş; kota dolunca anlaşılır mesaj; 1 abonelikli kullanıcı; tüm abonelikler zaten en ucuz planda → "Zaten iyi durumdasın" — birim testleri ve canlı Premium ekranı doğrulandı
- [x] Ücretsiz kullanıcı uç noktayı doğrudan çağırınca 403

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 15'ini yapıyoruz. Ekteki roadmap/faz-15.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-15): yapay zekâ: alternatif abonelik önerisi"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** YZ destekli alternatif ve tasarruf önerileri.
