# Faz 22: Kart Takibi ve Hesaplar

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 21](faz-21.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-22-kart-takibi` | [Faz 23](faz-23.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Kart numarası istemeden karta verilen ad ve son kullanma ayıyla hangi ödemenin hangi karttan çekildiğini göstermek; harcama hedefi, dondurma, tasarruf ve kişi başı tutar hesaplarını eklemek.

## 🚫 Kapsam dışı
Ana ekran widget'ı, telefon uygulaması, ülkeye göre fiyatlar. Kart numarası, IBAN, CVV. Bekçi kedi / rozet / davet (Faz 23), canlı yayın (Faz 24).

## 📌 Yeni faz kuralları
- Önce mevcut koda bak; var olanı baştan yazma, genişlet.
- Yalnızca ekleme yapan migration kullan. `migrate reset` ve `db push` yasak.
- Kullanıcı yalnızca kendi verisine erişsin. Para kuruş cinsinden tamsayı.
- Yeni metinler 9 çeviri dosyasına da eklensin. 360 px mobil, gündüz ve gece teması kontrol edilsin.
- Yeni hesaplara test yazılsın; lint, typecheck, test ve build geçsin.

## ✅ Yapılacaklar (TODO)

- [ ] `docs/YAPILACAKLAR.md` içindeki "Faz 22" maddelerini de yap ve orada işaretle

### Kart takibi
- [ ] Kart takibi: yalnızca karta verilen ad ve son kullanma ayı
- [ ] Kart numarasına benzeyen giriş reddedilsin
- [ ] Kartın süresi dolarken bağlı abonelikler gösterilsin

### Hesaplar ve uyarılar
- [ ] Harcama hedefi uyarısı
- [ ] Dondurma notu ve dönüş tarihi
- [ ] Yıllık/aylık tasarruf hesabı
- [ ] Zam uyarısında yıllık fark
- [ ] Dövizli abonelikte lira karşılığı
- [ ] Ortak abonelikte kişi başı tutar

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Kart numarası, IBAN ve CVV istenmez ve saklanmaz; kart adına benzeyen numara reddedilir; sorgular `userId` ile filtrelenir. | ☐ |
| **(ii) Performans ve Hız** | Kart–abonelik bağları tek sorguda gelir; tasarruf ve kişi başı hesaplar saf fonksiyonlarda, kuruş tamsayısıyla yapılır. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Kart süresi dolmadan bağlı ödemeler görünür; harcama hedefine yaklaşınca sade uyarı çıkar; dondurmada dönüş tarihi sorulur. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Kart kartları ve uyarılar mevcut token ve bileşenlerle; 360 px, açık ve koyu tema kontrol edilir. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Kart yalnızca ad ve son kullanma ayı ile kaydedilir
- [ ] Kart numarasına benzeyen giriş reddedilir
- [ ] Süresi dolmak üzere olan kartta bağlı abonelikler listelenir
- [ ] Harcama hedefi, dondurma notu/dönüş tarihi, yıllık-aylık tasarruf, zamdaki yıllık fark, döviz karşılığı ve kişi başı tutar görünür
- [ ] Uç durumlar: başka kullanıcının kartı 404; geçmiş son kullanma ayı uyarı verir; 0 ₺ tasarruf hesabı bozulmaz; 360 px'te kart listesi taşmaz

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 22'sini yapıyoruz. Ekteki roadmap/faz-22.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-22): kart takibi ve hesaplar"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Kart adı ve son kullanma takibi, harcama hedefi, dondurma, tasarruf ve kişi başı hesaplar.
