import "server-only";

import { randomBytes } from "node:crypto";

import { iyzicoAuthorizationHeader } from "@/lib/iyzico-auth";
import {
  iyzicoAmountToMinor,
  isAllowedPaymentPageUrl,
  minorToIyzicoAmount,
  resolveIyzicoBaseUrl,
} from "@/lib/premium";

const INITIALIZE_PATH = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
const RETRIEVE_PATH = "/payment/iyzipos/checkoutform/auth/ecom/detail";

export type IyzicoBuyer = {
  id: string;
  name: string;
  surname: string;
  email: string;
  ip: string;
  registrationDate: string;
};

type IyzicoConfig = {
  apiKey: string;
  secretKey: string;
  baseUrl: string;
};

function readConfig(): IyzicoConfig | null {
  const apiKey = process.env.IYZICO_API_KEY?.trim() ?? "";
  const secretKey = process.env.IYZICO_SECRET_KEY?.trim() ?? "";
  const baseUrl = resolveIyzicoBaseUrl(process.env.IYZICO_BASE_URL);

  if (!apiKey || !secretKey || !baseUrl) {
    return null;
  }

  return { apiKey, secretKey, baseUrl };
}

export function hasIyzicoKeys(): boolean {
  return readConfig() !== null;
}

export function isDemoMode(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return process.env.DEMO_MODE === "true";
}

export function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim() ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

async function iyzicoPost(
  path: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const config = readConfig();
  if (!config) {
    throw new Error("iyzico anahtarı yok");
  }

  const body = JSON.stringify(payload);
  const randomKey = `${Date.now()}${randomBytes(8).toString("hex")}`;
  const response = await fetch(`${config.baseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: iyzicoAuthorizationHeader({
        apiKey: config.apiKey,
        secretKey: config.secretKey,
        randomKey,
        uriPath: path,
        body,
      }),
      "Content-Type": "application/json",
      "x-iyzi-rnd": randomKey,
    },
    body,
    cache: "no-store",
  });

  const json: unknown = await response.json();
  if (!json || typeof json !== "object") {
    throw new Error("iyzico yanıtı okunamadı");
  }

  return json as Record<string, unknown>;
}

export async function initializeCheckoutForm(input: {
  conversationId: string;
  amountMinor: number;
  callbackUrl: string;
  basketId: string;
  buyer: IyzicoBuyer;
  itemName: string;
}): Promise<{ token: string; paymentPageUrl: string }> {
  const price = minorToIyzicoAmount(input.amountMinor);
  const contactName = `${input.buyer.name} ${input.buyer.surname}`.trim();
  const address = {
    contactName,
    city: "Istanbul",
    country: "Turkey",
    address: "Dijital teslimat",
    zipCode: "34000",
  };

  const result = await iyzicoPost(INITIALIZE_PATH, {
    locale: "tr",
    conversationId: input.conversationId,
    price,
    paidPrice: price,
    currency: "TRY",
    basketId: input.basketId,
    paymentGroup: "SUBSCRIPTION",
    callbackUrl: input.callbackUrl,
    enabledInstallments: [1],
    buyer: {
      id: input.buyer.id,
      name: input.buyer.name,
      surname: input.buyer.surname,
      identityNumber: "11111111111",
      email: input.buyer.email,
      gsmNumber: "+905350000000",
      registrationDate: input.buyer.registrationDate,
      lastLoginDate: input.buyer.registrationDate,
      registrationAddress: address.address,
      city: address.city,
      country: address.country,
      zipCode: address.zipCode,
      ip: input.buyer.ip,
    },
    billingAddress: address,
    basketItems: [
      {
        id: input.basketId,
        name: input.itemName,
        category1: "Premium",
        itemType: "VIRTUAL",
        price,
      },
    ],
  });

  const token = typeof result.token === "string" ? result.token : "";
  const paymentPageUrl =
    typeof result.paymentPageUrl === "string" ? result.paymentPageUrl : "";

  if (
    result.status !== "success" ||
    !token ||
    !isAllowedPaymentPageUrl(paymentPageUrl)
  ) {
    throw new Error("iyzico formu açılamadı");
  }

  return { token, paymentPageUrl };
}

export type RetrievedPayment = {
  ok: boolean;
  conversationId: string | null;
  paymentId: string | null;
  paidMinor: number | null;
  paymentStatus: string | null;
};

export async function retrieveCheckoutForm(input: {
  token: string;
  conversationId: string;
}): Promise<RetrievedPayment> {
  const result = await iyzicoPost(RETRIEVE_PATH, {
    locale: "tr",
    conversationId: input.conversationId,
    token: input.token,
  });

  const paymentStatus =
    typeof result.paymentStatus === "string" ? result.paymentStatus : null;
  const fraudStatus =
    typeof result.fraudStatus === "number" ? result.fraudStatus : null;
  const paidMinor = iyzicoAmountToMinor(result.paidPrice);
  const paymentId =
    typeof result.paymentId === "string"
      ? result.paymentId
      : typeof result.paymentId === "number"
        ? String(result.paymentId)
        : null;
  const conversationId =
    typeof result.conversationId === "string" ? result.conversationId : null;

  const ok =
    result.status === "success" &&
    paymentStatus === "SUCCESS" &&
    fraudStatus === 1 &&
    Boolean(paymentId) &&
    paidMinor !== null;

  return {
    ok,
    conversationId,
    paymentId,
    paidMinor,
    paymentStatus,
  };
}
