import { Client } from "pg";

/** Yalnızca E2E veritabanına bağlanır; başka veritabanına dokunmaz. */
function e2eDatabaseUrl(): string {
  const explicit =
    process.env.E2E_DATABASE_URL ??
    (process.env.CI ? process.env.DATABASE_URL : undefined);
  const source = explicit ?? process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!source) {
    throw new Error("E2E için veritabanı adresi yok.");
  }
  const url = new URL(source);
  if (!explicit) {
    url.pathname = "/abonem_e2e";
  }
  if (!url.pathname.endsWith("_e2e")) {
    throw new Error("Bu işlem yalnızca E2E veritabanında çalışır.");
  }
  return url.toString();
}

export async function makeE2eAdmin(email: string): Promise<void> {
  const client = new Client({ connectionString: e2eDatabaseUrl() });
  await client.connect();
  try {
    const result = await client.query(
      `UPDATE "user" SET role = 'ADMIN' WHERE email = $1`,
      [email],
    );
    if (result.rowCount !== 1) {
      throw new Error("E2E yöneticisi bulunamadı.");
    }
  } finally {
    await client.end();
  }
}
