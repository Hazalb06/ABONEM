# Değişiklik Günlüğü

Her faz bitince buraya bir kayıt eklenir. En yeni kayıt en üstte.

## Geri bağlantısı ve oturum bölümü (29.12.2026)

- Alt sayfalarda başlığın üstünde sabit adrese giden geri bağlantısı var
- Profil sayfasında Hesabı sil bölümünün üstüne Oturum bölümü eklendi

## Katalog fiyatları (29.12.2026)

- Kaynağı doğrulanan katalog fiyatları eklendi; Deezer TL'ye, TOD Süper Lig 1.990 TL'ye güncellendi
- Kira ve fatura gibi ödemelerde plan seçimi atlanır; fiyatsız planda tutar kutusu açılır
- Ücretli üyeliği olmayan mağazalar ile iCloud+ içindeki Apple TV ve Apple Arcade yeni eklemeye kapatıldı
- Durum `docs/FIYAT_DURUMU.md` dosyasında

## Vercel yayın ayarları (29.12.2026)

- Vercel yalnızca main dalını yayınlar
- Yayın sırasında veritabanı uykudaysa migration birkaç kez yeniden denenir

## Son kontrol ve güvenlik (29.12.2026)

- Hız sınırı ve yapay zekâ kotası Upstash yoksa PostgreSQL'de kalıcı tutulur
- Giriş sınırı, hesap silme, yönlendirme ve ödeme bildirimindeki açıklar kapatıldı
- Yönetici hediye Premium akışına E2E test eklendi; sonuçlar `docs/SON_KONTROL.md` dosyasında

## Öğrenci planları (28.12.2026)

- Öğrenci planları herkese "Öğrenci" etiketiyle gösterilir, öğrencide en üstte yer alır
- Öğrenci olmayan biri öğrenci planı seçerse doğrulama notu çıkar
- Karşılama ekranında atlanabilir "Öğrenci misin?" sorusu sorulur

## Yıllık tutar ve tahmin metinleri (28.12.2026)

- Ana sayfadaki yıllık kart "Yıllık tutar" oldu ve altına açıklama notu eklendi
- Analiz sayfasında gelecek 12 ay için "tahmin" ifadesi kullanıldı

## Hediye Premium ve ana sayfa karşılaştırması (28.12.2026)

- Yönetici `/yonetim/premium` sayfasından kayıtlı kullanıcıya 1 ay, 3 ay veya 1 yıl hediye Premium verebilir
- Hediye Premium geri alınabilir; ödemeli iyzico Premium'da yalnızca süre uzar, ödeme bilgisi durur
- Kim, kime, ne zaman verdiği kayıt altına alınır
- Ana sayfadaki Ücretsiz ve Premium listesi güncel kurallara çekildi; rapor indirme ücretsizdir

## [Faz 24] Canlı yayın (28.12.2026)

- Site https://abonem-hazal.vercel.app adresinde SSL ile yayına alındı
- Eski `faz-20-canli-yayin` dalındaki yayın ayarları bu faza alındı; Vercel bölgesi `fra1`
- Yayın sırasında veritabanı migration'ları kendiliğinden çalışır
- Paylaşım görseli (Open Graph) eklendi

## [Faz 23] Davet ödülü düzeltmesi (28.12.2026)

- Hesap silinip aynı e-postayla yeniden kayıt olununca davet ödülü ikinci kez verilmez
- Ödül için düz e-posta yerine geri çevrilemez özet tutulur; hesap silinse de bu özet kalır
- Davet yalnızca son 24 saatte açılmış hesaba bağlanır; eski üye davet linkiyle yeni davetli sayılmaz
- Google ile yeni kayıt olan kullanıcıda davet çalışmaya devam eder
- Davet ödülünün canlı e-posta kutusuyla denemesi canlıda denenecek

## [Faz 23] Bekçi kedi, rozetler ve davet (28.12.2026)

- Deneme bitmeden bir gün önce mevcut uyarı Bekçi kedi diliyle yazıldı; ikinci bildirim eklenmedi
- Bekçi kedi ayda bir "Bu ay hiç açtın mı?" diye sorar; hayır cevabında boşa giden para görünür
- Kira, fatura gibi zorunlu ödemeler ve dondurulmuş abonelikler için aylık soru sorulmaz
- "Bu yıl aboneliklere ne kadar verdin" kartı ve renkli yıl sonu özeti mevcut hesapla değişen tutar, taksit, ortak pay ve dövizi kapsar
- Uydurma kesin fiyatla karşılaştırma yapılmaz
- Rozetler gerçek eyleme göre bir kez verilir
- Davet ödülü, davet edilen e-postasını doğrulayınca bir kez verilir; aynı kişi ikinci kez sayılmaz, kendini davet edemez
- Ödemeli Premium'da davet ödülü bitiş tarihine bir ay ekler; provider ve ödeme bilgileri durur
- Maaş isteğe bağlı ve silinebilir; boş veya 0 iken saatlik emek gösterilmez; maaş yalnızca sahibine görünür
- Abonelik başarıyla eklenince kısa para sesi çalar; ayarlardan kapatılabilir; ses kodla üretilir

## [Faz 22] Kontrol sonrası düzeltme (28.12.2026)

- Yıllık/aylık tasarruf yalnızca aynı planın aylık ve yıllık hâlini karşılaştırır; dönem ekleri dışında ad aynı olmalıdır
- Öğrenci, aile gibi farklı planlar ve adı ilgisiz tek plan eşleşmez; emin olunamazsa tasarruf gösterilmez

## [Faz 22] Kart takibi ve hesaplar (28.12.2026)

- Kart yalnızca ad ve son kullanma ayı ile kaydedilir; kart numarası, IBAN ve CVV istenmez
- Boşluklu veya tireli kart numarası sunucuda reddedilir; mevcut ödeme etiketi durur
- Kart silinince abonelikler silinmez, yalnızca kart bağı kalkar
- Süresi dolmak üzere olan kartta bağlı ödemeler listelenir
- Harcama hedefi mevcut aylık bütçenin üstüne kurulur; yaklaşınca uyarı çıkar
- Dondurmada not ve dönüş tarihi sorulur; tarih gelince abonelik kendiliğinden başlamaz, hatırlatılır
- Yıllık/aylık tasarruf yalnızca bilinen katalog fiyatlarıyla hesaplanır
- Zam bildirimine yıllık fark eklendi
- Dövizli abonelikte lira karşılığı ve ortak ödemede kişi başı tutar gösterilir

## [Faz 21] Kontrol sonrası düzeltmeler (28.12.2026)

- Biten taksitin geçmiş ayları grafik ve raporda durur; yalnızca son taksitten sonrası sayılmaz
- Gelecek harcama tahmini kalan taksit kadar ödeme gösterir
- Ortak ve değişen tutarlı ödemede her ayın tutarı kişinin payına çevrilir
- Hatırlatma görevi tarih birden çok dönem ilerleyince ödenen taksiti o kadar artırır; taksit sayısını aşmaz, iki kez çalışınca iki kez saymaz

## [Faz 21] Her düzenli ödeme (28.12.2026)

- Kira, fatura, taksit ve diğer düzenli ödemeler için yeni kategoriler ve hazır seçenekler eklendi
- Listede zaten olan servisler ikinci kez eklenmedi; doğrulanamayan fiyatlar boş kaldı
- Listede olmayan ödeme kendi adıyla kaydedilir
- Her ay değişen tutar ayrı aylık kayıtta tutulur; geçmiş ayların tutarı değişmez
- Bu ayın tutarı girilmediyse son tutar tahmini diye gösterilir
- Taksitte 3/12 gibi ilerleme görünür; son taksitten sonra ödeme toplam, takvim, bütçe ve hatırlatmadan çıkar
- Kira ve fatura gibi zorunlu ödemeler kâr/zarar, kullanım sorusu ve iptal önerisinin dışında kalır

## [Yol haritası] 24 faza genişletme (28.12.2026)

- Yol haritası 20 fazdan 24 faza çıktı
- Eski Faz 20 (Canlı Yayın) Faz 24 oldu; eski `faz-20-canli-yayin` dalındaki commit Faz 24'te alınacak
- Yeni Faz 20 ücretsiz sürümü genişletir; Faz 21 her düzenli ödemeyi, Faz 22 kart takibini, Faz 23 bekçi kedi, rozet ve daveti kapsar
- Ana ekran widget'ı, telefon uygulaması ve ülkeye göre fiyatlar kapsam dışında kaldı

## [Faz 20] Ücretsiz sürümü genişletme (28.12.2026)

- Ücretsiz planda 5 abonelik sınırı kalktı
- Bütçe uyarıları, CSV dışa aktarma ve ortak abonelik herkese açık
- Aylık sade rapor ücretsiz; ayda bir yapay zekâ rapor yorumu ücretsiz, fazlası Premium
- Ücretsiz yorum hakkı sunucuda sayılır; eşzamanlı istek hakkı aşamaz, hata olursa hak yanmaz
- Yapay zekâ önerileri, asistan ve senaryo Premium kaldı
- Premium karşılaştırma tablosu yeni ayrıma göre güncellendi

## [Faz 19] Test ve production hazırlığı (27.12.2026)

- 160 hazır servise servise özel iptal adımı eklendi; doğrulanamayan iptal adresleri boş bırakıldı
- Meditopia iptal e-postası ve X ile Kick iptal adresleri resmî sayfaya göre düzeltildi
- Trendyol Plus iptal adresi eklendi; AliExpress, Getir ve Trendyol Go için doğrulanamayan ücretli iptal adımları kaldırıldı
- Grok iptal adresi ve Cursor iptal adımları resmi sayfaya göre düzeltildi
- Freepik iptal adresi eklendi; Togg, Kaspersky, Amazon Music ve Kindle Unlimited kayıtları resmi sayfaya göre düzeltildi
- Resmî sayfada görülen güncel fiyatlar yazıldı; 380 planın fiyatı boş kaldı
- fizy, OneDrive 100 GB ve YouTube Music yıllık fiyatları resmi sayfadan eklendi
- lifebox, Roblox Premium, Busuu ve MasterClass iptal adımları resmi sayfaya göre düzeltildi; lifebox Standart ve Premium fiyatları yazıldı
- Deezer, MUBI, MyFitnessPal, Strava aylık, pCloud aylık, Todoist, GitHub Team ve Vercel Pro fiyatları resmi sayfadan eklendi
- AliExpress VIP iptal adresi ve yıllık fiyatı resmi sayfadan eklendi; Yves Rocher için ücretli abonelik görünmediği yazıldı
- Notion Plus ve Business aylık fiyatları resmi sayfadaki aylık ödeme tutarına göre 12 ve 24 USD olarak düzeltildi
- Her serviste iptal adımı ve varsa https iptal adresi birim testle kontrol edilir; 312 test geçti
- Birim test kapsamı `calc`, `usage`, `value`, `split`, `history`, `format` için %80 üstünde; 310 test geçti
- Playwright ile kayıt, abonelik, toplam, check-in, kâr/zarar, çıkış, Premium kilidi, hesap silme, 360 px, çevrimdışı ana sayfa ve giriş güvenliği denendi
- CI geçici PostgreSQL kullanır; gerçek veritabanı adresi CI’a konmaz
- Production’da `DEMO_MODE` kapalıdır; seed test kullanıcısı oluşturmaz
- Yerel `next start` HTTP’de çalışır; HTTPS yayında güvenlik başlıkları durur
- YouTube Premium yıllık ve ChatGPT Go fiyatı resmî sayfadan güncellendi; doğrulanamayan fiyatlar boş kaldı
- Yayın için ayrı veritabanı adımları `docs/YAYIN_HAZIRLIGI.md` içinde

## [Faz 18] Kontrol sonrası düzeltmeler (27.12.2026)

- Giriş, kayıt ve şifre sıfırlama sınırı artık hesap başına; aynı Wi-Fi'ı kullanan kişiler (yurt, okul) birbirini engellemez. Ağ başına ayrıca toplu saldırı sınırı var
- Şifre sıfırlamada sınır saatlik olduğu için "1 dakika" yerine "Biraz sonra tekrar dene" yazar
- Ana sayfadaki "Ana ekrana ekle" kartı en alta alındı; sayfa artık kaymaz (yerel ölçüm: CLS 0,126 → 0)
- Telefonda ana sayfadaki "Yaklaşan ödemeler" kartı ve uzun abonelik adı ekrandan taşmaz
- Tarayıcının tanımadığı `notifications` izni başlıktan çıkarıldı
- Bellek içi sınırda süresi geçen kayıtlar temizlenir

## [Faz 18] Güvenlik ve performans sertleştirme (26.12.2026)

- Sayfalara nonce’lu CSP, HSTS ve diğer güvenlik başlıkları eklendi; tema, dil, Google girişi ve bildirim stilleri çalışmaya devam eder
- Giriş, kayıt, şifre sıfırlama, yapay zekâ, check-in ve `/api/push` hız sınırına alındı; Upstash yoksa bellek içi sınır çalışır
- Sınıra takılan kullanıcı kendi dilinde “Çok fazla deneme, 1 dakika sonra tekrar dene” görür
- Tüm Server Action ve API rotaları `docs/GUVENLIK_DENETIMI.md` tablosunda tek tek işaretlendi
- `npm audit` temiz; Prisma duruyor, `effect` ve `mysql2` güvenli sürüme çekildi
- Hata sayfaları yığın izi göstermez; KVKK ve gizlilikte zorunlu çerez bilgisi vardır
- Katalog ve kurlar saatlik önbellekte; kişisel API yanıtları saklanmaz
- Lighthouse mobil (27.12.2026, önce Faz 17 / sonra Faz 18): ana sayfa 96, giriş 100; ana sayfa CLS 0,126 kaldı (yükleme kartı); INP ölçülemedi

## [Faz 17] Kontrol sonrası düzeltmeler (26.12.2026)

- Yeni logo: kartını patileriyle tutan "Bekçi kedi". Telefon ikonu, tarayıcı sekmesi ve sayfa üstü yenilendi; küçük boylarda yalnızca yüzü görünür
- Service worker olmayan tarayıcıda "Çıkış yap" düğmesi takılmaz
- Ana sayfaya ilk girişten sonra da çevrimdışı kopya hazırdır; kayıt, sayfanın açılışını bekletmez
- Çevrimdışıyken başka sayfa açılırsa ana sayfaya yönlenir; çevrimdışı mesajı 10 dildedir
- "Uygulamayı yükle" isteği sayfa hazır olmadan gelirse kaçmaz; yeni iPad'ler de tanınır
- Bildirim adresi yalnızca bilinen servislerden (Google, Apple, Mozilla, Microsoft) kabul edilir; hesap başına en çok 10 cihaz
- Bildirim düğmesi bu hesabın kaydına bakar; başka hesaptan kalan kayıt "açık" görünmez
- Yanlış şifreyle hesap silme denemesi telefon bildirimini kapatmaz
- Bozuk VAPID anahtarı veya yanıt vermeyen cihaz e-posta hatırlatmalarını durdurmaz
- KVKK ve gizlilik metnine telefon bildirimi maddesi eklendi

## [Faz 17] PWA, mobil uyum ve erişilebilirlik (26.12.2026)

- Abonem telefona uygulama gibi eklenebilir; ikon bordo zemin üzerinde krem "A" harfidir
- Çevrimdışıyken son görülen ana sayfa açılır ve "Çevrimdışısın" şeridi görünür
- `/api`, giriş ve ödeme sayfaları önbelleğe alınmaz; çıkış ve hesap silmede panel önbelleği silinir
- Yeni sürümde eski önbellek kalkar; kullanıcı eski sayfada kalmaz
- Profilde telefon bildirimi yalnızca VAPID anahtarı varken görünür; izin düğmeye basınca istenir
- Yenileme hatırlatması e-postaya ek olarak push ile de gider; aynı hatırlatma iki kez gitmez
- Geçersiz cihaz kaydı silinir; push gitmese de e-posta kuyruğu durmaz
- Bildirim metni kullanıcının dilindedir; JSON indirmede push anahtarları yoktur
- 360 / 768 / 1280 px taşma, klavye, Dialog odağı ve azaltılmış hareket kontrol edildi
- Cümle içindeki bağlantılar altı çizili; giriş sayfası Lighthouse erişilebilirlik 100

## [Faz 16] Kontrol sonrası düzeltmeler (26.12.2026)

- CSV'de tutar kuruş yerine lira yazar (389,99); Türkçe Excel'de sütunlara ayrılır, başlık ve durumlar seçilen dildedir
- Asistan "En pahalı aboneliğim hangisi?" gibi soruları ve diğer dilleri reddetmez; yapay zekâ hata verirse hazır özet görünür
- Yapay zekâ yorumu kur veya kullanım değişince değil, ayda bir üretilir; içinde sayı olan yorum atılır
- Ay bitince o ayın son raporu saklanır; gelecek ay ve yıl açılmaz
- Son 6 ayın karşılaştırma tablosu eklendi; önerilerde abonelik adı yazar
- "Yılın aboneliği" son 30 güne değil, o yılın kullanım işaretlerine bakar
- Kullanım bilgisi olmayan abonelik en az değer veren seçilmez
- JSON dosyasına fiyat geçmişi, paylaşım, plan ve ödeme kayıtları eklendi; kullanıcının yazdığı plan adı modele gitmez
- Rapor yorumları 10 dilde; yazdırma koyu temada da beyaz

## [Faz 16] Yapay zekâ: detaylı tasarruf raporu ve dışa aktarma (26.12.2026)

- Premium kullanıcı `/rapor` sayfasında aylık tasarruf raporu, sağlık skoru yorumu ve 3 uygulanabilir öneri görür
- Aylar arası karşılaştırma yıllık ödemeleri aylık karşılığıyla sayar; tutarlar koddan gelir, yapay zekâ yalnızca yorum yazar
- Aylık rapor `AiInsight` içinde `report:` önekiyle ayda bir saklanır; Faz 15 öneri kayıtlarıyla karışmaz
- Yapay zekâ çalışmazsa rapor rakamlar ve kural tabanlı önerilerle açılır
- Kullanım bilgisi olmayan aboneliğe bırak önerisi gösterilmez
- `/rapor/senaryo` aboneliği kapatınca veya plan değişince toplamı tarayıcıda hesaplar
- `/rapor/asistan` yalnızca abonelik verisi hakkında soru kabul eder; konu dışı soruya kibar ret verir
- `/rapor/yil` yılın toplam harcamasını ve en çok kullanılan aboneliği gösterir
- CSV UTF-8 BOM ile iner; `=`, `+`, `-`, `@` ile başlayan hücreler kaçışlanır
- Profilde "Tüm verimi indir (JSON)" KVKK hakkı olarak ücretsiz kullanıcıya da açıktır; şifre, oturum ve token dosyaya girmez
- "Yalnızca kendi payımı say" ve kullanıcının para birimi rapor, simülatör ve yıl özetinde geçerlidir

## [Faz 15] Yapay zekâ: alternatif abonelik önerisi (25.12.2026)

- Google Gemini anahtarı varsa öneri doğrudan Gemini'den gelir; yoksa mevcut AI Gateway yolu çalışır
- Premium kullanıcı `/analiz/oneriler` sayfasında daha ucuz plan, öğrenci/aile/yıllık plan, muadil servis, paylaşım ve rotasyon önerisi görür
- Modele yalnızca servis, plan, tutar ve kullanım sıklığı gider; ad, e-posta, not ve özel servis adı gitmez
- Dönen her öneri katalogdaki doğrulanmış fiyatla sunucuda yeniden hesaplanır; eşleşmeyen atılır
- Öğrenci planı yalnızca öğrenciye önerilir; fiyatı doğrulanmamış plan önerilmez
- Sonuç `AiInsight` tablosunda saklanır; abonelik, fiyat, kur, kullanım veya dil değişince yenilenir
- Anahtar yoksa veya model hata verirse sayfa bozulmaz, Faz 11 kural önerileri görünür
- Hata olursa sunucu loguna yalnızca hata türü ve HTTP kodu yazılır
- Gizlilik ve KVKK sayfalarında öneri için Gemini'ye giden alanlar ve ücretsiz katman kullanımı yazar
- Günlük kota ve dakikalık hız sınırı sunucuda; ücretsiz kullanıcı uç noktayı çağırınca 403
- "Uygula" önce onay ister ve yalnızca Abonem kaydının değişeceğini yazar
- Paylaş önerisi kaydı değiştirmez; "Paylaşımı ayarla" abonelikteki ortak bölüme gider
- Ücretsiz kullanıcı bulanık önizleme ve "Premium ile aç" görür
- Hesap silme şifre veya taze Google oturumu ister; silme olmazsa veri durur
- Harcama geçmişi o tarihteki ödeme döngüsünü kullanır
- Kâr/zarar Paylaş önerisi de kaydı değiştirmez
- Doğrulanmamış e-postaya doğrulama iletisi gider; giriş yine açıktır

## [Faz 14] Premium üyelik altyapısı (24.12.2026)

- Aylık 49,99 ₺ ve yıllık 499,99 ₺ fiyat kartları; doğrulanmış `.edu.tr` e-postasına %50 indirim
- 7 günlük kartsız deneme bir kez; süre bitince plan ücretsize döner
- Paylaşım ve bütçe uyarıları arayüzde kilit rozetiyle, sunucuda `hasFeature` ile korunur
- iyzico Checkout Form kartı uygulamaya almaz; sonuç sunucuda doğrulanır, aynı ödeme ikinci kez yazılmaz
- Profilde bitiş tarihi ve dönem sonunda iptal; demo düğmesi yalnızca `DEMO_MODE=true` iken
- Ücretsiz planda en fazla 5 abonelik; iptal edilenler sayılmaz, yeniden açmak da sınıra takılır
- Sınırdaki kullanıcı mevcut kayıtlarını görür, düzenler ve siler; yenisini eklemek için Premium gerekir
- Deneme sürerken Premium satın alınabilir; kalan deneme günleri ücretli süreye eklenir
- Ücretli Premium sürerken ikinci ödeme sunucuda da kesilir
- `IYZICO_BASE_URL` yalnızca `https://sandbox-api.iyzipay.com` olabilir; başka adres ödemeyi kapatır

## [Faz 13] Ortak abonelik bölüşümü (23.12.2026)

- Abonelik ayrıntısında paylaşım anahtarı; üyeler yalnızca ad ile eklenir
- Pay eşit, özel tutar veya yüzde olabilir; eşit bölüşümde kuruş farkı sahibine eklenir
- 100 ₺ / 3 kişi → 33,34 + 33,33 + 33,33; paylar %100 değilse kayıt yapılmaz
- Özel tutar paylaşımında fiyat düşünce paylar yeni tutarı aşarsa ayrıntıda uyarı çıkar
- Her dönem için ödedi / ödemedi ayrı tutulur; toplam alacak özeti gösterilir
- WhatsApp hatırlatması istemcide oluşur; e-posta veya telefon istenmez
- Profilde "yalnızca kendi payımı say" ayarı ana sayfa, bütçe, analiz, takvim ve kâr/zararda aynı toplamı kullanır
- Katalogdaki bireysel ve aile planı kişi başı karşılaştırılır; karar matrisindeki Paylaş önerisi bu hesaba bağlıdır

## [Faz 12] Bütçe ve uyarılar (23.12.2026)

- Ana sayfada aylık özet: bu ay ne harcandığı ve geçen aya göre fark
- Profilde aylık bütçe ve isteğe bağlı öğrenci işareti; öğrenci fiyatları yalnızca öğrenciye görünür
- Bütçe çubuğu %80'de uyarı, %100'de aşım; ikon, yüzde ve metin birlikte
- Yeni abonelik eklerken bütçe aşılacaksa ön uyarı; kayıt yine yapılabilir
- Bütçe aşılınca bildirim; bütçe boş veya 0 ise uyarılar kapalı
- Fiyat değişince geçmiş kaydı, zam/indirim bildirimi ve ayrıntıda mini grafik
- `/yonetim/katalog` yalnızca ADMIN rolüne açık; katalog fiyatı güncellenince kullanıcılara kontrol bildirimi
- Yönetici fiyatı, listedeki kontrol tarihi daha yeni olmadıkça günlük fiyat göreviyle ezilmez
- Doğrulanmamış planda aynı fiyat kaydedilince plan bugünün tarihiyle doğrulanır
- Katalog yönetiminde servis ve plan adına göre arama ve sayfalama
- Kullanıcı rolü varsayılan normal kullanıcıdır; rol yalnızca sunucuda değişir

## [Faz 11] Kâr/zarar şeması ve karar matrisi (23.12.2026)

- `/kar-zarar` sayfasında her abonelik için 0–100 değer skoru; formül `src/lib/value.ts` içinde tek yerde
- Kural tabanlı karar: Sürekli tut, İhtiyaç olunca al, Paylaş, İptal et; her birinin yanında "Neden?"
- Kullanım bilgisi girilmemiş aboneliğe iptal önerilmez; ücretsiz abonelik her zaman tutulur; denemede "Deneme bitmeden karar ver"
- Kâr/zarar matrisi, önem derecesine göre kâr/zarar çubuğu ve iptal önerilerinin aylık/yıllık tasarruf özeti
- Katalogda yıllık plan varsa aylıktan yıllığa geçiş tasarrufu; aile planı kişi başı daha ucuzsa paylaş önerisi
- "Aynı şeye iki kere ödüyorsun" uyarısı (ör. YouTube Premium ve Spotify)
- Tutarlar kullanıcının para biriminde; Uygula / Yoksay ile son karar kullanıcıda

## [Faz 01-10] Para birimleri, yurt dışı kullanımı ve not (23.12.2026)

- 18 para birimi: TRY, USD, EUR, GBP, CHF, CAD, AUD, SEK, NOK, DKK, JPY, KRW, CNY, RUB, SAR, AED, QAR, AZN; kurlar TCMB'den
- Toplamlar, grafikler, takvim ve bütçe profilde seçilen para biriminde gösterilir (`toBase`); para birimi değişince bütçe de çevrilir
- Para birimi lira değilse hazır lira fiyatlarında "Türkiye fiyatı" yazar ve tutar forma kendiliğinden dolmaz
- "15.90" gibi noktayla yazılan tutar doğru okunur; önceden 1.590 sayılıyordu
- Her aboneliğe en fazla 500 karakter not; nota kart numarası yazılamaz
- `.ics` takvim dosyasında her ödeme için bir gün önce saat 09.00 hatırlatması
- Yeni veritabanı geçişi `more_currencies`; kurları elle çekmek için `scripts/kurlari-guncelle.ts`

## [Faz 01-10] 10 dil (23.12.2026)

- Türkçe, İngilizce, Almanca, Fransızca, Rusça, İtalyanca, İspanyolca, Japonca, Korece ve Portekizce; sayfa başlığındaki veya profildeki dil kutusundan değişir
- İlk girişte tarayıcının dili kullanılır; seçim çerezde ve hesapta saklanır
- Para, tarih, ay ve gün adları seçilen dilde yazılır; bildirim, e-posta ve takvim dosyası da bu dilde hazırlanır
- Çeviriler `src/messages/*.json` dosyalarında; koddaki bir metnin çevirisi eksikse test hata verir
- `UserSettings.locale` alanı için yeni veritabanı geçişi

## [Faz 01-10] Silme düzeltmesi (23.12.2026)

- Onaylanan abonelik hemen silinir; önceden sayfa 5 saniye içinde yenilenirse silinmiyordu. "Geri al" süresi kaldırıldı, onay penceresi kaldı
- Abonelikler sayfasında durum, kategori ve sıralama sunucuya gitmeden anında çalışır
- Yeni eklenen hazır servisler saatlerce değil, birkaç dakika içinde listede görünür

## [Faz 01-10] Çift kayıt engeli (23.12.2026)

- Aynı abonelik ikinci kez kaydedilemez; iptal edilen servise yeniden abone olunabilir
- Kayıtlı servisler ekleme sayfasında "Zaten kayıtlı" yazar, tıklanınca kendi sayfası açılır
- Ekleme formu her açılışta boş başlar; kayıttan sonra eski bilgiler dolu gelmez
- "Panel" menüde "Ana sayfa" adını ve ev simgesini aldı
- Para birimi kayıtta seçilenden gelir, her abonelikte sorulmaz; gerekirse "Değiştir" ile açılır
- Abonelik listesinde ve ayrıntıda "Düzenle" düğmesi
- Ekleme adımlarına (1. Servis, 2. Plan) tıklayarak geri dönülebilir

## [Faz 01-10] Güncel fiyatlar ve fiyat takibi (23.12.2026)

- Katalog fiyatları Aralık 2026'ya göre yenilendi; liste `data/fiyatlar.json` dosyasında tek yerde durur
- `/api/cron/prices` her gün listeyi okur; değişen fiyatı kataloğa yazar ve o planı kullananlara bildirim verir
- Yazım hatası gibi görünen büyük değişimler (3 kattan fazla) otomatik uygulanmaz
- Abonelik ayrıntısında güncel fiyat farklıysa "Fiyatı güncelle" düğmesi çıkar; eski tutar fiyat geçmişine yazılır
- Hazır servis sayısı 29'dan 189'a çıktı; alışveriş, güzellik, spor, yemek, internet, sosyal ve ulaşım kategorileri eklendi (`data/servisler.json`)
- Servislerin bilinen bütün planları listelenir; "Planım listede yok" ile başka plan yazılabilir
- Doğrulanamayan fiyatlar gösterilmez, kullanıcı ödediği tutarı yazar

## [Faz 01-10] Hata düzeltmeleri (23.12.2026)

- Plan veya servis değiştirilince fiyat yeni plana göre güncellenir; elle yazılan fiyat korunur
- Süresi dolan deneme günlük görevde aktife döner; otomatik yenilemesi kapalıysa biter
- 29, 30 ve 31'inde yenilenen aboneliklerin günü kısa aylardan sonra kaymaz (`.ics` dahil)
- Otomatik yenilemesi kapalı abonelik takvimde ve tahminlerde tekrar etmez, tarihi geçince biter
- Ücretsiz denemeler harcama toplamına girmez, panelde ayrı yazılır
- Kullanım başı maliyetin neye göre hesaplandığı yazılır; ilk 30 gün sıklık tahmini esas alınır
- Mobil alt menüde "Abonelikler" yazısı sığar
- Bu durumlar için yeni birim testleri

## [Faz 10] Kullanım takibi (22.12.2026)

- Abonelik kartında "Bugün kullandım" check-in'i günde bir kez sayılır ve kullanım başı maliyeti anında günceller
- Check-in yoksa "Ne sıklıkla kullanıyorsun?" tahmini ve 1–5 önem derecesi hesabı çalıştırır
- Panelde "Bu hafta hangilerini kullandın?" çoklu seçim kartı
- Son 30 gün kullanımı, kullanım başı maliyet (ucuz / makul / pahalı) ve 30+ gün kullanılmayanlar Dikkat kutusunda
- 0 kullanım "Bu ay hiç kullanılmadı" der; deneme aboneliğinde maliyet 0
- Abonelik ayrıntısında son 8 haftanın kullanım şeridi
- `usage.ts` birim testleri; check-in hız sınırlı ve gelecekteki tarihi reddeder

## [Faz 09] Yenileme takvimi ve hatırlatmalar (22.12.2026)

- `/takvim` aylık ızgara, mobilde varsayılan liste, gün ayrıntısı ve `.ics` dışa aktarma
- Günlük `/api/cron/reminders` yenileme (1/3/7 gün) ve deneme (3 gün / 1 gün) bildirimlerini `Notification` tablosuna yazar; aynı kayıt iki kez oluşmaz
- Geçmiş otomatik yenileme tarihleri ileri alınır; zil ikonu okunmamış sayısını gösterir
- Profilde 1/3/7 gün ve e-posta tercihi; imzalı bağlantı bildirimleri kapatır
- Resend e-postası `RESEND_API_KEY` bekliyor; Google Takvim içe aktarma denemesi bekliyor

## [Faz 08] Grafikler ve harcama geçmişi (22.12.2026)

- `/analiz` kategori dağılımını halka grafik ve tutar/yüzde tablosuyla gösterir; dönem seçici Bu ay / Son 3 ay / Bu yıl
- Bu ay kategori toplamı panel aylık toplamıyla aynıdır; son 12 ay trendi başlangıç, iptal ve fiyat geçmişinden hesaplanır
- Gelecek 12 ay projeksiyonunda yıllık ödemeler yenileme ayında tepe yapar
- Recharts 3 grafikleri `next/dynamic` ile yalnızca istemcide yüklenir; veri sunucuda hazırlanır
- `monthlySpendHistory` birim testleri; tek kategori, yeni kullanıcı ve 50+ abonelik uç durumları

## [Faz 07] Ana panel (dashboard) (22.12.2026)

- `/panel` aylık toplamı en üstte ve en büyük gösterir; yıllık projeksiyon, aktif sayı ve bu ay kalan ödeme kartları `tr-TR` tutarlarla durur
- Bütçe varsa ilerleme çubuğu; yaklaşan 7 günlük ödemeler tarih, servis ve tutarla listelenir
- Dikkat kutusunda 3 gün içinde biten denemeler; kullanılmayanlar Faz 10 sonrası dolar
- En pahalı 5 abonelik aylık TL karşılığına göre sıralanır
- Hiç abonelik yoksa "3 aboneliğini ekle, harcamanı gör" karşılama ekranı ve popüler servis kısayolları
- Veriler `src/server/queries/dashboard.ts` içinde `userId` ile ve `Promise.all` ile çekilir; `loading.tsx` ve `error.tsx` eklendi

## [Faz 06] Kategori ve döviz desteği (22.12.2026)

- TCMB `today.xml` içinden USD/EUR ForexSelling okunur ve `ExchangeRate` tablosuna yazılır
- `/api/cron/fx` `Authorization: Bearer CRON_SECRET` ister; anahtarsız çağrı 401 döner. `CRON_SECRET` anahtar bekliyor
- Kur her istekte çekilmez; veritabanından okunur ve 1 saat önbelleklenir. Eski kurda "Kur: GG.AA.YYYY", kur yoksa "kur bilgisi yok"
- `toMonthly`, `toTRY`, `monthlyTotal`, `yearlyTotal`, `byCategory`; yuvarlama kuruşta, gösterim 2 basamak
- Abonelik listesinde kategori filtresi; özel aboneliklere kategori seçimi
- Dövizli tutarlar `$20,00 ≈ 1.029,34 ₺` biçiminde ve USD/EUR rozetiyle gösterilir

## [Faz 05] Abonelik ekleme, düzenleme, silme ve hazır şablonlar (22.12.2026)

- 3 adımlı sihirbaz: katalog araması (200 ms debounce), kategori filtreleri, popüler servisler ve özel abonelik
- Plan kartları fiyat, kişi sayısı ve öğrenci etiketi gösterir; tutar elle değiştirilebilir
- `nextRenewalDate` date-fns ile hesaplanır; 31 Ocak + 1 ay → 28/29 Şubat; geçmiş yenileme geleceğe ilerler
- `/abonelikler` kart listesi, durum filtreleri ve sıralama; boş listede "İlk aboneliğini ekle"
- `/abonelikler/[id]` ayrıntı, düzenleme, durdur/devam, iptal, silme (onay + 5 sn geri al) ve iptal rehberi
- Fiyat değişince `PriceHistory` kaydı; tüm action'lar `requireUser()`, Zod ve `userId` filtresi kullanır

## [Faz 04] Kimlik doğrulama ve hesap (22.12.2026)

- Better Auth 1 ile e-posta/şifre girişi; Google sağlayıcısı anahtar varsa açılır
- `/giris`, `/kayit`, `/sifremi-unuttum`, `/sifre-sifirla`; şifre kuralı ve canlı güç göstergesi
- Kayıttan sonra `/karsilama`: varsayılan para birimi ve isteğe bağlı aylık bütçe `UserSettings`'e yazılır
- `src/proxy.ts` korumalı rotaları `/giris?next=...` adresine yönlendirir; sayfalar ve action'lar `requireUser()` çağırır
- `/profil`: ad, para birimi, bildirim tercihleri, tema; hesap silme onay + yazılı e-posta ile cascade
- `/kvkk` ve `/gizlilik`; kayıtta onay kutusu
- E-posta normalize edilir; aynı e-posta ikinci kez kaydolamaz; 6. hatalı giriş geçici olarak engellenir

## [Faz 03] Veritabanı şeması (22.12.2026)

- Neon PostgreSQL + Prisma ORM 7: `prisma.config.ts`, pooled `DATABASE_URL`, migration için `DIRECT_URL`
- Katalog, abonelik, kullanım, kur, paylaşım ve iskelet tablolar; para alanları kuruş (`Int`)
- `priceMinor` için Zod şeması ve veritabanı CHECK kısıtı (negatif tutar reddedilir)
- 9 kategori, 29 servis ve planları; seed `upsert` ile tekrar çalışınca kopya oluşmaz
- `src/server/db.ts` tekil PrismaClient + `adapter-pg`, `import 'server-only'`

## [Faz 02] Tasarım sistemi ve ana yerleşim (22.12.2026)

- Marka renkleri, tipografi, köşe yarıçapı ve gölge token'ları; açık/koyu tema
- shadcn/ui temel bileşenleri ve Abonem bileşenleri (`MoneyText`, `EmptyState`, `ErrorState`, `PageHeader`, `ServiceAvatar`)
- Mobil alt gezinme, masaüstü daraltılabilir kenar menü, tanıtım sayfası ve geliştirme ortamına özel `/tasarim`
- `formatMoney` / `formatDate` / `formatRelative` ve birim testleri
- Palet bordo-kahve ve pastel maviye alındı. Profilde "Renk körü dostu renkler" anahtarı; kâr, zarar ve uyarı ikon ve metinle ayrılır

## [Faz 01] Proje kurulumu ve geliştirme ortamı (21.12.2026)

- Next.js 16.5.3, React 19.3.1 ve TypeScript 5.9.3 ile proje iskeleti kuruldu
- ESLint 9, Prettier 3, `typecheck` ve GitHub Actions adımları (`lint`, `typecheck`, `build`) bağlandı
- Ana sayfa sade bir "Abonem — yakında" ekranı; `poweredByHeader` kapalı, `.env` yoksa anlaşılır durma mesajı

## [Aşama C] Yol haritası, teknolojiler ve AI kuralları (08.12.2026)

- 20 fazlık yol haritası: `roadmap/ROADMAP.md` + `roadmap/faz-01.md` … `faz-20.md` (TODO, 4 ilke kontrolü, kabul kriterleri, sohbet promptu)
- Teknolojiler ve sürümler: `docs/TEKNOLOJILER.md`
- AI kural dosyaları: `.cursor/rules/00-genel.mdc`, `01-guvenlik.mdc`, `02-performans.mdc`, `03-ux.mdc`, `04-frontend-tasarim.mdc`
- `AGENTS.md`, `.env.example`, `.gitignore`
- GitHub: CI iş akışı (`.github/workflows/ci.yml`) ve Pull Request şablonu
- C aşaması kontrol listesi: `docs/C_ASAMASI_KONTROL.md`
- Faz takip ve kanıt tablosu: `docs/IMZA_TAKIP.md`
