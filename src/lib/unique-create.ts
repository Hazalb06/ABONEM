/** Prisma benzersiz kısıt ihlali (P2002). */
export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    String(error.code) === "P2002"
  );
}

/**
 * Önce oku, yoksa oluştur. İki istek aynı anda oluşturursa P2002 yutulur
 * ve mevcut kayıt yeniden okunur.
 */
export async function readOrCreateOnUniqueConflict<T>(options: {
  read: () => Promise<T | null>;
  create: () => Promise<T>;
}): Promise<T> {
  const existing = await options.read();
  if (existing) {
    return existing;
  }

  try {
    return await options.create();
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }

    const created = await options.read();
    if (!created) {
      throw error;
    }

    return created;
  }
}
