# Yapılacaklar Listesi

Hazal'ın istekleri ve fikirleri (23.12.2026). Her madde, yanında yazan fazda yapılır. Biten madde işaretlenir.

## Bitenler

- [x] Fiyatlar Aralık 2026'ya göre yenilendi, doğrulanamayan fiyat gösterilmiyor
- [x] Günlük fiyat kontrolü ve "fiyat değişti" bildirimi (site yayına çıkınca kendiliğinden çalışır)
- [x] Aynı abonelik iki kere kaydedilemiyor
- [x] "+" düğmesi ve kayıt sonrası ekleme formu baştan, boş açılıyor
- [x] "Panel" yerine "Ana sayfa" ve ev simgesi
- [x] Alttaki İngilizce "N" kutusu kaldırıldı
- [x] 189 hazır servis, servislerin bilinen planları ve 7 yeni kategori
- [x] Para birimi kayıtta seçilenden geliyor, her abonelikte sorulmuyor
- [x] Abonelikte "Düzenle" düğmesi
- [x] Silme düğmesi onaydan sonra hemen siliyor; kategori ve durum düğmeleri anında çalışıyor
- [x] 10 dil: Türkçe, İngilizce, Almanca, Fransızca, Rusça, İtalyanca, İspanyolca, Japonca, Korece, Portekizce
- [x] 18 para birimi (İsviçre frangı, sterlin ve diğerleri); kurlar TCMB'den
- [x] Yurt dışındaki kullanıcı toplamları ve bütçeyi kendi para biriminde görüyor; hazır lira fiyatlarında "Türkiye fiyatı" yazıyor
- [x] Her aboneliğe not yazma alanı

## Faz 11'den önce

- [x] `VERITABANINI_GUNCELLE.bat` dosyasını bir kez çalıştırma (yeni para birimleri ve kurlar için)
- [x] Resend e-posta anahtarı (şifre sıfırlama e-postası geldi)
- [x] Google gizli anahtarını yenileme (eskisi kapatıldı)
- [x] `.ics` takvim dosyasını Google Takvim'de deneme; bir gün önce hatırlatma eklendi
- [x] GitHub'da Dependabot ve Secret scanning'i açma

## Faz 11: Kâr/zarar

- [x] "Aynı şeye iki kere ödüyorsun" uyarısı (ör. YouTube Premium ve Spotify birlikteyse)

## Faz 12: Bütçe ve uyarılar

- [x] Ücretsiz aylık özet: "Bu ay şu kadar harcadın, geçen aydan şu kadar fazla"
- [x] Öğrenci fiyatı olan servisleri öğrenciye gösterme (ör. Spotify Öğrenci)

## Faz 14: Premium

- [x] Ücretsiz sürümde en fazla 5 abonelik; fazlası Premium. İptal edilenler sayılmaz
- [x] `.edu.tr` e-postasıyla doğrulanan öğrenciye indirimli Premium

## Faz 15: Yapay zekâ önerisi

- [x] "Şu aboneliği bırakırsan ayda şu kadar kazanırsın" önerisi

## Faz 16: Rapor

- [x] Premium: aylar arası karşılaştırma; yıllık ödemeler aylık karşılığıyla
- [x] "Yılın aboneliği" yıl sonu özeti (toplam harcama, en çok kullanılan)

## Faz 17: PWA ve telefon bildirimi

- [x] VAPID anahtarlarını `.env` dosyasına ekleme (telefon bildirimi düğmesi o zaman görünür)
- [ ] Telefonda ana ekrana ekleme, uçak modu ve bildirim denemesi

## Faz 19: Yayın hazırlığı

- [x] Her hazır servis için ayrı iptal adımları ve doğrudan iptal sayfası (24 serviste doğrulanmış iptal adresi yok)
- [ ] Fiyatı doğrulanamayan planların fiyatlarını tamamlama (380 planın fiyatı hâlâ boş)

## Faz 20: Ücretsiz sürümü genişletme

Hazal'ın kararı (27.12.2026): Önce insanlar uygulamayı kullansın, Premium'a sonra ağırlık verilir.

- [x] 5 abonelik sınırını tamamen kaldırma (Faz 14'teki sınırın yerine geçer)
- [x] Bütçe uyarıları herkese açık (şu an Premium)
- [x] Excel'e aktarma herkese açık (şu an Premium)
- [x] Ortak abonelik herkese açık (şu an Premium)
- [x] Aylık sade rapor: yalnızca rakamlar
- [x] Ayda bir tane yapay zekâ rapor yorumu; fazlası Premium
- [x] Yapay zekâ önerileri Premium kalır
- [x] Asistan ve senaryo Premium kalır
- [x] Premium sayfası ve karşılaştırma tablosu yeni duruma göre düzelir
- [x] Ödeme gününden önce hatırlatma (şu an ücretsiz, öyle kalacak)

## Faz 21: Her düzenli ödeme

- [x] Her düzenli ödeme: yalnızca uygulama abonelikleri değil, hayattaki bütün düzenli ödemeler eklenebilsin. Her ay değişen tutar ve taksit sayısı da girilebilsin. Uydurma fiyat yazılmaz. Hazır seçenekler (bir kısmı, ör. MACFit, Turkcell ve Superonline, listede zaten var):
  - Ev: kira, aidat, elektrik, su, doğal gaz, internet, ev telefonu, damacana su, temizlik, güvenlik/alarm
  - Telefon ve TV: cep telefonu faturası, ek paket, uydu/kablo TV, telefon taksiti
  - Ulaşım: aylık akbil/öğrenci kartı, HGS/OGS yüklemesi, otopark, servis, araç kiralama, scooter üyeliği
  - Araç: trafik sigortası, kasko, MTV, muayene, bakım
  - Sağlık ve spor: spor salonu, yüzme, pilates/yoga, özel sağlık sigortası, lens, düzenli ilaç, diyetisyen
  - Eğitim: yurt ücreti, okul taksiti, kurs, özel ders, kreş, sınav hazırlık, yemekhane
  - Sigorta ve finans: DASK, konut ve hayat sigortası, bireysel emeklilik, kredi taksiti, kart yıllık ücreti
  - Kişisel bakım: kuaför/berber, cilt bakımı, manikür, lazer epilasyon paketi
  - Evcil hayvan: mama, kum, veteriner, aşı, evcil hayvan sigortası
  - Kutu ve teslimat: kahve, kitap, çiçek ve atıştırmalık kutuları, market üyeliği
  - Üyelik ve bağış: dernek, kulüp, taraftar kartı, meslek odası, düzenli bağış
  - İş ve site: alan adı, sunucu, ortak çalışma alanı, muhasebeci
  - Listede yoksa: kendi adıyla ekleme
- [x] Son taksitten sonra ödeme beklenmesin; toplam, takvim, bütçe ve hatırlatmalar buna uysun

## Faz 22: Kart takibi ve hesaplar

- [x] Kart takibi: hangi abonelik hangi karttan çekiliyor. Kart değişince veya süresi dolunca bağlı abonelikler gösterilir. Kart numarası istenmez; yalnızca karta verilen ad ve son kullanma ayı. Kart numarasına benzeyen giriş reddedilir
- [x] Harcama hedefi: "Ayda 500 lirayı geçmesin"; yaklaşınca uyarı (aylık bütçe alanı zaten var, onun üstüne kurulur)
- [x] Aboneliği dondurma notu: "Yazın Netflix'e ara veriyorum" (duraklatma durumu zaten var; not ve geri dönüş tarihi eklenir)
- [x] Yıllık mı, aylık mı hesabı: "Yıllık alsan şu kadar tasarruf edersin"
- [x] Zam uyarısına yıllık farkı ekleme: "Spotify zamlandı, yılda şu kadar fazla ödeyeceksin" ("fiyat değişti" bildirimi zaten var)
- [x] Para birimi çevirici: dolar veya euro ile ödenenin lira karşılığı (toplamlarda çevirme zaten var; abonelikte de açıkça gösterilir)
- [x] Ortak abonelikte kişi başı düşen tutar

## Faz 23: Bekçi kedi, rozetler ve davet

- [x] Ücretsiz deneme bitmeden bir gün önce uyarı (şu an ücretsiz; Bekçi kedi "Yarın para çekecekler" diye söylesin)
- [x] Bekçi kedi ayda bir sorar: "Bu ay Netflix'i hiç açtın mı?" Cevap hayırsa "boşa giden para" gösterilir
- [x] "Bu yıl aboneliklere ne kadar verdin": büyük sayı. Uydurma kesin fiyatla karşılaştırma yapılmaz
- [x] Rozetler (ör. bir aboneliği iptal edince "Para Avcısı")
- [x] Yıl sonu özeti: aralıkta renkli kartlarla ("Yılın aboneliği" sayfası buna dönüşür)
- [x] Arkadaşını davet edene bir ay Premium hediye; davet edilen e-postasını doğrulayınca. Aynı kişi bir kez sayılır, kendini davet edemez. Ödemeli Premium'da süre uzar; provider ve ödeme bilgileri ezilmez. Canlı e-posta kutusuyla deneme canlıda denenecek
- [x] Maaşa göre hesap: "Bu abonelik ayda şu kadar saatlik emeğine mal oluyor". Maaş isteğe bağlı ve silinebilir
- [x] Abonelik eklenince kısa bir para sesi çalsın; ayarlarda sesi kapatma düğmesi olsun.

## Faz 24: Yayın

- [ ] Vercel'e çıkarma; böylece başkaları da (ör. yurt dışındaki aile) kullanabilir
- [ ] Eski `faz-20-canli-yayin` dalındaki yayın commit'i bu faza alınır

## Kapsam dışı

- [ ] Ülkeye göre farklı hazır fiyatlar
- [ ] Ana ekran widget'ı: telefonu açınca bu ayki toplam görünür (telefon uygulamasıyla birlikte yapılır)
- [ ] Abonem hem web sitesi hem gerçek telefon uygulaması olacak (Hazal'ın kararı, 27.12.2026). Öneri: mevcut site Capacitor ile uygulamaya çevrilir, baştan yazılmaz

## Fazlar bitince: hocanın kontrol listesi

1. Sistem senaryosu admin ve kullanıcı tarafında hedeflendiği gibi çalışıyor mu?
2. Arayüz istendiği gibi mi?
3. Güvenlik açıklarını tara, kritik ve orta seviyedekileri listele ve gider.
