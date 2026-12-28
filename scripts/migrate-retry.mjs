const CONNECTION_ERRORS = [
  "P1001",
  "P1002",
  "P1017",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ENOTFOUND",
  "Can't reach database server",
  "Connection terminated",
  "timeout exceeded when trying to connect",
];

/** @param {string} output */
export function isConnectionError(output) {
  return CONNECTION_ERRORS.some((code) => output.includes(code));
}

/**
 * Veritabanı uykudaysa bağlantı hatalarında yeniden dener.
 * @param {{
 *   run: () => Promise<{ ok: boolean, output: string }>,
 *   sleep?: (ms: number) => Promise<void>,
 *   log?: (message: string) => void,
 *   delaysMs?: number[],
 * }} options
 * @returns {Promise<boolean>}
 */
export async function runWithRetry({
  run,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  log = console.log,
  delaysMs = [5_000, 10_000, 20_000],
}) {
  for (let attempt = 0; ; attempt += 1) {
    const result = await run();
    if (result.ok) return true;
    const delay = delaysMs[attempt];
    if (delay === undefined || !isConnectionError(result.output)) return false;
    log(
      `Veritabanına ulaşılamadı, ${delay / 1000} sn sonra yeniden denenecek (${attempt + 1}/${delaysMs.length}).`,
    );
    await sleep(delay);
  }
}
