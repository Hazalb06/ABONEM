# Aşama C: Kontrol Listesi (Danışmana Gösterilecek)

| Kriter | İstenen | Bu repodaki karşılığı | Durum |
|---|---|---|---|
| **C-a** | Faz faz, TODO tarzında .md yol haritası | `roadmap/ROADMAP.md` + `roadmap/faz-01.md` … `faz-20.md` (her maddede `- [ ]` onay kutusu) | ☐ |
| **C-b** | Teknolojiler ve sürümleri net | `docs/TEKNOLOJILER.md` (major sürüm sabit, tam sürüm Faz 01'de `package-lock.json` ile kilitlenir) | ☐ |
| **C-c** | Token dostu: her faz ayrı dosya | 20 ayrı faz dosyası; her biri tek başına yeterli, sohbete yalnızca o dosya + kurallar verilir | ☐ |
| **C-d** | 4 ilke yol haritasında ve AI kurallarında ayrıntılı | `.cursor/rules/01-guvenlik.mdc`, `02-performans.mdc`, `03-ux.mdc`, `04-frontend-tasarim.mdc` + **her faz dosyasında "4 İlke Kontrolü" tablosu** + PR şablonunda 4 ilke kutusu | ☐ |
| **C-e** | GitHub'a yüklü, geliştirme düzenli GitHub'da | Repo + `dev` dalı + faz dalları + Pull Request'ler + GitHub Actions CI (`.github/workflows/ci.yml`) | ☐ |

## C-e için GitHub'da yapılacaklar (bir kez)

```bash
# 1) Aşama C dosyalarını ekle
git checkout main
git add .
git commit -m "docs(asama-c): 20 fazlık yol haritası, teknoloji sürümleri ve AI kuralları"
git push

# 2) Geliştirme dalını aç
git checkout -b dev
git push -u origin dev
```

GitHub sitesinde:
1. **Settings → Branches → Add rule:** `main` için "Require a pull request before merging" ve "Require status checks (CI)" işaretle.
2. **Issues → Milestones:** M1–M6 kilometre taşlarını oluştur (bkz. `roadmap/ROADMAP.md`).
3. **Issues:** Her faz için "Faz görevi" şablonuyla bir issue aç (Faz 01 … Faz 20) ve ilgili milestone'a bağla.
4. **Actions** sekmesinde CI'ın çalıştığını gör (Faz 01'e kadar kod olmadığı için adımlar atlanır, yeşil görünür).

## Her fazda tekrarlanan akış
```bash
git checkout dev && git pull
git checkout -b faz-01-kurulum
# ... yeni AI sohbetinde fazı uygula ...
git add . && git commit -m "feat(faz-01): proje kurulumu ve geliştirme ortamı"
git push -u origin faz-01-kurulum
# GitHub'da Pull Request aç: faz-01-kurulum → dev, şablondaki kutuları işaretle, birleştir
```
Hoca düzenli çalışmayı commit geçmişi, PR listesi ve kapanan issue'lardan görür.
