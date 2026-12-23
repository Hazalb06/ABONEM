import { z } from "zod";

export const PRICE_MINOR_MIN = 0;
export const PRICE_MINOR_MAX = 100_000_000;

export const priceMinorSchema = z
  .number({ error: "Tutar kuruş cinsinden tam sayı olmalı." })
  .int("Tutar kuruş cinsinden tam sayı olmalı.")
  .min(PRICE_MINOR_MIN, "Tutar negatif olamaz.")
  .max(PRICE_MINOR_MAX, "Tutar izin verilen üst sınırı aşıyor.");

export const CATALOG_PRICE_NOTE =
  "Katalog fiyatları örnektir ve değişmiş olabilir.";
