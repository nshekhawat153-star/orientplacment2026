import {
  GENERIC_SERVER_ERROR,
  buildOtpEmail,
  checkAndRecordSend,
  cleanEmail,
  cleanField,
  clientIp,
  devMode,
  generateCode,
  getSecret,
  json,
  sendResendEmail,
  signToken,
} from "@/lib/otp";
import { orionMailConfigured, sendOrionMail } from "@/lib/orion-mail";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_request", message: "Invalid request." }, 400);
  }

  const email = cleanEmail(body?.email);
  const name = cleanField(body?.name);
  const firm = cleanField(body?.firm);
  if (!email) {
    return json({ ok: false, error: "invalid_email", message: "Please enter a valid email like name@yourfirm.com." }, 400);
  }
  if (!name) {
    return json({ ok: false, error: "invalid_name", message: "Please enter your name (up to 120 characters)." }, 400);
  }
  if (!firm) {
    return json({ ok: false, error: "invalid_firm", message: "Please enter your firm (up to 120 characters)." }, 400);
  }

  // Configuration checks happen before any code is generated.
  const secret = getSecret();
  const dev = devMode();
  const from = process.env.OTP_FROM_EMAIL;
  const viaOrion = orionMailConfigured();
  const viaResend = !!process.env.RESEND_API_KEY && !!from;
  if (!secret || (!dev && !viaOrion && !viaResend)) {
    return json({ ok: false, error: "server_error", message: GENERIC_SERVER_ERROR }, 500);
  }

  const limit = checkAndRecordSend(email, clientIp(request));
  if (!limit.ok) {
    return json(
      { ok: false, error: "rate_limited", message: "Please wait a moment before requesting another code.", retryAfter: limit.retryAfter },
      429,
      { "Retry-After": String(limit.retryAfter) }
    );
  }

  const code = generateCode();
  const token = signToken(secret, email, code);

  if (dev) {
    console.log(`[otp:dev] code for ${email}: ${code}`);
    return json({ ok: true, token, devCode: code });
  }

  // Orion's own mailbox first (Website API, from justin@orionplacement.com); Resend only if that fails
  const mail = buildOtpEmail(from || "", email, name, code);
  let sent = false;
  if (viaOrion) {
    const r = await sendOrionMail({ to: mail.to, subject: mail.subject, html: mail.html, text: mail.text });
    sent = r.ok;
    if (!r.ok && r.status === 429) {
      const wait = r.retryAfter ?? 60;
      return json(
        { ok: false, error: "rate_limited", message: "We've sent a few codes to this email already. Please try again in a few minutes.", retryAfter: wait },
        429,
        { "Retry-After": String(wait) }
      );
    }
  }
  if (!sent && viaResend) sent = await sendResendEmail(mail);
  if (!sent) {
    return json({ ok: false, error: "send_failed", message: "We couldn't send the code. Please try again." }, 502);
  }
  // Production: the code is never returned or logged.
  return json({ ok: true, token });
}
