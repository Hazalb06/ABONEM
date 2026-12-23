# Faz 04: Kimlik Doğrulama ve Hesap

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 03](faz-03.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-04-kimlik-dogrulama` | [Faz 05](faz-05.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Better Auth 1.x ile e-posta/şifre ve Google ile giriş; korumalı sayfalar, şifre sıfırlama ve KVKK kapsamında hesap silme.

## 🚫 Kapsam dışı
İki faktörlü doğrulama (ileride eklenebilir).

## ✅ Yapılacaklar (TODO)

### Kurulum
- [x] `npm i -E better-auth`; `src/server/auth.ts` (Prisma adaptörü), `src/lib/auth-client.ts`
- [x] `npx @better-auth/cli generate` ile User/Session/Account/Verification modellerini şemaya ekle → `prisma migrate dev --name auth`
- [x] `.env`: `BETTER_AUTH_SECRET` (en az 32 karakter rastgele), `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID/SECRET`

### Sayfalar
- [x] `/giris`, `/kayit`, `/sifremi-unuttum`, `/sifre-sifirla` sayfaları (React Hook Form + Zod)
- [ ] Şifre sıfırlama e-postası — anahtar bekliyor
- [x] Şifre kuralları: en az 8 karakter, büyük/küçük harf + rakam; canlı güç göstergesi
- [ ] Google ile giriş düğmesi — anahtar bekliyor
- [x] Kayıttan sonra kısa karşılama: varsayılan para birimi ve aylık bütçe (isteğe bağlı) sor → `UserSettings`

### Koruma
- [x] `src/proxy.ts` (Next 16'da middleware'in yeni adı): `/panel`, `/abonelikler`, `/analiz`, `/profil` rotaları oturum ister, yoksa `/giris?next=...`
- [x] Sunucu tarafında `requireUser()` yardımcı fonksiyonu: her Server Action ve sayfa bunu çağırır (yalnızca proxy'ye güvenilmez)

### Profil ve KVKK
- [x] `/profil`: ad, e-posta, para birimi, bildirim tercihleri, tema
- [x] Hesap silme: onay penceresi + e-posta yazdırarak doğrulama → kullanıcıya ait tüm veriler silinir (`onDelete: Cascade`)
- [x] `/kvkk` aydınlatma metni ve `/gizlilik` sayfaları; kayıt formunda onay kutusu

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Şifreler Better Auth ile hash'lenir; çerezler httpOnly + secure + sameSite=lax; giriş/kayıt için hız sınırı (5 deneme/dk, Faz 18'de Upstash'e taşınır); hata mesajı "e-posta veya şifre hatalı" (hangisinin yanlış olduğu söylenmez). | ☑ |
| **(ii) Performans ve Hız** | Oturum kontrolü sunucuda, ek istemci isteği yok. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Hata mesajları alanın altında, Türkçe; giriş sonrası kullanıcı gitmek istediği sayfaya (`next`) yönlendirilir; şifre göster/gizle düğmesi. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Giriş/kayıt ekranları marka renkleriyle, ortalanmış kart; mobilde tam ekran. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Kayıt → çıkış → giriş akışı çalışıyor; Google ile giriş — anahtar bekliyor
- [x] Oturumsuz `/panel` isteği `/giris`'e yönlendiriyor
- [x] Başka kullanıcının verisine URL ile erişim denemesi 404 veriyor
- [x] Uç durumlar: aynı e-postayla ikinci kayıt reddediliyor; boşluklu/büyük harfli e-posta normalize ediliyor; 6 hatalı girişte geçici engel
- [x] Hesap silinince ilgili tüm abonelik kayıtları da siliniyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 04'ini yapıyoruz. Ekteki roadmap/faz-04.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-04): kimlik doğrulama ve hesap"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Çalışan giriş sistemi, korumalı rotalar, profil, KVKK.
