import { existsSync } from "node:fs";

if (process.env.SKIP_ENV_VALIDATION === "true") {
  process.exit(0);
}

if (!existsSync(".env")) {
  console.error(
    "Ortam dosyası bulunamadı. .env.example dosyasını .env olarak kopyala, değerleri doldur ve komutu yeniden çalıştır.",
  );
  process.exit(1);
}
