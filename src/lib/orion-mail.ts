/*
  Server-only: sends an email from Orion Placement's own mailbox through the Website API
  (POST /website-api/v1/emails/send, docs section 7). The mail goes out from justin@orionplacement.com
  and shows in the Orion Mail Sent folder.

  WEBSITE_API_KEY is a server-only variable (never NEXT_PUBLIC_). Never import this file from a client component.
*/

export type OrionMail = { to: string; subject: string; html: string; text?: string };
export type OrionMailResult =
  | { ok: true; from: string }
  | { ok: false; status: number; error: string; retryAfter?: number }; // status 0 = not configured or unreachable

const T_SEND = 15_000;

function baseUrl(): string {
  const raw = (process.env.ORION_API_URL || process.env.NEXT_PUBLIC_ORION_API_URL || "").trim().replace(/\/+$/, "");
  return raw.replace(/\/website-api\/v1$/, "");
}

/** True when the Website API mail sender can be used (key and base URL are set). */
export const orionMailConfigured = () => !!process.env.WEBSITE_API_KEY && !!baseUrl();

export async function sendOrionMail(mail: OrionMail): Promise<OrionMailResult> {
  const key = process.env.WEBSITE_API_KEY;
  const base = baseUrl();
  if (!key || !base) return { ok: false, status: 0, error: "not_configured" };
  try {
    const res = await fetch(`${base}/website-api/v1/emails/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Website-Key": key },
      body: JSON.stringify({ to: mail.to, subject: mail.subject, html: mail.html, text: mail.text }),
      signal: AbortSignal.timeout(T_SEND),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { sent?: boolean; from?: string; error?: string; retry_after_seconds?: number };
    if (res.ok && data.sent) return { ok: true, from: data.from || "" };
    const ra = Number(data.retry_after_seconds ?? res.headers.get("Retry-After"));
    // Status and error code only: never the key, the code or the address
    console.error(`[mail] Website API did not send the email (HTTP ${res.status}) ${data.error ?? ""}`);
    return { ok: false, status: res.status, error: data.error || "send_failed", retryAfter: Number.isFinite(ra) && ra > 0 ? ra : undefined };
  } catch (err) {
    console.error("[mail] Could not reach the Website API:", err instanceof Error ? err.message : err);
    return { ok: false, status: 0, error: "unreachable" };
  }
}
