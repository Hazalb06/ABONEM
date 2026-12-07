# Faz 07: Ana Panel (Dashboard)

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 06](faz-06.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-07-dashboard` | [Faz 08](faz-08.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Kullanıcının giriş yaptığında tek bakışta toplam harcamasını, yaklaşan ödemelerini ve dikkat etmesi gerekenleri gördüğü ana paneli oluşturmak.

## 🚫 Kapsam dışı
Grafikler (Faz 08).

## ✅ Yapılacaklar (TODO)

### Özet kartları
- [ ] Aylık toplam (TL), yıllık projeksiyon, aktif abonelik sayısı, bu ay kalan ödeme tutarı
- [ ] Bütçe varsa ilerleme çubuğu (Faz 12'de uyarıları eklenecek)

### Bölümler
- [ ] "Yaklaşan ödemeler" (7 gün): tarih, servis, tutar
- [ ] "Dikkat" kutusu: biten denemeler (3 gün içinde), uzun süredir kullanılmayanlar (Faz 10 sonrası dolacak)
- [ ] "En pahalı 5 abonelik" listesi
- [ ] Hiç abonelik yoksa karşılama ekranı: "3 aboneliğini ekle, harcamanı gör" + popüler servis kısayolları

### Teknik
- [ ] Panel bir sunucu bileşeni; veriler `src/server/queries/dashboard.ts` içinde tek seferde (Promise.all) çekilir
- [ ] Her bölüm için `loading.tsx` / Skeleton ve `error.tsx`

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Tüm sorgular `userId` ile filtrelenir; panelde e-posta gibi kişisel veri gösterilmez. | ☐ |
| **(ii) Performans ve Hız** | Tek tur veri çekme (N+1 yok); Suspense ile bölümler akışlı (streaming) yüklenir; LCP < 2,5 sn. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | En önemli bilgi (aylık toplam) en üstte ve en büyük; tutarlar `tr-TR`; boş durum yönlendirici. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Kart ızgarası mobilde tek sütun, masaüstünde 4 sütun; yaklaşan ödemelerde renk + metin birlikte (yalnız renk değil). | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] 5 örnek abonelikle aylık toplam elle hesaplanan değerle aynı
- [ ] Uç durumlar: hiç abonelik yok → karşılama ekranı; yalnızca dövizli abonelik → TL toplamı doğru; tüm abonelikler iptal → toplam 0 ₺
- [ ] Mobil Lighthouse Performance ≥ 90

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 07'ini yapıyoruz. Ekteki roadmap/faz-07.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-07): ana panel (dashboard)"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Çalışan ana panel.
