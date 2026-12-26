declare module "web-push" {
  export class WebPushError extends Error {
    statusCode: number;
  }

  export function setVapidDetails(
    subject: string,
    publicKey: string,
    privateKey: string,
  ): void;

  export function sendNotification(
    subscription: {
      endpoint: string;
      keys: { p256dh: string; auth: string };
    },
    payload?: string,
    options?: { timeout?: number; TTL?: number; urgency?: string },
  ): Promise<unknown>;
}
