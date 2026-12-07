# Faz 08: Grafikler ve Harcama Geçmişi

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 07](faz-07.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-08-grafikler` | [Faz 09](faz-09.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Harcamanın kategori dağılımını ve zaman içindeki değişimini grafiklerle göstermek; aylık/yıllık analiz sayfası oluşturmak.

## 🚫 Kapsam dışı
Kâr/zarar analizi (Faz 11).

## ✅ Yapılacaklar (TODO)

### Analiz sayfası (`/analiz`)
- [ ] Kategori dağılımı: halka (donut) grafik + yanında tutarlı liste (kategori, tutar, yüzde)
- [ ] Aylık harcama trendi: son 12 ay çubuk grafik (abonelik başlangıç/iptal tarihleri ve fiyat geçmişinden hesaplanır)
- [ ] Gelecek 12 ay projeksiyonu (yıllık ödemeler o ayda tepe yapar)
- [ ] Dönem seçici: Bu ay / Son 3 ay / Bu yıl

### Teknik
- [ ] Recharts 3, grafik bileşenleri `next/dynamic` ile yalnızca istemcide ve tembel (lazy) yüklenir
- [ ] Grafik verisi sunucuda hazırlanır, istemciye yalnızca küçük dizi gönderilir
- [ ] `src/lib/history.ts`: `monthlySpendHistory(subs, priceHistory, months)` + birim testleri

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Grafik verisinde yalnızca kullanıcının kendi verisi. | ☐ |
| **(ii) Performans ve Hız** | Grafik kütüphanesi ilk yüklemede indirilmez (lazy); veri dizileri ≤ 12 eleman. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Grafiğe dokununca/üzerine gelince tutar ipucu; grafiklerin altında aynı verinin metin/tablo hâli (ekran okuyucu ve hızlı okuma için). | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Kategori renkleri sabit ve tutarlı (her yerde Video = aynı renk); renk körlüğüne uygun palet; koyu temada okunur eksenler. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Grafik toplamları panel toplamlarıyla birebir aynı
- [ ] Uç durumlar: tek kategori → grafik bozulmuyor; geçmiş verisi olmayan yeni kullanıcı → "Henüz yeterli veri yok"; 50+ abonelikte okunaklı
- [ ] Analiz sayfası JS paketi, grafik kodu ayrı bir parça (chunk) olarak yükleniyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 08'ini yapıyoruz. Ekteki roadmap/faz-08.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-08): grafikler ve harcama geçmişi"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Analiz sayfası ve grafikler.
