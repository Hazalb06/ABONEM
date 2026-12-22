import "server-only";

type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
};

export async function sendAppEmail({
  to,
  subject,
  text,
}: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
    }),
  });

  if (!response.ok) {
    throw new Error("E-posta gönderilemedi.");
  }
}
