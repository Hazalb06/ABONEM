export function reminderEmailHtml(options: {
  title: string;
  body: string;
  unsubscribeUrl: string;
}): string {
  const title = escapeHtml(options.title);
  const body = escapeHtml(options.body);
  const unsubscribeUrl = escapeHtml(options.unsubscribeUrl);

  return `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background:#f3ecdc;color:#2b1519;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3ecdc;padding:16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#fcf8ee;border-radius:12px;padding:24px;">
            <tr>
              <td>
                <p style="margin:0 0 8px;font-size:14px;color:#63524d;">Abonem</p>
                <h1 style="margin:0 0 12px;font-size:20px;line-height:1.4;">${title}</h1>
                <p style="margin:0 0 20px;font-size:16px;line-height:1.5;">${body}</p>
                <p style="margin:0;font-size:14px;line-height:1.5;">
                  <a href="${unsubscribeUrl}" style="color:#6e1a2e;">Bildirimleri kapat</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function reminderEmailText(options: {
  title: string;
  body: string;
  unsubscribeUrl: string;
}): string {
  return `${options.title}\n\n${options.body}\n\nBildirimleri kapat: ${options.unsubscribeUrl}\n`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
