# Abonem: Yol Haritası (24 Faz)

> **Aşama C** · Bartın MYO Final Proje · Danışman: Öğr. Gör. Celal DEMİR

## Nasıl kullanılır? (token dostu çalışma)
1. Her faz **ayrı bir dosyadır** (`faz-01.md` … `faz-24.md`). Bir fazı çalıştırırken yapay zekâ asistanına yalnızca o faz dosyası ve `.cursor/rules/` verilir. Böylece bağlam şişmez (C-c).
2. Her faz **yeni bir sohbette** başlatılır (D-a). Faz dosyasının sonundaki *Sohbet Başlangıç Promptu* kullanılır.
3. Fazlar **sırayla** yapılır; bir faz, kabul kriterleri ✅ olmadan bitmiş sayılmaz (D-b, D-c).
4. Her faz kendi Git dalında geliştirilir (`faz-XX-...`) → Pull Request ile `dev` dalına → sürümler `main` dalına birleştirilir (C-e).
5. Teknolojiler ve sürümler: [`docs/TEKNOLOJILER.md`](../docs/TEKNOLOJILER.md) (C-b).
6. 4 ilke her fazda ayrı bir tabloyla kontrol edilir; kuralları `.cursor/rules/` içindedir ([genel](../.cursor/rules/00-genel.mdc) · [güvenlik](../.cursor/rules/01-guvenlik.mdc) · [performans](../.cursor/rules/02-performans.mdc) · [UX](../.cursor/rules/03-ux.mdc) · [tasarım](../.cursor/rules/04-frontend-tasarim.mdc)) (C-d).

## Teknoloji özeti
Node.js 24 LTS · Next.js 16 · React 19 · TypeScript 5.9 · Tailwind CSS 4 · shadcn/ui · Recharts 3 · Zod 4 · PostgreSQL 17 (Neon) · Prisma ORM 7 · Better Auth 1 · AI SDK 7 + Gemini / AI Gateway · Resend · Upstash · iyzico (sandbox) · Vitest 4 · Playwright · Vercel

## 4 Öncelikli İlke
| Sıra | İlke | Kural dosyası | Her fazda kontrol |
|---|---|---|---|
| 1 | Güvenlik | `.cursor/rules/01-guvenlik.mdc` | ✅ |
| 2 | Performans ve Hız | `.cursor/rules/02-performans.mdc` | ✅ |
| 3 | Kullanıcı Deneyimi (UX) | `.cursor/rules/03-ux.mdc` | ✅ |
| 4 | Front-End Tasarım Kalitesi | `.cursor/rules/04-frontend-tasarim.mdc` | ✅ |

> İlkeler çatışırsa öncelik sırası geçerlidir: **Güvenlik > Performans > UX > Tasarım.**

## Fazlar
| Faz | Başlık | Çıktı | Süre | Aşama |
|---|---|---|---|---|
| [01](faz-01.md) | Proje Kurulumu ve Geliştirme Ortamı | Çalışan boş Next.js projesi, CI yeşil. | 1 gün | D |
| [02](faz-02.md) | Tasarım Sistemi ve Ana Yerleşim | Tasarım sistemi, bileşen kütüphanesi, mobil + masaüstü yerleşim. | 1–2 gün | D |
| [03](faz-03.md) | Veritabanı Şeması | Veritabanı şeması, ilk migration, servis kataloğu. | 1–2 gün | D |
| [04](faz-04.md) | Kimlik Doğrulama ve Hesap | Çalışan giriş sistemi, korumalı rotalar, profil, KVKK. | 1–2 gün | D |
| [05](faz-05.md) | Abonelik Ekleme, Düzenleme, Silme ve Hazır Şablonlar | Tam çalışan abonelik yönetimi + hazır şablonlar. | 2 gün | D |
| [06](faz-06.md) | Kategori ve Döviz Desteği | Döviz servisi, aylık eşdeğer hesaplama motoru (testli). | 1–2 gün | D |
| [07](faz-07.md) | Ana Panel (Dashboard) | Çalışan ana panel. | 1–2 gün | D |
| [08](faz-08.md) | Grafikler ve Harcama Geçmişi | Analiz sayfası ve grafikler. | 1–2 gün | D |
| [09](faz-09.md) | Yenileme Takvimi ve Hatırlatmalar | Ödeme takvimi + hatırlatma sistemi. | 2 gün | D |
| [10](faz-10.md) | Kullanım Takibi | Kullanım takibi ve kullanım başı maliyet. | 1–2 gün | D |
| [11](faz-11.md) | Kâr/Zarar Şeması ve Karar Matrisi | Kâr/zarar şeması, değer skoru, karar matrisi. | 2 gün | D |
| [12](faz-12.md) | Bütçe ve Uyarılar | Bütçe yönetimi ve zam takibi. | 1 gün | D |
| [13](faz-13.md) | Ortak Abonelik Bölüşümü | Ortak abonelik ve masraf bölüşümü. | 1–2 gün | D |
| [14](faz-14.md) | Premium Üyelik Altyapısı | Premium plan altyapısı ve test ödemesi. | 2 gün | D |
| [15](faz-15.md) | Yapay Zekâ: Alternatif Abonelik Önerisi | YZ destekli alternatif ve tasarruf önerileri. | 2 gün | D |
| [16](faz-16.md) | Yapay Zekâ: Detaylı Tasarruf Raporu ve Dışa Aktarma | YZ tasarruf raporu, senaryo simülatörü, dışa aktarma. | 2 gün | D |
| [17](faz-17.md) | PWA, Mobil Uyum ve Erişilebilirlik | Yüklenebilir PWA, push bildirimleri, erişilebilirlik denetimi. | 1–2 gün | D |
| [18](faz-18.md) | Güvenlik ve Performans Sertleştirme | Güvenlik ve performans denetim raporları, sertleştirilmiş uygulama. | 2 gün | E |
| [19](faz-19.md) | Test ve Production Hazırlığı | Test raporu, hatasız production build, hazır migration'lar. | 2 gün | E |
| [20](faz-20.md) | Ücretsiz Sürümü Genişletme | Sınırsız ücretsiz abonelik, açık bütçe/dışa aktarma/ortak kullanım, aylık sade rapor. | 1–2 gün | D |
| [21](faz-21.md) | Her Düzenli Ödeme | Aboneliklerin yanında kira, fatura, taksit ve değişen tutar. | 2 gün | D |
| [22](faz-22.md) | Kart Takibi ve Hesaplar | Kart adı ve son kullanma takibi, harcama hedefi, tasarruf ve kişi başı hesaplar. | 2 gün | D |
| [23](faz-23.md) | Bekçi Kedi, Rozetler ve Davet | Uyarılar, rozetler, yıl sonu özeti, davetle Premium, isteğe bağlı emek hesabı. | 2 gün | D |
| [24](faz-24.md) | Canlı Yayın (Sunucu, Alan Adı, SSL) | Canlıda çalışan Abonem v1.0.0. | 1 gün | F |

## Kilometre taşları
| Kilometre taşı | Fazlar | Sonuç |
|---|---|---|
| M1: Temel | 01–04 | Kurulum, tasarım sistemi, veritabanı, giriş |
| M2: Çekirdek ürün (MVP) | 05–08 | Abonelik ekle, döviz, panel, grafikler |
| M3: Akıllı takip | 09–13 | Hatırlatma, kullanım, kâr/zarar, bütçe, paylaşım |
| M4: Premium + YZ | 14–16 | Premium, YZ önerileri, YZ raporu |
| M5: Yayına hazırlık | 17–19 | PWA, güvenlik/performans, test, production build (Aşama E) |
| M6: Ürün genişletme | 20–23 | Ücretsiz plan, her düzenli ödeme, kart takibi, bekçi kedi ve davet |
| M7: Canlı | 24 | Alan adı + SSL ile canlı sistem (Aşama F) |

## İlerleme
- [x] Faz 01 · [x] Faz 02 · [x] Faz 03 · [x] Faz 04 · [x] Faz 05
- [x] Faz 06 · [x] Faz 07 · [x] Faz 08 · [x] Faz 09 · [x] Faz 10
- [x] Faz 11 · [x] Faz 12 · [x] Faz 13 · [x] Faz 14 (iyzico sandbox anahtarı bekliyor) · [x] Faz 15
- [x] Faz 16 · [x] Faz 17 · [x] Faz 18 · [x] Faz 19 · [x] Faz 20
- [ ] Faz 21 · [ ] Faz 22 · [ ] Faz 23 · [ ] Faz 24
