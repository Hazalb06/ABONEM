# Abonem: Abonelik ve Düzenli Ödeme Takip Uygulaması

**Hazırlayan:** Hazal Bozan, Yapay Zekâ Operatörlüğü, Bartın Meslek Yüksekokulu

**Danışman:** Öğr. Gör. Celal DEMİR

**Canlı site:** https://abonem-hazal.vercel.app

## 1. Özet

Bir kişinin bugün dizi platformundan müzik servisine, bulut depolamadan spor salonuna kadar pek çok düzenli ödemesi olabiliyor. Bu ödemeler farklı kartlardan ve farklı günlerde çıktığı için toplamı görmek zorlaşıyor.

Abonem bu ödemeleri tek yerde toplayan bir web uygulamasıdır. Kullanıcı ayda ve yılda ne kadar ödediğini, sıradaki ödemenin ne zaman olduğunu ve hangi aboneliği az kullandığını görür. Premium bölümünde yapay zekâ, aynı ihtiyacı daha uygun fiyata karşılayan alternatifler önerir. Proje 24 faza bölünerek geliştirilmiş ve yayına alınmıştır.

## 2. Problem Tanımı

Temel sorun, kullanıcının düzenli ödemelerini bir arada görememesi ve bu yüzden kontrol edememesidir.

| No | Sorun | Sonucu |
|---|---|---|
| P1 | Abonelikler farklı uygulama, kart ve tarihlere dağılıyor | Aylık toplam bilinmiyor |
| P2 | Deneme süreleri ve otomatik yenilemeler unutuluyor | İstenmeyen ücret ödeniyor |
| P3 | Aynı işe yarayan birden fazla abonelik bulunabiliyor | Aynı ihtiyaca iki kez para gidiyor |
| P4 | Kullanım sıklığı ile ödenen ücret karşılaştırılmıyor | Az kullanılan pahalı abonelik sürüyor |
| P5 | Daha uygun paket ya da öğrenci planı aramak zaman alıyor | Uygun seçenekler kaçırılıyor |
| P6 | Abonelikler bütçeyle birlikte izlenmiyor | Bütçe aşımı geç fark ediliyor |

## 3. Çözüm

Her sorun için uygulamada bir bölüm vardır:

| Bölüm | Sorun | Ne yapar? |
|---|---|---|
| Abonelik yönetimi | P1 | 247 hazır servisten seçerek ya da elle ekleme, düzenleme, dondurma ve silme |
| Ana sayfa ve analiz | P1 | Aylık toplam, yıllık tutar, kategori dağılımı ve aylık değişim |
| Takvim ve hatırlatmalar | P2 | Yaklaşan ödemeleri ve deneme süresinin bitişini gösterme |
| Benzer abonelik uyarısı | P3 | Benzer işe yarayan abonelikleri işaretleme |
| Kâr/zarar şeması | P4 | Aylık maliyeti kullanım sıklığıyla karşılaştırma |
| Yapay zekâ önerisi (Premium) | P5 | Daha uygun plan veya servis önerme |
| Bütçe takibi | P6 | Aylık bütçe belirleme ve aşımda uyarma |

Uygulama yalnızca dijital abonelikler için değildir. Kira, fatura, taksit ve spor salonu gibi düzenli ödemeler de eklenebilir. Ortak aboneliklerde kişi başına düşen tutar hesaplanır.

Abonem kullanıcı adına karar vermez ve aboneliği iptal etmez. Bilgiyi gösterir, kararı kullanıcıya bırakır.

## 4. Çözüm Mimarisi

```mermaid
flowchart TD
    A["Kullanıcı: telefon veya bilgisayar"] <--> B["Abonem: Next.js, Vercel"]
    B <--> C[("Veritabanı: PostgreSQL, Neon")]
    B <--> D["Yapay zekâ: Gemini"]
    E["Döviz kuru: Merkez Bankası"] --> B
    F["Zamanlanmış işler: kur, fiyat, hatırlatma"] --> B
```

| Katman | Kullanılan teknoloji | Görevi |
|---|---|---|
| Arayüz | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Telefon ve bilgisayar ekranları, gündüz ve gece teması |
| Sunucu | Next.js, Better Auth | Giriş, yetki kontrolü, kayıt işlemleri ve hesaplamalar |
| Veritabanı | PostgreSQL 17 (Neon), Prisma 7 | Kullanıcıları, abonelikleri ve ayarları saklama |
| Yapay zekâ | AI SDK 7, Gemini | Alternatif önerme, rapor yorumlama, soru yanıtlama |
| Zamanlanmış işler | Vercel Cron | Döviz kuru, katalog fiyatı ve hatırlatma güncellemeleri |
| Yayın | Vercel, GitHub | Kodu saklama ve siteyi SSL ile yayınlama |

**Hesaplamalar.** Toplamları yapay zekâ değil, testleri yazılmış normal kod hesaplar. Yıllık bir ödeme aylığa çevrilirken 12'ye bölünür. Kullanım başına maliyet, aylık tutarın o ayki kullanım sayısına bölünmesiyle bulunur. Döviz ile ödenen tutarlar Merkez Bankası kurlarıyla çevrilir.

**Yapay zekâ.** Yapay zekâdan yanıt alınamazsa uygulama durmaz, kurala dayalı öneri gösterir.

**Yönetici bölümü.** Yönetici katalog fiyatlarını günceller, kullanıcıya Premium verir veya geri alır. Normal kullanıcı bu sayfalara giremez.

## 5. Dört Temel İlke

1. **Güvenlik:** Şifreler düz yazı olarak saklanmaz. Kullanıcı yalnızca kendi kayıtlarını görür. Kart numarası istenmez, yalnızca karta verilen ad ve son kullanma tarihi tutulur. Gizli anahtarlar GitHub'a yüklenmez.
2. **Performans ve hız:** Hesaplamalar sunucuda yapılır, sık kullanılan veriler önbellekte tutulur.
3. **Kullanıcı deneyimi:** Abonelik üç adımda eklenir. Uygulama telefonda da kullanılır, 10 dili ve 18 para birimini destekler.
4. **Tasarım kalitesi:** Bordo, pastel mavi ve ekru renkler bütün sayfalarda ortaktır. Gece teması ve renk körü ayarı vardır.

## 6. Hedef Kitle

| Grup | İhtiyacı |
|---|---|
| Üniversite öğrencileri | Sınırlı bütçeyi korumak ve öğrenci planlarından haberdar olmak |
| Çalışanlar | Farklı kartlardan çıkan ödemeleri bir arada görmek |
| Aileler ve ev arkadaşları | Ortak ödemeleri bölüşmek |
| Serbest çalışanlar | Yazılım ve iş araçlarına giden parayı izlemek |

Birincil hedef kitle, birden fazla aboneliği olan ve bütçesini kontrol etmek isteyen genç yetişkinlerdir.

## 7. Geliştirme Süreci

Kod, Cursor'daki yapay zekâ editörüyle yazıldı. Uygulamanın fikri, özellikleri, renkleri ile ücretsiz ve Premium ayrımı öğrenci tarafından belirlendi.

1. Yol haritası 24 ayrı faz dosyasına bölündü.
2. Dört temel ilke için yapay zekâ kural dosyaları hazırlandı.
3. Her faz ayrı bir sohbette çalıştırıldı, böylece yapay zekâya gereksiz bilgi verilmedi.
4. Fazlar test edildi ve değişiklikler GitHub'a gönderildi.
5. Son fazda uygulama yayına alındı.

Yayından sonra kullanıcı ve yönetici senaryoları, arayüz ve güvenlik yeniden kontrol edildi. 401 birim testi ve 11 uçtan uca test geçti. Güvenlik taramasında kritik sorun çıkmadı, orta seviyedeki 7 sorun giderildi.

## 8. Kazanımlar

**Kullanıcı açısından**

- Bütün düzenli ödemeleri tek ekranda görür.
- Yenileme ve deneme bitiş tarihlerini önceden öğrenir.
- Az kullandığı ya da benzer aboneliklerini fark eder.
- Aboneliği sürdürme, değiştirme veya bırakma kararını rakamlara bakarak verir.

**Öğrenci açısından**

- Büyük bir işi küçük fazlara bölmeyi ve yapay zekâya açık görev vermeyi öğrendi.
- Arayüz, sunucu, veritabanı ve yapay zekânın birlikte çalıştığı bir sistem geliştirdi.
- GitHub ile sürüm takibi, test, güvenlik kontrolü ve yayına alma deneyimi kazandı.

## 9. Sınırlar ve Gelecek Çalışmalar

- Fiyatı doğrulanamayan planlar boş bırakıldı. Bu planlarda tutarı kullanıcı yazar.
- Ödeme altyapısı test ortamı için hazırlandı ve şu anda kapalıdır. Gerçek ödeme alınmaz.
- Banka hesabına bağlanma ve uygulama üzerinden abonelik iptali yoktur.
- Uygulama henüz telefon mağazalarında değildir, ana ekrana eklenerek kullanılır.

İleride eksik fiyatların tamamlanması ve bir mağaza uygulaması hazırlanması düşünülmektedir.

## 10. Sonuç

Abonem, dağınık duran düzenli ödemeleri görünür ve yönetilebilir hâle getirir. Kullanıcı yalnızca ne harcadığını değil, harcadığı paranın karşılığını alıp almadığını da görür.
