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
- [ ] `src/app/globals.css` içinde Tailwind 4 `@theme` ile renkleri tanımla: `primary` (marka), `success` (tasarruf/kâr), `danger` (zarar/gecikme), `warning` (yaklaşan ödeme), `muted`, `background`, `foreground`
- [ ] Açık ve koyu tema değişkenleri (`.dark` sınıfı); `next-themes` ile tema değiştirici
- [ ] Tipografi ölçeği (12/14/16/20/24/32 px), köşe yarıçapı ve gölge token'ları
- [ ] Tüm renk çiftleri için WCAG AA kontrastını kontrol et (metin ≥ 4.5:1)

### Bileşenler (shadcn/ui)
- [ ] `npx shadcn@latest init` → Button, Card, Input, Label, Select, Dialog, Sheet, DropdownMenu, Badge, Tabs, Toast (Sonner), Skeleton, Tooltip ekle
- [ ] Abonem'e özel bileşenler: `MoneyText` (tutarı `tr-TR` biçiminde gösterir: 1.249,90 ₺), `EmptyState`, `ErrorState`, `PageHeader`, `ServiceAvatar` (logo yoksa harf avatarı)
- [ ] `src/lib/format.ts`: `formatMoney(kurus, para birimi)`, `formatDate(tarih)` (GG.AA.YYYY), `formatRelative` ("3 gün sonra")

### Yerleşim
- [ ] Mobil (<768px): üstte başlık, altta 4 sekmeli gezinme çubuğu (Panel · Abonelikler · Analiz · Profil) + ortada büyük "+" düğmesi
- [ ] Masaüstü (≥1024px): solda daraltılabilir kenar menü
- [ ] `/` tanıtım (landing) sayfası: başlık, 3 özellik kartı, ücretsiz/premium karşılaştırması, "Hemen başla" düğmesi
- [ ] `/tasarim` (yalnızca geliştirme ortamında görünür) sayfasında tüm bileşenleri sergile

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Kullanıcıdan gelen hiçbir metin `dangerouslySetInnerHTML` ile basılmaz. | ☐ |
| **(ii) Performans ve Hız** | İkonlar tek tek import edilir (tüm kütüphane değil); yazı tipleri `display: swap`. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Dokunma hedefleri en az 44×44 px; alt gezinme başparmakla erişilebilir; odak (focus) halkası görünür. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Sabit renk kodu (#hex) yazılmaz, yalnızca token; açık ve koyu tema ikisi de kontrol edilir; 360 / 768 / 1280 px genişlikte kontrol. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Tema değiştirici çalışıyor ve sayfa yenilense de seçim korunuyor
- [ ] `/tasarim` sayfasında tüm bileşenler açık ve koyu temada düzgün
- [ ] Klavye ile (Tab) tüm menü öğelerine erişilebiliyor
- [ ] Lighthouse Erişilebilirlik ≥ 95 (landing sayfası)
- [ ] `formatMoney(124990, 'TRY')` → `1.249,90 ₺` (birim testi)
- [ ] Uç durumlar: 320 px genişlikte yatay kaydırma yok; çok uzun servis adı (60+ karakter) kartı taşırmıyor, `…` ile kısalıyor; `formatMoney(0,'TRY')` → `0,00 ₺`; işletim sistemi koyu temadayken ilk açılışta koyu tema geliyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 02'ini yapıyoruz. Ekteki roadmap/faz-02.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-02): tasarım sistemi ve ana yerleşim"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Tasarım sistemi, bileşen kütüphanesi, mobil + masaüstü yerleşim.
