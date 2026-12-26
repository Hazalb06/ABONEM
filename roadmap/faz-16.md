# Faz 16: Yapay Zekâ: Detaylı Tasarruf Raporu ve Dışa Aktarma

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 15](faz-15.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-16-yz-rapor` | [Faz 17](faz-17.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Premium kullanıcıya aylık kişisel tasarruf raporu, YZ yorumlu kâr/zarar analizi, "ne olurdu?" senaryo simülatörü ve rapor dışa aktarma sunmak.

## 🚫 Kapsam dışı
Banka ekstresi içe aktarma (gelecek sürüm).

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 16" maddelerini de yap ve orada işaretle

### Detaylı analiz
- [x] Abonelik sağlık skoru (Faz 11 skoru + YZ yorumu): her abonelik için 1–2 cümle kişisel değerlendirme
- [x] Aylık rapor: toplam harcama, geçen aya göre değişim, en çok/az değer veren abonelikler, uygulanabilir 3 öneri
- [x] Senaryo simülatörü: abonelikleri aç/kapat, plan değiştir → yeni aylık/yıllık toplam anında (YZ'siz, istemcide hesap)
- [x] İsteğe bağlı "Abonem'e sor" mini asistan: yalnızca kullanıcının abonelik verisi hakkında soru (ör. "Müzik için ne kadar ödüyorum?"), sınırlı kota

### Dışa aktarma
- [x] CSV dışa aktarma (tüm abonelikler)
- [x] Yazdırılabilir rapor sayfası (`/rapor/[ay]`, print CSS) → tarayıcıdan PDF olarak kaydet
- [x] KVKK veri taşınabilirliği: profilde "Tüm verimi indir (JSON)"

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Asistan sistem promptu yalnızca abonelik verisiyle sınırlı, konu dışı istekleri reddeder; dışa aktarılan dosyada başka kullanıcı verisi olamaz (testli); CSV enjeksiyonuna karşı `=`,`+`,`-`,`@` ile başlayan hücreler kaçışlanır. | ☑ |
| **(ii) Performans ve Hız** | Aylık rapor ayda bir üretilip saklanır; simülatör sunucuya istek atmaz. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Rapor 1 dakikada okunur: önce özet, sonra ayrıntı; asistan yanıtları akışlı. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Yazdırma görünümü sade, siyah-beyaz okunur; rapor kartları panel ile aynı tasarım dili. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Simülatörde bir aboneliği kapatınca toplam doğru azalıyor
- [ ] CSV Excel'de Türkçe karakterlerle doğru açılıyor (UTF-8 BOM) — dosya UTF-8 BOM ile iniyor; Excel'de açma denemesi yapılmadı
- [x] Uç durumlar: veri olmayan ay için rapor → "bu ay veri yok"; asistana konu dışı soru → kibar ret; `=HYPERLINK(...)` içeren abonelik adı CSV'de zararsız

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 16'ini yapıyoruz. Ekteki roadmap/faz-16.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi — CSV'nin Excel'de açılması denenmedi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-16): yapay zekâ: detaylı tasarruf raporu ve dışa aktarma"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** YZ tasarruf raporu, senaryo simülatörü, dışa aktarma.
