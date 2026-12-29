# ABONEM Kullanım Kılavuzu

**Uygulama adresi:** https://abonem-hazal.vercel.app

**Kaynak kod:** https://github.com/Hazalb06/ABONEM

**Hazırlayan:** Hazal Bozan, Yapay Zekâ Operatörlüğü

Abonem; dijital abonelikleri, faturaları, kirayı, taksitleri ve diğer düzenli ödemeleri tek yerden takip etmeyi sağlayan bir web uygulamasıdır. Aylık toplamı gösterir, az kullanılan abonelikleri fark ettirir ve daha uygun seçenekler önerir.

## İçindekiler

1. [Başlarken](#1-başlarken)
2. [Ekranı tanıma](#2-ekranı-tanıma)
3. [Abonelik ekleme](#3-abonelik-ekleme)
4. [Abonelikleri yönetme](#4-abonelikleri-yönetme)
5. [Kullanımı işaretleme](#5-kullanımı-işaretleme)
6. [Takvim](#6-takvim)
7. [Analiz ve kâr/zarar](#7-analiz-ve-kârzarar)
8. [Raporlar](#8-raporlar)
9. [Bütçe, bildirim ve kartlar](#9-bütçe-bildirim-ve-kartlar)
10. [Ücretsiz ve Premium](#10-ücretsiz-ve-premium)
11. [Profil ve ayarlar](#11-profil-ve-ayarlar)
12. [Yönetici (admin) kılavuzu](#12-yönetici-admin-kılavuzu)
13. [Sık sorulan sorular](#13-sık-sorulan-sorular)

## 1. Başlarken

Uygulama tarayıcıda çalışır, kurulum gerekmez. Bilgisayardan, tabletten ve telefondan açılabilir.

### Hesap oluşturma

1. https://abonem-hazal.vercel.app adresini aç.
2. **Hesap oluştur** düğmesine bas.
3. Adını, e-postanı ve şifreni yaz. Şifre en az 8 karakter olmalı; büyük harf, küçük harf ve rakam içermelidir.
4. KVKK metnini onayla ve **Hesap oluştur** düğmesine bas.
5. Karşılama ekranında para birimini seç. Aylık bütçe isteğe bağlıdır, "Öğrenci misin?" sorusu atlanabilir.
6. **Ana sayfaya geç** düğmesine bas.

### Giriş yapma

Hesabın varsa **Giriş yap** düğmesine bas, e-postanı ve şifreni yaz. Şifreni unuttuysan giriş ekranındaki **Şifremi unuttum** bağlantısını kullan.

### Telefona ekleme

- **iPhone:** Siteyi Safari'de aç, **Paylaş** düğmesine bas, **Ana Ekrana Ekle**'yi seç.
- **Android:** Uygulamadaki **Ana ekrana ekle** kutusunda **Uygulamayı yükle** düğmesine bas.

## 2. Ekranı tanıma

| Menü | Ne işe yarar? |
|---|---|
| **Ana sayfa** | Aylık toplam, yıllık tutar, aktif abonelik sayısı, bu ay kalan ödeme ve yaklaşan ödemeler |
| **Abonelikler** | Kayıtlı bütün abonelikler ve düzenli ödemeler |
| **Takvim** | Hangi gün hangi ödemenin olduğu |
| **Analiz** | Harcama grafikleri; öneriler, rapor ve kâr/zarar sayfalarına geçiş |
| **Profil** | Kişisel bilgiler, bütçe, bildirimler, Premium ve hesap işlemleri |

Menü bilgisayarda solda, telefonda alttadır. Üst kısımda bildirim zili, dil seçimi ve gündüz/gece teması düğmesi bulunur.

## 3. Abonelik ekleme

**Ekle** düğmesine bas (telefonda alt menüdeki artı işareti). Ekleme üç adımdır.

1. **Servis:** Listeden servisi seç veya adını yazıp ara. Listede yoksa **Listede yok → Kendi adınla ekle** seçeneğini kullan.
2. **Plan:** Kullandığın planı seç. Ödediğin tutar farklıysa kendi tutarını yaz. Planın listede yoksa **Planım listede yok** seçeneğini kullan. Kira ve fatura gibi ödemelerde bu adım atlanır.
3. **Ayrıntı:** Başlangıç tarihini, ödeme döngüsünü ve istersen ödeme kartını seç, sonra **Kaydet** düğmesine bas.

Ayrıntı adımındaki ek seçenekler:

| Seçenek | Ne zaman kullanılır? |
|---|---|
| **Ücretsiz deneme** | Deneme süresindeki servisler için. Bitiş tarihi yazılır, tutar toplama eklenmez. |
| **Her ay değişen tutar** | Elektrik, su gibi tutarı değişen faturalar için |
| **Zorunlu ödeme** | Kira ve fatura gibi iptal edilemeyecek ödemeler için. Bunlara iptal önerisi yapılmaz. |
| **Taksitli ödeme** | Taksit sayısı ve kaçıncı taksitte olunduğu yazılır, ilerleme 3/12 gibi gösterilir. |

> Abonem gerçek aboneliği başlatmaz ya da iptal etmez, yalnızca takibini yapar.

## 4. Abonelikleri yönetme

**Abonelikler** sayfasında kayıtlar durum ve kategoriye göre filtrelenir, sıralanır. Bir aboneliğe basınca ayrıntı sayfası açılır.

| Düğme | Ne yapar? |
|---|---|
| **Düzenle** | Tutar, tarih ve diğer bilgileri değiştirir. |
| **Durdur** | Aboneliği dondurur. Not ve dönüş tarihi yazılabilir. |
| **Devam ettir** | Durdurulan aboneliği yeniden başlatır. |
| **İptal edildi olarak işaretle** | Kayıt durur ama toplama eklenmez. |
| **Sil** | Kaydı bütün geçmişiyle siler, geri alınamaz. |

Ayrıntı sayfasında fiyat geçmişi ve **İptal rehberi** de bulunur. Rehber, gerçek aboneliğin servisin kendi sitesinden nasıl iptal edileceğini anlatır.

### Ortak abonelik

1. Abonelik sayfasında **Bu aboneliği başkalarıyla paylaşıyorum** seçeneğini aç.
2. Üyeleri ekle ve pay biçimini seç: eşit, özel tutar veya yüzde.
3. **Paylaşımı kaydet** düğmesine bas.

Üyelerin ödeyip ödemediği işaretlenebilir ve **WhatsApp ile hatırlat** düğmesiyle mesaj hazırlanabilir.

## 5. Kullanımı işaretleme

Kullanım kaydı, bir aboneliğin parasını hak edip etmediğini hesaplamak için kullanılır.

- **Bugün kullandım ✓:** Aboneliğin sayfasında o günü işaretler.
- **Bu hafta hangilerini kullandın?:** Ana sayfada bütün abonelikleri tek seferde işaretler. Seçimden sonra **Bu haftayı kaydet** düğmesine basılır.
- **Ne sıklıkla kullanıyorsun?:** Her gün işaretlemek istemeyenler için tahmini sıklık seçimidir.
- **Bekçi kedi:** Ayda bir "Bu ay hiç açtın mı?" diye sorar. "Hayır" cevabında boşa giden para gösterilir.

## 6. Takvim

**Takvim** sayfasında ödeme günleri aylık görünür. Bir güne basınca o günün ödemeleri ve toplamı açılır. **Liste** görünümü yaklaşan ödemeleri sırayla gösterir. **Takvime aktar** düğmesi, ödemeleri telefon veya bilgisayar takvimine eklemek için dosya indirir.

## 7. Analiz ve kâr/zarar

**Analiz** sayfasında **Bu ay**, **Son 3 ay** veya **Bu yıl** seçilir. Sayfada şunlar bulunur:

- Harcamanın kategorilere dağılımı
- Son 12 ayın harcaması
- Gelecek 12 ayın tahmini

**Kâr/zarar** sayfası Analiz'den açılır. Her abonelik kullanım, maliyet, önem ve son kullanım zamanına göre puan alır. Sonuç dört öneriden biridir:

| Öneri | Anlamı |
|---|---|
| **Sürekli tut** | Parasını hak ediyor. |
| **İhtiyaç olunca al** | Sürekli açık kalması gerekmeyebilir. |
| **Paylaş** | Aile planı veya ortak kullanım daha uygun olabilir. |
| **İptal et** | Az kullanılıyor, bırakmak düşünülebilir. |

Son karar her zaman kullanıcınındır.

## 8. Raporlar

Rapor sayfalarına **Analiz** sayfasından geçilir.

- **Aylık rapor:** Ayın özeti, geçen ayla karşılaştırma ve öneriler. Yazdırılabilir, PDF olarak kaydedilebilir veya CSV (Excel'de açılan tablo) olarak indirilebilir.
- **Yıl sonu özeti:** Yıl boyunca harcanan toplam ve en çok kullanılan abonelik.
- **Ne olurdu?** (Premium): Bir abonelik kapatılsa veya planı değişse toplamın ne olacağını gösterir.
- **Abonem'e sor** (Premium): Abonelikler ve harcamalar hakkında soru sorulan asistandır. Örnek: "Müzik için ne kadar ödüyorum?"

Yapay zekâ önerileri yanılabilir, fiyatlar servisin kendi sitesinden kontrol edilmelidir.

## 9. Bütçe, bildirim ve kartlar

**Bütçe:** Profil sayfasında **Aylık bütçe** alanına tutar yazılıp kaydedilir. Harcama bütçenin yüzde 80'ine yaklaşınca ve bütçe aşılınca uyarı çıkar.

**Bildirimler:** Profil sayfasında yenileme hatırlatmaları, fiyat değişikliği bildirimleri ve e-posta bildirimleri açılıp kapatılır. Hatırlatma 1, 3 veya 7 gün önceye ayarlanabilir. Uygulama içi bildirimler üstteki zilde görünür.

**Kartlar:** **Kartlar** sayfasında karta bir ad ve son kullanma ayı yazılır, sonra abonelikler o karta bağlanır. Kartın süresi dolmak üzereyken bağlı ödemeler listelenir. Kart numarası, IBAN ve CVV **istenmez**.

## 10. Ücretsiz ve Premium

| Özellik | Ücretsiz | Premium |
|---|---|---|
| Abonelik sayısı | Sınırsız | Sınırsız |
| Paylaşılan abonelik | Var | Var |
| Bütçe uyarıları | Var | Var |
| Dışa aktarma | Var | Var |
| Aylık sade rapor | Var | Var |
| Yapay zekâ rapor yorumu | Ayda bir | Sınırsız |
| Yapay zekâ önerileri | Yok | Var |
| Asistan | Yok | Var |
| Ne olurdu? | Yok | Var |

Premium'u denemek için **Profil → Premium sayfası** yolundan **Denemeyi başlat** düğmesine basılır. Deneme 7 gündür, kart istemez ve bir kez kullanılır.

> Bu bir öğrenci projesidir. Ödeme altyapısı iyzico test ortamı için hazırlanmıştır, gerçek para alınmaz.

## 11. Profil ve ayarlar

- **Dil:** Türkçe, İngilizce, Almanca, Fransızca, İspanyolca, İtalyanca, Portekizce, Rusça, Japonca ve Korece
- **Tema:** Gündüz ve gece görünümü
- **Renk körü dostu renkler:** Kâr, zarar ve uyarı renklerini kolay ayırt edilen renklere çevirir.
- **Maaş (isteğe bağlı):** Bir aboneliğin kaç saatlik emeğe denk geldiğini gösterir. Yalnızca hesap sahibi görür.
- **Para sesi:** Abonelik eklenince çalan sesi açar veya kapatır.
- **Arkadaşını davet et:** Davet edilen kişi e-postasını doğrulayınca bir ay Premium kazandırır.
- **Verilerimi indir:** Hesaptaki bütün verileri dosya olarak indirir.
- **Hesabı sil:** Hesabı ve bütün verileri kalıcı olarak siler.

## 12. Yönetici (admin) kılavuzu

Uygulamada iki rol vardır: **kullanıcı** ve **yönetici**. Yönetici, kullanıcı özelliklerinin yanında iki sayfaya daha erişir. Bağlantılar **Profil → Yönetim** bölümündedir ve yalnızca yöneticiye görünür. Yetkisi olmayan biri bu adresleri açmaya çalışırsa "Sayfa bulunamadı" ekranını görür.

### Katalog yönetimi

1. **Profil → Katalog yönetimi** sayfasını aç.
2. Servis veya plan adını yazıp **Ara** düğmesine bas.
3. **Yeni fiyat** alanına tutarı yaz ve **Güncelle** düğmesine bas.

Fiyat değişince o planı kullananlara fiyatı kontrol etmeleri için bildirim gider.

### Premium yönetimi

1. **Profil → Premium yönetimi** sayfasını aç.
2. Kullanıcının kayıtlı e-postasını yazıp **Kullanıcıyı bul** düğmesine bas.
3. Süreyi seç (1 ay, 3 ay veya 1 yıl) ve **Premium ver** düğmesine bas.

Verilen hediye **Geri al** düğmesiyle kaldırılabilir. Kimin kime ne zaman Premium verdiği **Hediye kayıtları** bölümünde görünür.

## 13. Sık sorulan sorular

**Abonem'de iptal edince gerçek aboneliğim de iptal olur mu?**
Hayır. Yalnızca Abonem'deki kayıt değişir. Gerçek iptal, servisin kendi sitesinden yapılır.

**Kart bilgilerim isteniyor mu?**
Hayır. Kart takibi için yalnızca kart adı ve son kullanma ayı yazılır.

**Dövizle ödediğim abonelikler nasıl hesaplanıyor?**
Tutar güncel kurla varsayılan para birimine çevrilir ve toplama eklenir. Kur bilgisi yoksa uygulama bunu belirtir.

**Aynı aboneliği ikinci kez ekleyebilir miyim?**
Hayır. Kayıtlı bir servis seçilince uygulama onun sayfasını açar.

**İnternetim yokken açılır mı?**
Daha önce giriş yapılmış cihazda ana sayfada son görülen bilgiler gösterilir.

**Verilerim nasıl korunuyor?**
Her kullanıcı yalnızca kendi kayıtlarını görür. Ayrıntılar uygulamadaki Gizlilik ve KVKK sayfalarındadır.
