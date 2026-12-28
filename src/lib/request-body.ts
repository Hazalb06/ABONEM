export const MAX_JSON_BODY_BYTES = 16_384;

export function jsonBodyTooLarge(request: Request): boolean {
  const raw = request.headers.get("content-length");
  if (!raw) {
    return false;
  }

  const length = Number(raw);
  return Number.isFinite(length) && length > MAX_JSON_BODY_BYTES;
}
