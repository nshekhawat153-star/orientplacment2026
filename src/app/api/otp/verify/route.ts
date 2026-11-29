import {
  GENERIC_SERVER_ERROR,
  buildLeadEmail,
  attemptsExhausted,
  cleanEmail,
  cleanField,
  devMode,
  getSecret,
  isTokenUsed,
  json,
  markTokenUsed,
  recordWrongAttempt,
  sendResendEmail,
  tokenHash,
  verifyToken,
} from "@/lib/otp";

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
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  const token = typeof body?.token === "string" ? body.token : "";
  const rawCandidate = typeof body?.candidateId === "string" ? body.candidateId.trim() : "";
  const candidateId = rawCandidate.slice(0, 120);

  if (!email || !name || !firm || !token || !/^\d{6}$/.test(code)) {
    return json({ ok: false, error: "invalid_request", message: "Please enter the 6-digit code." }, 400);
  }

  const secret = getSecret();
  const dev = devMode();
  const from = process.env.OTP_FROM_EMAIL;
  const notify = process.env.LEAD_NOTIFY_EMAIL || "justin@orionplacement.com";
  if (!secret || (!dev && (!process.env.RESEND_API_KEY || !from))) {
    return json({ ok: false, error: "server_error", message: GENERIC_SERVER_ERROR }, 500);
  }

  const hash = tokenHash(token);
  if (attemptsExhausted(hash)) {
    return json({ ok: false, error: "too_many_attempts", message: "Too many incorrect attempts. Please request a new code." }, 429);
  }
  if (isTokenUsed(hash)) {
    return json({ ok: false, error: "invalid", message: "That code has already been used. Please request a new one." }, 400);
  }

  const result = verifyToken(secret, token, email, code);
  if (result === "expired") {
    return json({ ok: false, error: "expired", message: "That code has expired. Please request a new one." }, 400);
  }
  if (result !== "ok") {
    recordWrongAttempt(hash);
    return json({ ok: false, error: "invalid", message: "That code doesn't look right. Please check and try again." }, 400);
  }

  const lead = { name, email, firm, candidateId };
  if (dev) {
    console.log(`[otp:dev] verified lead (email not sent): ${JSON.stringify(lead)}`);
  } else {
    const sent = await sendResendEmail(buildLeadEmail(from as string, notify, lead));
    if (!sent) {
      return json({ ok: false, error: "send_failed", message: "We couldn't complete that just now. Please try again." }, 502);
    }
  }
  markTokenUsed(hash);
  return json({ ok: true });
}
