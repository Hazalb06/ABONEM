# Faz 13: Ortak Abonelik Bölüşümü

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 12](faz-12.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-13-ortak-abonelik` | [Faz 14](faz-14.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Aile/arkadaş planlarında kişi başı maliyeti ve kimin ne kadar borçlu olduğunu göstermek; "kendin mi ödemelisin, paylaşmalı mısın?" sorusunu cevaplamak.

## 🚫 Kapsam dışı
Diğer kullanıcılarla gerçek zamanlı hesap paylaşımı (üyeler yalnızca isim olarak tutulur).

## ✅ Yapılacaklar (TODO)

### Paylaşım
- [ ] Abonelik ayrıntısında "Paylaşılan abonelik" anahtarı → üye ekle (ad + pay: eşit / özel tutar / yüzde)
- [ ] Kullanıcının kendi payı panel toplamlarında **yalnızca kendi payı** olarak sayılır (ayar ile değiştirilebilir)
- [ ] Her dönem için "ödedi / ödemedi" işareti; toplam alacak özeti
- [ ] Üyeye WhatsApp ile paylaşılabilir hatırlatma metni ("Spotify Aile payın 45 ₺, ödeme 15 Aralık"); kişisel veri içermez

### Karşılaştırma
- [ ] "Bireysel vs aile planı" hesabı: katalogdaki planlarla kişi başı maliyet karşılaştırması
- [ ] Karar matrisindeki **Paylaş** önerisine bu verinin bağlanması

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Üye bilgisi yalnızca ad (e-posta/telefon tutulmaz); paylaşım metni istemcide oluşturulur. | ☐ |
| **(ii) Performans ve Hız** | Pay hesapları saf fonksiyon (`src/lib/split.ts`) + birim test. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Eşit bölüşüm varsayılan; kuruş farkı (ör. 100 ₺ / 3) sahibine eklenir ve açıkça gösterilir. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Üyeler avatar dizisi olarak; borç durumu rozetleri. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] 100 ₺ / 3 kişi → 33,34 + 33,33 + 33,33; toplam tam 100 ₺
- [ ] Uç durumlar: üye sayısı plan sınırını aşınca uyarı; paylar toplamı %100 değilse kayıt engellenir; tek üyeli paylaşım = bireysel
- [ ] Panel toplamı "yalnızca benim payım" ayarına göre değişiyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 13'ini yapıyoruz. Ekteki roadmap/faz-13.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-13): ortak abonelik bölüşümü"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Ortak abonelik ve masraf bölüşümü.
