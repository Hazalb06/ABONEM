# Faz 10: Kullanım Takibi

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 09](faz-09.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-10-kullanim-takibi` | [Faz 11](faz-11.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Kâr/zarar hesabının temeli olan kullanım verisini kullanıcıyı yormadan toplamak.

## 🚫 Kapsam dışı
Kâr/zarar kararları (Faz 11).

## ✅ Yapılacaklar (TODO)

### Veri toplama
- [x] Hızlı check-in: abonelik kartında "Bugün kullandım ✓" düğmesi (günde 1 kez sayılır)
- [x] Kullanım sıklığı tahmini: her abonelikte tek soru: "Ne sıklıkla kullanıyorsun?" (Her gün / Haftada birkaç / Ayda birkaç / Nadiren / Hiç) + önem derecesi (1–5 yıldız)
- [x] Haftalık mini anket: panelde "Bu hafta hangilerini kullandın?" çoklu seçim kartı (tek ekranda tüm abonelikler)

### Hesaplar (`src/lib/usage.ts`)
- [x] Son 30 gün kullanım sayısı (check-in varsa onu, yoksa tahmini sıklığı kullan)
- [x] **Kullanım başı maliyet** = aylık eşdeğer ÷ aylık kullanım (ör. 229,99 ₺ / 3 = 76,66 ₺/kullanım)
- [x] "Son kullanım" tarihi; 30+ gündür kullanılmayanları işaretle → panel "Dikkat" kutusu

### Arayüz
- [x] Abonelik ayrıntısında son 8 haftanın kullanım şeridi (küçük kutucuklar)

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Check-in Server Action'ı hız sınırlı ve yalnızca sahibine açık; gelecekteki tarihe check-in yapılamaz. | ☑ |
| **(ii) Performans ve Hız** | Check-in iyimser güncelleme; kullanım sayıları tek gruplu sorguyla (`groupBy`) alınır. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Veri girişi tek dokunuş; kullanıcı hiç check-in yapmasa da tahmini sıklıkla hesap çalışır; "neden soruyoruz" açıklaması. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Kullanım başı maliyet renk kodlu ama metinle de belirtilir ("pahalı / makul / ucuz"). | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Check-in sonrası kullanım başı maliyet anında güncelleniyor
- [x] Uç durumlar: 0 kullanım → maliyet "∞" yerine "Bu ay hiç kullanılmadı"; aynı gün ikinci check-in sayılmıyor; deneme aboneliğinde maliyet 0
- [x] `usage.ts` birim testleri geçiyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 10'ini yapıyoruz. Ekteki roadmap/faz-10.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-10): kullanım takibi"` → `dev` dalına birleştirildi
- [x] **Çıktı:** Kullanım takibi ve kullanım başı maliyet.
