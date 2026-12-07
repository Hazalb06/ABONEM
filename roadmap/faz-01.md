# Faz 01: Proje Kurulumu ve Geliştirme Ortamı

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | — | 1 gün | `faz-01-kurulum` | [Faz 02](faz-02.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Next.js 16 + TypeScript + Tailwind CSS 4 projesini mevcut repo köküne kurmak; kod kalitesi araçlarını ve GitHub Actions sürekli entegrasyonunu (CI) çalışır hale getirmek.

## 🚫 Kapsam dışı
Veritabanı, giriş sistemi ve herhangi bir sayfa tasarımı.

## ✅ Yapılacaklar (TODO)

### Ortam
- [ ] Node.js 24 LTS kurulu olduğunu doğrula: `node -v` → v24.x, `npm -v` → 11.x
- [ ] `dev` dalı oluştur: `git checkout -b dev` (main yalnızca çalışan sürüm içindir)

### Proje oluşturma
- [ ] Repo kökü boş olmadığı için projeyi geçici klasörde oluştur: `npx create-next-app@16 gecici --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
- [ ] `gecici/` içindeki dosyaları (README hariç) repo köküne taşı, `gecici/` klasörünü sil
- [ ] `package.json` → `name: "abonem"`, `engines: { "node": ">=24 <25" }` ekle
- [ ] `npm i -E next@16 react@19 react-dom@19` ile en güncel **16.x yamasını** kur (Next.js 15 Aralık 2026'da güvenlik yaması yayımlıyor; o tarihten sonra başlıyorsan yamalı sürüm gelir) → `npm audit` temiz
- [ ] Bağımlılık sürümlerini `docs/TEKNOLOJILER.md` ile karşılaştır; `^` yerine tam sürüm yaz (`npm config set save-exact true`)

### Kalite araçları
- [ ] `tsconfig.json` → `strict: true`, `noUncheckedIndexedAccess: true`
- [ ] Prettier 3 + `prettier-plugin-tailwindcss` kur, `.prettierrc` oluştur
- [ ] ESLint 9 flat config: `next/core-web-vitals` + `@typescript-eslint` önerilen kurallar
- [ ] `package.json` script'leri: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `format`, `test` (şimdilik `echo`)

### Klasör yapısı
- [ ] `src/app` (sayfalar), `src/components/ui` (temel bileşenler), `src/components/features` (özellik bileşenleri), `src/lib` (yardımcılar), `src/server` (sunucu tarafı servisler), `src/types` oluştur
- [ ] Ana sayfayı sade bir "Abonem — yakında" sayfasıyla değiştir (varsayılan Next.js içeriğini temizle)

### CI ve güvenlik
- [ ] `.github/workflows/ci.yml` dosyasının (repoda hazır) `npm ci → lint → typecheck → build` adımlarını geçtiğini doğrula
- [ ] GitHub → Settings → Code security → **Dependabot alerts** ve **Secret scanning** aç
- [ ] `next.config.ts` → `poweredByHeader: false`

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | `.env` dosyasının `.gitignore` içinde olduğunu doğrula; Dependabot ve secret scanning açık; `poweredByHeader` kapalı. | ☐ |
| **(ii) Performans ve Hız** | Geliştirmede Turbopack (Next 16 varsayılanı) kullanılır; gereksiz paket eklenmez. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Ana sayfa Türkçe, `<html lang="tr">` ayarlı. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Yazı tipi `next/font` ile yüklenir (ör. Inter veya Plus Jakarta Sans), yerleşim kaymasını önler. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] `npm run dev` → http://localhost:3000 açılır, konsolda hata yok
- [ ] `npm run lint`, `npm run typecheck`, `npm run build` hatasız biter
- [ ] GitHub Actions'ta CI yeşil ✅
- [ ] `git status` içinde `.env` veya `node_modules` görünmüyor
- [ ] Uç durumlar: `.env` dosyası yokken uygulama anlaşılır bir hata mesajıyla durur (yığın izi göstermez); Node.js 24 dışı bir sürümde `npm install` uyarı verir (`engines` alanı); `npm run build` ikinci kez çalıştırıldığında da hatasız biter

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 01'ini yapıyoruz. Ekteki roadmap/faz-01.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-01): proje kurulumu ve geliştirme ortamı"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Çalışan boş Next.js projesi, CI yeşil.
