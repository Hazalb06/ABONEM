<div align="center">

# T.C. BARTIN ÜNİVERSİTESİ
## BARTIN MESLEK YÜKSEKOKULU
### ELEKTRONİK VE OTOMASYON BÖLÜMÜ

**Yapay Zekâ Destekli Yazılım Geliştirme Süreçleri**

<br>

# FİNAL PROJE DOSYASI
## A BÖLÜMÜ — PROJE DOSYASI HAZIR MI?

### Abonelik Takipçisi
#### Abonelik ve Harcama Yönetimi Uygulaması

**2026–2027 Eğitim-Öğretim Yılı**

</div>

---

## Proje künyesi

| Alan | Bilgi |
|---|---|
| Projenin adı | Abonelik Takipçisi — Abonelik ve Harcama Yönetimi |
| Projenin konusu | Dijital abonelikleri tek merkezde kaydetme, yenileme ve kullanım sıklığını izleme, harcamaları dönemsel olarak analiz etme |
| Projenin amacı | Kullanıcının aboneliklerine ne kadar harcadığını görmesini ve abonelikleri sürdürme, iptal etmeyi değerlendirme ya da alternatif plana geçme kararlarını açıklanabilir maliyet-fayda bilgisiyle vermesini sağlamak |
| Öğrenci adı soyadı | **Öğrenci tarafından eklenecek** |
| Öğrenci numarası | **Öğrenci tarafından eklenecek** |
| Danışman öğretim elemanı | **Danışman adı eklenecek** |
| Kullanılan temel teknolojiler | **2. fazda seçilecek; ürün geliştirilirken sürüm bilgileri doğrulanıp eklenecek** |
| Canlı sunucu / demo adresi | **Uygulama yayınlandığında eklenecek** |
| GitHub kaynak kod bağlantısı | [https://github.com/Hazalb06/ABONEM](https://github.com/Hazalb06/ABONEM) |
| Proje çalışma planı | 20 faz ve haftalık danışman kontrolü |

> Bu dosya, paylaşılan final proje şablonunun **A: “Proje dosyası hazır mı?”** kontrol maddesi için hazırlanmıştır. Öğrenci numarası, öğrenci adı ve danışman adı verilmediği için bu kişisel alanlar boş bırakılmıştır. Henüz geliştirilmemiş teknoloji ve demo bilgileri gerçekmiş gibi yazılmamıştır.

## 1. Proje özeti

Abonelik Takipçisi; yayın, müzik, depolama, üretkenlik ve benzeri hizmetlerdeki abonelikleri bir arada izlemeye yarayan bir uygulamadır. Kullanıcı abonelik ücretini, ödeme dönemini, para birimini, yenileme tarihini ve ne sıklıkla kullandığını kaydeder. Uygulama aylık/yıllık tahmini giderleri, yaklaşan yenilemeleri ve abonelik başına kullanım maliyetini gösterir.

Premium bölümünde yapay zekâ, uygun olduğu doğrulanabilen daha hesaplı planları ve senaryoları karşılaştırır. Öneriler fiyat kaynağı ve kontrol tarihiyle sunulur; tasarruf hesabı varsayımları gösterilir. Kullanıcıya devam etme, iptal etmeyi değerlendirme, kendi hesabına geçme veya başka planı inceleme konusunda karar desteği verilir. Uygulama kullanıcının adına ödeme ya da iptal işlemi gerçekleştirmez.

### Temel özellik hedefleri

- Abonelikleri ve ödeme sorumluluğunu tek yerde kaydetme.
- Aylık/yıllık toplam harcamayı ve kategori dağılımını görme.
- Yenileme ve deneme süresi bitişlerini takip etme.
- Kullanım sıklığına göre abonelik başına yaklaşık maliyeti değerlendirme.
- Sürdürme, iptal etmeyi değerlendirme, kendi hesabına geçme ve alternatif planları kıyaslama.
- Premium AI analizinde seçenekleri, fiyat tarihini, kaynakları ve hesap varsayımlarını açıklama.

## 2. Proje klasör hiyerarşisi

```text
ABONEM/
├── A_PROJE_DOSYASI.md          # Bu belge: şablonun A kontrol maddesi
├── README.md                   # Projenin ana tanıtımı ve hızlı erişim
├── .gitignore                  # Gizli/üretilen dosyaları depoya eklememe kuralları
├── app/                         # Uygulama kaynak kodu (geliştirme başlayınca)
├── tests/                       # Otomatik testler (geliştirme başlayınca)
├── infra/                       # Ortam ve yayın yapılandırmaları (gerektiğinde)
└── docs/
    ├── 00-baslangic/            # Ana proje promptu ve karar kayıtları
    ├── 01-proje-dosyasi/        # Kapak ve proje makalesi
    ├── 02-yol-haritasi/         # 20 fazlık yol haritası
    ├── 03-haftalik-takip/       # Danışman kontrolü ve haftalık imzalar
    ├── 04-degerlendirme/        # Şablondaki A–F değerlendirme maddeleri
    ├── 05-github/               # Depo bağlantısı ve GitHub kullanım notları
    ├── 06-mimari/               # Teknoloji, mimari ve veri modeli kararları
    ├── 07-test/                 # Test planı ve test sonuçları
    ├── 08-guvenlik/             # Güvenlik ve mahremiyet ilkeleri
    ├── 09-kullanim/              # Kurulum ve kullanıcı kılavuzu
    ├── 10-yayin/                # Production ve canlı yayın yönergeleri
    └── fazlar/                   # Faz 01–20 için ayrı TODO/teslim kayıtları
```

## 3. Dokümantasyon yapısı

| Belge | İçerik ve amacı |
|---|---|
| `README.md` | Ürün tanımı, klasör haritası, hızlı erişim, kapsam ve depo bilgisi |
| `docs/00-baslangic/PROJE_PROMPTU.md` | Yeni faz sohbetlerinde kullanılacak kaydedilmiş ana prompt ve ortak kurallar |
| `docs/01-proje-dosyasi/KAPAK.md` | Final rapor kapağı ve proje künyesi |
| `docs/01-proje-dosyasi/PROJE_MAKALESI.md` | Problem, amaç, hedef kullanıcı, kapsam, hesaplama yaklaşımı ve riskler |
| `docs/02-yol-haritasi/ROADMAP.md` | 20 fazın hedefleri, teslimleri ve A–F kontrol kapılarıyla eşlemesi |
| `docs/03-haftalik-takip/IMZA_CIZELGESI.md` | Her hafta çıktı, danışman notu, tarih ve imza alanı |
| `docs/04-degerlendirme/A_F_KONTROL_LISTESI.md` | Danışmanın A–F değerlendirme maddelerinin izlenmesi |
| `docs/05-github/GITHUB_BAGLANTISI.md` | Depo adresi ve GitHub’a çalışma gönderme yönergesi |
| `docs/06-mimari/README.md` | Teknoloji ve sistem mimarisi karar belgelerinin planı |
| `docs/07-test/TEST_PLANI.md` | Hesaplama, uç durum, erişim ve yayın doğrulaması planı |
| `docs/08-guvenlik/README.md` | Başlangıç güvenlik ve mahremiyet ilkeleri |
| `docs/09-kullanim/README.md` | Kurulum, kullanıcı kılavuzu ve demo belgeleri planı |
| `docs/10-yayin/README.md` | SSL, ortam değişkenleri, yedekleme ve canlı yayın kayıtları |
| `docs/fazlar/FAZ-01.md` … `FAZ-20.md` | Her fazın ayrı hedef, yapılacaklar, doğrulama ve danışman imza kaydı |

## 4. GitHub bağlantısı ve dosya paylaşımı

- **GitHub hesabı:** `Hazalb06`
- **Proje deposu:** [Hazalb06/ABONEM](https://github.com/Hazalb06/ABONEM)
- **Kaynak kod depo adresi:** `https://github.com/Hazalb06/ABONEM.git`
- **Depo durumu:** Bu A belgesi hazırlanırken depo boştu; bu belge ilk proje dosyası olarak eklenecektir.
- **Görünürlük:** Depo herkese açıktır; depoya eklenen dosyalar GitHub ziyaretçileri tarafından görülebilir.

Fazlar tamamlandıkça ilgili kaynak kod ve dokümantasyon aynı depoda anlamlı commit’lerle güncellenecektir. Gerçek kullanıcı verileri, parolalar, API anahtarları ve `.env` dosyaları depoya eklenmez.

## 5. A kontrol maddesi

| Şablonun A sorusu | Hazırlanan kanıt | Durum |
|---|---|---|
| Kapak sayfası hazır mı? | Bu dosyanın proje künyesi ve [kapak taslağı](docs/01-proje-dosyasi/KAPAK.md) | Hazır; öğrenci ve danışman bilgileri öğrenci tarafından tamamlanacak |
| Klasör hiyerarşisi hazır mı? | Bu dosyanın 2. bölümü ve depo dizinleri | Hazır |
| GitHub bağlantısı eklendi mi? | [Hazalb06/ABONEM](https://github.com/Hazalb06/ABONEM) | Bağlantı hazır; belge GitHub’a eklenince kanıtlanmış olacak |
| Dokümantasyon yapısı eksiksiz mi? | Bu dosyanın 3. bölümü ve `docs/` altındaki başlangıç belgeleri | İskelet ve başlangıç belgeleri hazır; uygulama ilerledikçe teknik içerik doldurulacak |

**Danışman kontrolü:** ______________________________  
**Tarih:** ____________________  
**İmza:** ____________________

---

## Bu A dosyasının kapsamı

Bu teslim proje dosyasının başlangıç paketini hazırlar; uygulama kodu ve canlı demo henüz geliştirilmiş değildir. 20 fazın ayrıntıları, haftalık imza takibi ve A–F değerlendirme kontrol listesi depo içindeki `docs/` belgelerinde bulunur.
