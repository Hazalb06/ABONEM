/** Paylaşım önizlemesi için sitenin kök adresi. */
export function metadataBaseUrl(
  appUrl: string | undefined = process.env.NEXT_PUBLIC_APP_URL,
): URL {
  const trimmed = appUrl?.trim();
  if (trimmed) {
    try {
      return new URL(trimmed);
    } catch {
      // Geçersiz adres yerelde varsayılana düşer.
    }
  }
  return new URL("http://localhost:3000");
}
