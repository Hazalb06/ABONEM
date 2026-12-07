# Faz 05: Abonelik Ekleme, Düzenleme, Silme ve Hazır Şablonlar

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 04](faz-04.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-05-abonelik-crud` | [Faz 06](faz-06.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Kullanıcının hazır servis kataloğundan veya elle abonelik ekleyip düzenleyebilmesi, durdurabilmesi ve silebilmesi.

## 🚫 Kapsam dışı
Döviz çevirimi (Faz 06), grafikler (Faz 08).

## ✅ Yapılacaklar (TODO)

### Abonelik ekleme sihirbazı (en fazla 3 adım)
- [ ] Adım 1: Servis seç: arama kutusu + kategori filtreleri + popüler servisler ızgarası; "Listede yok → Özel abonelik" seçeneği
- [ ] Adım 2: Plan seç: katalog planları kart olarak (fiyat, kişi sayısı, öğrenci etiketi); fiyat elle değiştirilebilir
- [ ] Adım 3: Ayrıntılar: başlangıç/sonraki ödeme tarihi, döngü, para birimi, ödeme etiketi ("Kredi kartı", "Banka kartı" vb.; **kart numarası istenmez**), otomatik yenileme, "Ücretsiz deneme" anahtarı + bitiş tarihi
- [ ] `nextRenewalDate` otomatik hesaplanır (date-fns): ay sonu kuralları (31 Ocak + 1 ay → 28/29 Şubat)

### Listeleme ve yönetim
- [ ] `/abonelikler`: kart listesi (servis avatarı, ad, plan, tutar, sonraki ödeme "5 gün sonra"), durum filtreleri (Aktif / Deneme / Durduruldu / İptal), sıralama (tutar, tarih, ad)
- [ ] `/abonelikler/[id]`: ayrıntı, düzenle, durdur/devam ettir, iptal edildi olarak işaretle, sil
- [ ] İptal rehberi: katalogdaki `cancelUrl` + `cancelSteps` gösterilir
- [ ] Fiyat değiştirilirse `PriceHistory` kaydı oluşturulur

### Sunucu
- [ ] Server Actions: `createSubscription`, `updateSubscription`, `deleteSubscription`, `setStatus`, hepsi `requireUser()` + Zod + `userId` filtresi
- [ ] `revalidatePath` ile ilgili sayfaları yenile

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Her işlemde abonelik sahibinin oturumdaki kullanıcı olduğu kontrol edilir; ID tahmin edilerek erişilemez (cuid); tutar üst sınırı (ör. 1.000.000 ₺) ve negatif değer engeli. | ☐ |
| **(ii) Performans ve Hız** | Liste sunucu bileşeni; katalog araması istemcide (veri küçük) ve 200 ms debounce. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Ekleme ≤ 3 adım; iyimser (optimistic) güncelleme; silmede onay + 5 sn "Geri al" bildirimi; boş listede "İlk aboneliğini ekle" çağrısı. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Servis kartları tutarlı ızgara; deneme aboneliklerinde sarı "Deneme" rozeti; iptal edilenler soluk görünür. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Katalogdan Netflix Standart eklenince doğru tutar ve tarihle listede görünüyor
- [ ] Özel abonelik (katalogda olmayan) eklenebiliyor
- [ ] Uç durumlar: 31 Ocak başlangıçlı aylık abonelikte sonraki tarih 28/29 Şubat; 0 ₺ (ücretsiz plan) kabul ediliyor; geçmiş tarihli yenileme bir sonraki geleceğe ilerletiliyor; çok uzun ad (100+ karakter) reddediliyor
- [ ] Başka kullanıcının aboneliğini silme denemesi başarısız

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 05'ini yapıyoruz. Ekteki roadmap/faz-05.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-05): abonelik ekleme, düzenleme, silme ve hazır şablonlar"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Tam çalışan abonelik yönetimi + hazır şablonlar.
