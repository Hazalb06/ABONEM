# iyzico sandbox notları

Bu notlar yalnızca geliştirme içindir. Kart bilgisi uygulamada istenmez, gösterilmez ve saklanmaz. Ödeme iyzico Checkout Form sayfasında yapılır.

Sandbox anahtarları `.env` içindeki `IYZICO_API_KEY` ve `IYZICO_SECRET_KEY` alanlarına yazılır. Taban adres yalnızca `https://sandbox-api.iyzipay.com` olabilir; başka bir `IYZICO_BASE_URL` yazılırsa ödeme kapalı kalır.

Başarılı test kartı (iyzico dokümanı): `5528790000000008`. Son kullanma gelecek bir tarih, CVC üç hane. 3D Secure şifresi sandbox'ta `283126`.

Ödeme sonucu istemci parametresine değil, callback sonrası sunucunun iyzico retrieve çağrısına dayanır.
