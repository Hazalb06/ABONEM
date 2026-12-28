import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";

import {
  AUTH_IP_RESET_LIMIT,
  AUTH_IP_SIGN_IN_LIMIT,
  AUTH_IP_SIGN_UP_LIMIT,
  consumeMemoryRateLimit,
} from "@/lib/rate-limit";
import { normalizeEmail, passwordIssues } from "@/lib/auth-rules";
import { REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN } from "@/lib/email-verification";
import { appUsesHttps } from "@/lib/security-headers";
import { readInviteCodeFromCookieHeader } from "@/lib/invite";
import { getPrismaClient } from "@/server/db";
import { sendAppEmail } from "@/server/email";
import { getT } from "@/server/i18n";
import { consumeRateLimit } from "@/server/rate-limit";
import {
  attachInviteFromCode,
  ensureInviteCode,
  grantInviteRewardIfEligible,
} from "@/server/invite";

const PERSISTENT_AUTH_PATHS = [
  "/sign-in",
  "/sign-up",
  "/request-password-reset",
  "/send-verification-email",
  "/change-password",
  "/reset-password",
  "/delete-user",
  "/verify-password",
];

function readSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }

  if (process.env.SKIP_ENV_VALIDATION === "true") {
    return "ci-build-placeholder-secret-not-for-prod";
  }

  throw new Error("Kimlik doğrulama anahtarı tanımlı değil.");
}

function googleProvider() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {};
  }

  return {
    google: {
      clientId,
      clientSecret,
    },
  };
}

function appUrl(): string {
  return (
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  );
}

export const auth = betterAuth({
  appName: "Abonem",
  secret: readSecret(),
  baseURL: appUrl(),
  trustedOrigins: [appUrl()],
  // Hesap silme ve profil güncelleme yalnızca sunucu işlemlerinden yapılır.
  disabledPaths: ["/delete-user", "/verify-password", "/update-user"],
  database: prismaAdapter(getPrismaClient(), {
    provider: "postgresql",
    transaction: true,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: REQUIRE_EMAIL_VERIFICATION_TO_SIGN_IN,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const t = await getT();
      await sendAppEmail({
        to: user.email,
        subject: t("Abonem şifre sıfırlama"),
        text: `${t("Şifreni sıfırlamak için bu bağlantıyı aç:")} ${url}\n\n${t("Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.")}`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const t = await getT();
      await sendAppEmail({
        to: user.email,
        subject: t("Abonem e-posta doğrulama"),
        text: `${t("E-postanı doğrulamak için bu bağlantıyı aç:")} ${url}\n\n${t("Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.")}`,
      });
    },
    afterEmailVerification: async (user) => {
      await grantInviteRewardIfEligible(user.id);
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user, context) => {
          await ensureInviteCode(user.id);
          const cookieHeader =
            context?.request?.headers.get("cookie") ??
            context?.headers?.get("cookie") ??
            null;
          await attachInviteFromCode({
            inviteeId: user.id,
            code: readInviteCodeFromCookieHeader(cookieHeader),
          });
        },
      },
    },
  },
  socialProviders: googleProvider(),
  user: {
    deleteUser: {
      enabled: true,
    },
  },
  rateLimit: {
    enabled: true,
    customStorage: {
      consume: async (key, rule) => {
        const windowMs = rule.window * 1000;
        // Hassas uçlar kalıcı sayılır; oturum okuma gibi sık istekler bellekte kalır.
        const allowed = PERSISTENT_AUTH_PATHS.some((path) => key.includes(path))
          ? await consumeRateLimit(`auth:${key}`, rule.max, windowMs)
          : consumeMemoryRateLimit(`auth:${key}`, rule.max, windowMs);
        return { allowed, retryAfter: allowed ? null : rule.window };
      },
    },
    window: 60,
    max: 100,
    // IP başına üst sınır; hesap başına dar sınır api/auth rotasındadır.
    customRules: {
      "/sign-in/email": { window: 60, max: AUTH_IP_SIGN_IN_LIMIT.max },
      "/sign-up/email": { window: 60, max: AUTH_IP_SIGN_UP_LIMIT.max },
      "/request-password-reset": {
        window: 3600,
        max: AUTH_IP_RESET_LIMIT.max,
      },
      "/send-verification-email": { window: 3600, max: 3 },
    },
  },
  advanced: {
    database: {
      joins: true,
    },
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: appUsesHttps(),
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = ctx.body as
        | {
            email?: unknown;
            name?: unknown;
            image?: unknown;
            password?: unknown;
            newPassword?: unknown;
            role?: unknown;
            plan?: unknown;
          }
        | undefined;

      if (!body) {
        return;
      }

      if (body.role !== undefined || body.plan !== undefined) {
        throw new APIError("BAD_REQUEST", {
          message: "Bu bilgi değiştirilemez.",
        });
      }

      if (ctx.path === "/sign-up/email") {
        if (typeof body.name !== "string" || body.name.trim().length > 80) {
          throw new APIError("BAD_REQUEST", {
            message: "Ad en fazla 80 karakter olabilir.",
          });
        }
        if (body.image !== undefined) {
          throw new APIError("BAD_REQUEST", {
            message: "Bu bilgi değiştirilemez.",
          });
        }
      }

      if (typeof body.email === "string") {
        body.email = normalizeEmail(body.email);
      }

      const passwordCandidate =
        ctx.path === "/sign-up/email"
          ? body.password
          : ctx.path === "/reset-password" || ctx.path === "/change-password"
            ? body.newPassword
            : undefined;

      if (typeof passwordCandidate === "string") {
        const issues = passwordIssues(passwordCandidate);
        if (issues.length > 0) {
          throw new APIError("BAD_REQUEST", {
            message: issues[0],
          });
        }
      }
    }),
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
