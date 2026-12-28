# Son Kontrol

Tarih: 29.12.2026

Denemeler yerel üretim derlemesi (`next start`), ayrı E2E veritabanı ve Microsoft Edge ile yapıldı. Bu ortamda yapay zekâ, e-posta, Google girişi, iyzico ve Upstash anahtarları kapalıydı.

## Senaryo

### Kullanıcı

| Adım | Sonuç |
|---|---|
| Tanıtım, giriş, kayıt, şifremi unuttum, KVKK ve gizlilik sayfaları açıldı | Geçti |
| Kayıt ve karşılama ekranı | Geçti |
| Boş ana sayfa uyarısı | Geçti |
| Katalogdan Netflix ekleme ve kendi adıyla abonelik ekleme | Geçti |
| Ana sayfada aylık toplamın iki aboneliği toplaması | Geçti |
| Abonelik sayfası ve "Bugün kullandım" | Geçti |
| Tutarı düzenleme ve katalog fiyatına geri dönme | Geçti |
| Paylaşılan abonelik kaydetme | Geçti |
| Aboneliği durdurma ve devam ettirme | Geçti |
| Kart ekleme | Geçti |
| Analiz, kâr/zarar, takvim, tasarruf raporu, yıl sonu özeti, öneriler, Premium, profil ve kartlar sayfaları | Geçti |
| Profilde aylık bütçe kaydetme | Geçti |
| CSV, JSON ve takvim (ICS) indirme | Geçti |
| 7 günlük Premium denemesini başlatma | Geçti |
| Asistana soru sorma (yapay zekâ kapalıyken kural tabanlı yanıt) | Geçti |
| Premium ile öneriler ve "Ne olurdu?" sayfaları | Geçti |
| Başka kullanıcının aboneliğinin açılmaması | Geçti |
| Aboneliği iptal edildi olarak işaretleme ve silme | Geçti |
| Çıkış ve yeniden giriş | Geçti |
| Hesabı silme | Geçti |
| Çevrimdışı ana sayfa | Geçti |
| Öğrenci planı akışı ve karşılamadaki "Öğrenci misin?" sorusu | Geçti |

### Yönetici

| Adım | Sonuç |
|---|---|
| Yönetici olmayan kullanıcının Premium yönetimini görememesi | Geçti |
| Profilden katalog yönetimine geçme, arama ve fiyat güncelleme | Geçti |
| Kullanıcıyı e-postayla bulma, hediye Premium verme ve kaydın görünmesi | Geçti |
| Hediye alan kullanıcının Premium özelliklerine erişmesi | Geçti |
| Hediye Premium'u geri alma ve erişimin kapanması | Geçti |

Hediye verme ve geri alma akışı `e2e/yonetici-premium.spec.ts` ile otomatik sınanır. Toplam 10 E2E testinin hepsi geçti.

### Denenmeyenler

- Google ile giriş: denenmedi
- Gerçek e-posta gönderimi, e-posta doğrulama ve şifre sıfırlama: denenmedi
- iyzico ile ödeme: denenmedi
- Gerçek yapay zekâ yanıtı: denenmedi
- Telefon bildirimi: denenmedi
- Davet ödülü: denenmedi
- Zamanlanmış işler (kur, hatırlatma, fiyat): denenmedi
- Türkçe dışındaki dillerde gezinme: denenmedi

## Arayüz

20 sayfa 360 px ve 1280 px genişlikte, açık ve koyu temada açıldı (80 görünüm). Hiçbirinde yatay taşma olmadı, tema her görünümde doğru uygulandı ve tarayıcı konsolunda hata çıkmadı.

Bakılan sayfalar: tanıtım, giriş, kayıt, ana sayfa, abonelikler, abonelik ekleme, abonelik ayrıntısı, analiz, öneriler, kâr/zarar, takvim, tasarruf raporu, yıl sonu özeti, asistan, Ne olurdu?, Premium, profil, kartlar, katalog yönetimi ve Premium yönetimi.

Ekran görüntüsüyle gözle bakılanlar: tanıtım, ana sayfa, abonelik ayrıntısı, analiz, profil ve Premium yönetimi. Mobilde alt gezinme, masaüstünde kenar menü göründü. Tema düğmesi çalıştı.

Notlar:

- Giriş ve kayıt kartlarının başlığı sayfa başlığı (`h1`) olarak işaretli değil.
- E2E veritabanında kur kaydı olmadığı için "Kur bilgisi yok" uyarısı göründü.
- 768 px genişlik bu kontrolde denenmedi.
- Ekran okuyucuyla kullanım denenmedi.

## Güvenlik

Tüm Server Action'lar, API rotaları ve sayfalar yetki, girdi doğrulama, oturum, gizli anahtar ve bağımlılık açısından incelendi.

- Uygulama sayfaları ve Server Action'lar oturumu sunucuda doğruluyor; yönetim sayfaları ve işlemleri `requireAdmin()` kullanıyor.
- Kullanıcı kayıtları `userId` ile süzülüyor.
- Premium özellikleri sunucuda `hasFeature()` ile denetleniyor.
- Zamanlanmış işler gizli anahtar istiyor.
- Repoda gizli anahtar bulunmadı. `NEXT_PUBLIC_` öneki yalnızca uygulama adresi ve açık bildirim anahtarında var.
- `npm audit` sonucu 0 açık.

### Kritik

Bulunmadı.

### Orta (giderildi)

1. **Hız sınırı ve yapay zekâ kotası bellekteydi.** Upstash varsa o kullanılıyor; yoksa veya yanıt vermezse PostgreSQL'deki `RateLimitCounter` tablosu kullanılıyor. Sayaç tek SQL ifadesiyle atomik artıyor. IP ve e-posta anahtarlı özet (HMAC-SHA256) olarak saklanıyor. Süresi dolan kayıtlar düzenli olarak ve günlük hatırlatma işinde siliniyor. Better Auth'un giriş, kayıt ve şifre uçlarındaki sınırı da aynı kalıcı sayaca bağlandı. 12 eşzamanlı istekte sınır 5 iken yalnızca 5'inin geçtiği gerçek veritabanında görüldü.
2. **Hesap başına giriş sınırı atlatılabiliyordu.** Form biçimli gövde veya sondaki eğik çizgi sınırı devre dışı bırakabiliyordu. Yol normalleştirildi ve bu uçlarda yalnızca JSON kabul edildi.
3. **Hesap silme doğrudan API ile yapılabiliyordu.** `/api/auth/delete-user`, `/verify-password` ve `/update-user` dışarıya kapatıldı. Bu işlemler yalnızca doğrulama yapan sunucu işlemlerinden çalışıyor.
4. **Hesap silmedeki şifre denemesi sınırsızdı.** Kullanıcı başına dakikada 5 deneme sınırı eklendi.
5. **Giriş sonrası yönlendirme dış siteye çıkabiliyordu.** Ters eğik çizgi ve kontrol karakteri içeren adresler reddediliyor.
6. **Aynı ödeme bildirimi eşzamanlı gelirse iki kez işlenebilirdi.** Ödeme kaydı koşullu güncellemeyle yalnızca bir kez sahipleniliyor.
7. **Ödeme başlatma sınırsızdı.** Kullanıcı başına dakikada 5 deneme sınırı eklendi.

### Düşük

- Kayıtta ad uzunluğu sunucuda sınırsızdı; 80 karakterle sınırlandı.
- E-posta doğrulanmadan giriş yapılabiliyor. Öğrenci indirimi ve davet ödülü doğrulama istiyor.
- Bildirim kapatma bağlantısının süresi dolmuyor ve sayfa açılır açılmaz çalışıyor.
- Abonelik tarihlerinde yıl aralığı sınırı yok; hesap döngüleri adım sayısıyla sınırlı.
- Abonelik ve kart oluşturmada kullanıcı başına adet sınırı yok.
- Maaş kaydı Zod yerine elle doğrulanıyor.
- JSON gövde sınırı çoğu uçta yalnızca `Content-Length` başlığına bakıyor.
- Better Auth'un oturum okuma gibi sık isteklerindeki genel sınırı bellekte kalıyor.
- IP adresi `x-forwarded-for` başlığından okunuyor; Vercel dışında güvenilir bir vekil gerekir.

### Denenmeyenler

- Gerçek Upstash bağlantısı: denenmedi
- Dışarıdan sızma testi: denenmedi
