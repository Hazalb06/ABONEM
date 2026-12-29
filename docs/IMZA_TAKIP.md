# Abonem: Faz Takip ve Kanıt Tablosu

> Her faz bitince bir satır doldurulur. Danışman D aşamasında (D-a: her faz ayrı sohbette, D-b: sırayla, D-c: test) bu tabloya bakar.
> "Sohbet" sütununa o fazın yapıldığı yapay zekâ sohbetinin adı veya bağlantısı yazılır.

| Faz | Başlık | Bitiş tarihi | Sohbet (ayrı) | Commit / PR | Testler geçti mi? | Danışman onayı |
|---|---|---|---|---|---|---|
| 01 | Proje Kurulumu ve Geliştirme Ortamı | 21.12.2026 | Faz 01 ayrı sohbet | `84c9ee6` · PR #1 | Yerel testler geçti; Dependabot ve Secret scanning açıldı | ☐ |
| 02 | Tasarım Sistemi ve Ana Yerleşim | 22.12.2026 | Faz 02 ayrı sohbet | `feee103` · [PR #2](https://github.com/Hazalb06/ABONEM/pull/2) | lint, typecheck, test, build ve Lighthouse erişilebilirlik 100 geçti | ☐ |
| 03 | Veritabanı Şeması | 22.12.2026 | Faz 03 ayrı sohbet | `885db2e` | lint, typecheck, test, build, migrate ve seed geçti | ☐ |
| 04 | Kimlik Doğrulama ve Hesap | 22.12.2026 | Faz 04 ayrı sohbet | `cf841ed` | lint, typecheck, test ve build geçti; e-posta/şifre kabul testleri geçti; şifre sıfırlama e-postası denendi; Google anahtarı eklendi | ☐ |
| 05 | Abonelik Ekleme, Düzenleme, Silme ve Hazır Şablonlar | 22.12.2026 | Faz 05 ayrı sohbet | `ab2f534` | lint, typecheck, test, build ve kabul testleri geçti | ☐ |
| 06 | Kategori ve Döviz Desteği | 22.12.2026 | Faz 06 ayrı sohbet | `558a48c` | lint, typecheck, test, build ve kabul testleri geçti; CRON_SECRET eklendi; zamanlanmış çalışma Faz 24 yayınıyla başlar | ☐ |
| 07 | Ana Panel (Dashboard) | 22.12.2026 | Faz 07 ayrı sohbet | `3eeeb89` | lint, typecheck, test, build, kabul testleri ve mobil Lighthouse Performance 100 geçti | ☐ |
| 08 | Grafikler ve Harcama Geçmişi | 22.12.2026 | Faz 08 ayrı sohbet | `797ebca` | lint, typecheck, test, build ve kabul testleri geçti | ☐ |
| 09 | Yenileme Takvimi ve Hatırlatmalar | 22.12.2026 | Faz 09 ayrı sohbet | `adb54e7` | lint, typecheck, test, build geçti; cron kopya/tarih/kapatma doğrulandı; RESEND_API_KEY eklendi, Google Takvim denemesi yapıldı | ☐ |
| 10 | Kullanım Takibi | 22.12.2026 | Faz 10 ayrı sohbet | `fc8d22a` | lint, typecheck, test, build ve kabul testleri geçti; check-in hız sınırı yük testi Faz 18'de yapılacak | ☐ |
| 11 | Kâr/Zarar Şeması ve Karar Matrisi | 23.12.2026 | Faz 11 ayrı sohbet | `a565078` | lint, typecheck, test, build ve kabul testleri geçti | ☐ |
| 12 | Bütçe ve Uyarılar | 23.12.2026 | Faz 12 ayrı sohbet | `79d08a4` | lint, typecheck, test, build ve kabul testleri geçti; yönetici sayfası geçici ADMIN rolüyle denendi, rol sonra USER'a alındı | ☐ |
| 13 | Ortak Abonelik Bölüşümü | 23.12.2026 | Faz 13 ayrı sohbet | `a0670e8` | lint, typecheck, test, build ve kabul testleri geçti | ☐ |
| 14 | Premium Üyelik Altyapısı | 24.12.2026 | Faz 14 ayrı sohbet | `61274de` | lint, typecheck, test, build ve kabul testleri geçti; iyzico sandbox anahtarı bekliyor | ☐ |
| 15 | Yapay Zekâ: Alternatif Abonelik Önerisi | 25.12.2026 | Faz 15 ayrı sohbet | `a8387f5` · [PR #6](https://github.com/Hazalb06/ABONEM/pull/6) | lint, typecheck, 252 test ve build geçti; canlı Gemini ile "YZ önerisi", önbellek, tek abonelik, kota, anahtar yok/hata ve "Zaten iyi durumdasın" doğrulandı | ☐ |
| 16 | Yapay Zekâ: Detaylı Tasarruf Raporu ve Dışa Aktarma | 26.12.2026 | Faz 16 ayrı sohbet | `16df9bf` · [PR #9](https://github.com/Hazalb06/ABONEM/pull/9) | lint, typecheck, 270 test ve build geçti; simülatör, CSV BOM, boş ay, konu dışı asistan ve yıl özeti doğrulandı | ☐ |
| 17 | PWA, Mobil Uyum ve Erişilebilirlik | 26.12.2026 | Faz 17 ayrı sohbet | `1f07d68` · [PR #10](https://github.com/Hazalb06/ABONEM/pull/10) | lint, typecheck, 284 test ve build geçti; çevrimdışı şerit ve panel önbelleği tarayıcıda denendi; Android kurulum, gerçek telefon push ve Lighthouse panel/abonelikler/analiz skoru bekliyor | ☐ |
| 18 | Güvenlik ve Performans Sertleştirme | 27.12.2026 | Faz 18 ayrı sohbet | `aabcdee` · [PR #11](https://github.com/Hazalb06/ABONEM/pull/11) | lint, typecheck, 293 test ve build geçti; başlıklar, 6. giriş 429, check-in yük testi, 404, süresi dolmuş oturum, 10.000 karakter, cron 401 ve Lighthouse kabul skorları doğrulandı; ana sayfa CLS 0,126 ve INP ölçülemedi | ☐ |
| 19 | Test ve Production Hazırlığı | 27.12.2026 | Faz 19 ayrı sohbet | [PR #12](https://github.com/Hazalb06/ABONEM/pull/12) · `dev`'e birleştirildi, CI yeşil | lint, typecheck, 310 test, 7 E2E ve build geçti; uç durumlar `docs/TEST_RAPORU.md` içinde; production Neon henüz açılmadı | ☐ |
| 20 | Ücretsiz Sürümü Genişletme | 28.12.2026 | Faz 20 ayrı sohbet | [PR #15](https://github.com/Hazalb06/ABONEM/pull/15) | lint, typecheck, 315 test ve build geçti; ücretsiz hesapta 7 abonelik, bütçe, CSV, paylaşım, aylık rapor ve kilitli asistan/senaryo tarayıcıda denendi | ☐ |
| 21 | Her Düzenli Ödeme | 28.12.2026 | Faz 21 ayrı sohbet | `b4037bc` · [PR #16](https://github.com/Hazalb06/ABONEM/pull/16) | lint, typecheck, 324 test ve build geçti; kira, elektrik, taksit 3/12, kendi adıyla ekleme, kâr/zarar dışı zorunlu ödeme, 360 px açık ve koyu tema tarayıcıda denendi | ☐ |
| 22 | Kart Takibi ve Hesaplar | 28.12.2026 | Faz 22 ayrı sohbet | `3e8ea91` · [PR #17](https://github.com/Hazalb06/ABONEM/pull/17) | lint, typecheck, 343 test ve build geçti; kart, harcama hedefi, dondurma, tasarruf, döviz ve kişi başı 360 px açık ve koyu temada tarayıcıda denendi | ☐ |
| 23 | Bekçi Kedi, Rozetler ve Davet | 28.12.2026 | Faz 23 ayrı sohbet | `74e4d54` · [PR #18](https://github.com/Hazalb06/ABONEM/pull/18) | lint, typecheck, 371 test ve build geçti; davet kuralları birim testte doğrulandı; gizlilik ve KVKK 360 px açık ve koyu temada bakıldı; canlı e-posta kutusuyla davet ödülü canlıda denenecek | ☐ |
| 24 | Canlı Yayın (Sunucu, Alan Adı, SSL) | 28.12.2026 | Faz 24 ayrı sohbet | `c0234ba` · [PR #19](https://github.com/Hazalb06/ABONEM/pull/19) | https://abonem-hazal.vercel.app SSL ile yayında; 401 birim testi ve 11 E2E geçti; güvenlik taraması `docs/SON_KONTROL.md` içinde; Google ile giriş, e-posta ve bildirim canlıda denenecek, ödeme test ortamı kapalı | ☐ |
