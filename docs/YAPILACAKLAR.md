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
- [ ] Fiyatı doğrulanamayan planların fiyatlarını tamamlama (406 planın fiyatı hâlâ boş)

## Faz 20: Yayın

- [ ] Vercel'e çıkarma; böylece başkaları da (ör. yurt dışındaki aile) kullanabilir

## Sonraya

- [ ] Ülkeye göre farklı hazır fiyatlar
- [ ] Maaşa göre hesap: "Bu abonelik ayda şu kadar saatlik emeğine mal oluyor" (bütçe bölümüne ek). Hazal: en son eklenecek

## En son: ücretsiz sürümü genişletme

Hazal'ın kararı (27.12.2026): Önce insanlar uygulamayı kullansın, Premium'a sonra ağırlık verilir. Bu listedeki her şey ücretsiz olacak. Fazlar bitince yapılır.

- [ ] 5 abonelik sınırını tamamen kaldırma (Faz 14'teki sınırın yerine geçer)
- [ ] Bütçe uyarıları (şu an Premium)
- [ ] Excel'e aktarma (şu an Premium)
- [ ] Ayda bir sade rapor: yalnızca rakamlar, yapay zekâ yorumu yok
- [ ] Ayda bir tane yapay zekâ yorumu; fazlası Premium
- [ ] Ödeme gününden önce hatırlatma (şu an ücretsiz, öyle kalacak)
- [ ] Ücretsiz deneme bitmeden bir gün önce uyarı (şu an ücretsiz; Bekçi kedi "Yarın para çekecekler" diye söylesin)
- [ ] "Bu yıl aboneliklere ne kadar verdin": büyük sayı ve "Bu parayla bir uçak bileti alırdın" gibi karşılaştırma
- [ ] Bekçi kedi ayda bir sorar: "Bu ay Netflix'i hiç açtın mı?" Cevap hayırsa "boşa giden para" gösterilir
- [ ] Rozetler (ör. bir aboneliği iptal edince "Para Avcısı")
- [ ] Arkadaşını davet edene bir ay Premium hediye
- [ ] Ortak aboneliği bölme: kişi başı düşen tutar (paylaşım şu an Premium)
- [ ] Yıllık mı, aylık mı hesabı: "Yıllık alsan şu kadar tasarruf edersin"
- [ ] Zam uyarısına yıllık farkı ekleme: "Spotify zamlandı, yılda şu kadar fazla ödeyeceksin" ("fiyat değişti" bildirimi zaten var)
- [ ] Yıl sonu özeti: aralıkta renkli kartlarla ("Yılın aboneliği" sayfası buna dönüşür)
- [ ] Ana ekran widget'ı: telefonu açınca bu ayki toplam görünür (telefon uygulamasıyla birlikte yapılır)
- [ ] Harcama hedefi: "Ayda 500 lirayı geçmesin"; yaklaşınca Bekçi kedi uyarır (aylık bütçe alanı zaten var, onun üstüne kurulur)
- [ ] Aboneliği dondurma notu: "Yazın Netflix'e ara veriyorum" (duraklatma durumu zaten var; not ve geri dönüş tarihi eklenir)
- [ ] Para birimi çevirici: dolar veya euro ile ödenenin lira karşılığı (toplamlarda çevirme zaten var; abonelikte de açıkça gösterilir)
- [ ] Kart takibi: hangi abonelik hangi karttan çekiliyor. Kart değişince veya süresi dolunca Bekçi kedi "Şu üç abonelik bu karttan çekiliyordu" diye uyarır. Kart numarası istenmez; yalnızca karta verilen ad ve son kullanma ayı
- [ ] Her düzenli ödeme: yalnızca uygulama abonelikleri değil, hayattaki bütün düzenli ödemeler eklenebilsin. Her ay değişen tutar ve taksit sayısı da girilebilsin. Hazır seçenekler (bir kısmı, ör. MACFit, Turkcell ve Superonline, listede zaten var):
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

## Fazlardan sonra: telefon uygulaması

- [ ] Abonem hem web sitesi hem gerçek telefon uygulaması olacak (Hazal'ın kararı, 27.12.2026). Öneri: mevcut site Capacitor ile uygulamaya çevrilir, baştan yazılmaz
