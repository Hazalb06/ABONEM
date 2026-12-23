# Faz 02: Tasarım Sistemi ve Ana Yerleşim

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 01](faz-01.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-02-tasarim-sistemi` | [Faz 03](faz-03.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Abonem'in görsel kimliğini (renk, tipografi, boşluk) tasarım token'ları olarak tanımlamak; tüm sayfalarda kullanılacak temel bileşenleri ve mobil öncelikli ana yerleşimi kurmak.

## 🚫 Kapsam dışı
Gerçek veriyle çalışan sayfalar (yalnızca örnek/boş içerik).

## ✅ Yapılacaklar (TODO)

### Tasarım token'ları
- [x] `src/app/globals.css` içinde Tailwind 4 `@theme` ile renkleri tanımla: `primary` (marka), `success` (tasarruf/kâr), `danger` (zarar/gecikme), `warning` (yaklaşan ödeme), `muted`, `background`, `foreground`
- [x] Açık ve koyu tema değişkenleri (`.dark` sınıfı); `next-themes` ile tema değiştirici
- [x] Tipografi ölçeği (12/14/16/20/24/32 px), köşe yarıçapı ve gölge token'ları
- [x] Tüm renk çiftleri için WCAG AA kontrastını kontrol et (metin ≥ 4.5:1)
- [x] Palet bordo-kahve ve pastel mavi; `brand` token'ı. Profilde "Renk körü dostu renkler" anahtarı (seçim tarayıcıda saklanır, ilk boyamada titremez). Kâr, zarar ve uyarı ikon ve metinle gösterilir

### Bileşenler (shadcn/ui)
- [x] `npx shadcn@latest init` → Button, Card, Input, Label, Select, Dialog, Sheet, DropdownMenu, Badge, Tabs, Toast (Sonner), Skeleton, Tooltip ekle
- [x] Abonem'e özel bileşenler: `MoneyText` (tutarı `tr-TR` biçiminde gösterir: 1.249,90 ₺), `EmptyState`, `ErrorState`, `PageHeader`, `ServiceAvatar` (logo yoksa harf avatarı)
- [x] `src/lib/format.ts`: `formatMoney(kurus, para birimi)`, `formatDate(tarih)` (GG.AA.YYYY), `formatRelative` ("3 gün sonra")

### Yerleşim
- [x] Mobil (<768px): üstte başlık, altta 4 sekmeli gezinme çubuğu (Panel · Abonelikler · Analiz · Profil) + ortada büyük "+" düğmesi
- [x] Masaüstü (≥1024px): solda daraltılabilir kenar menü
- [x] `/` tanıtım (landing) sayfası: başlık, 3 özellik kartı, ücretsiz/premium karşılaştırması, "Hemen başla" düğmesi
- [x] `/tasarim` (yalnızca geliştirme ortamında görünür) sayfasında tüm bileşenleri sergile

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Kullanıcıdan gelen hiçbir metin `dangerouslySetInnerHTML` ile basılmaz. | ☑ |
| **(ii) Performans ve Hız** | İkonlar tek tek import edilir (tüm kütüphane değil); yazı tipleri `display: swap`. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Dokunma hedefleri en az 44×44 px; alt gezinme başparmakla erişilebilir; odak (focus) halkası görünür. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Sabit renk kodu (#hex) yazılmaz, yalnızca token; açık ve koyu tema ikisi de kontrol edilir; 360 / 768 / 1280 px genişlikte kontrol. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Tema değiştirici çalışıyor ve sayfa yenilense de seçim korunuyor
- [x] `/tasarim` sayfasında tüm bileşenler açık ve koyu temada düzgün
- [x] Klavye ile (Tab) tüm menü öğelerine erişilebiliyor
- [x] Lighthouse Erişilebilirlik ≥ 95 (landing sayfası)
- [x] `formatMoney(124990, 'TRY')` → `1.249,90 ₺` (birim testi)
- [x] Uç durumlar: 320 px genişlikte yatay kaydırma yok; çok uzun servis adı (60+ karakter) kartı taşırmıyor, `…` ile kısalıyor; `formatMoney(0,'TRY')` → `0,00 ₺`; işletim sistemi koyu temadayken ilk açılışta koyu tema geliyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 02'ini yapıyoruz. Ekteki roadmap/faz-02.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-02): tasarım sistemi ve ana yerleşim"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Tasarım sistemi, bileşen kütüphanesi, mobil + masaüstü yerleşim.
