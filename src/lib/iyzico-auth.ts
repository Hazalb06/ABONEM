import { createHmac } from "node:crypto";

/** iyzico IYZWSv2: HMACSHA256(randomKey + uri.path + body, secretKey) hex. */
export function iyzicoAuthorizationHeader(input: {
  apiKey: string;
  secretKey: string;
  randomKey: string;
  uriPath: string;
  body: string;
}): string {
  const payload = `${input.randomKey}${input.uriPath}${input.body}`;
  const signature = createHmac("sha256", input.secretKey)
    .update(payload)
    .digest("hex");
  const authorization = `apiKey:${input.apiKey}&randomKey:${input.randomKey}&signature:${signature}`;
  return `IYZWSv2 ${Buffer.from(authorization, "utf8").toString("base64")}`;
}
