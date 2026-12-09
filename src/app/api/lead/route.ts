import { MAX_BODY_BYTES, checkLeadRate, clientIp, originAllowed, parseLead, saveLead, tooFast } from "@/lib/lead";

const SERVER_ERROR = "Something went wrong on our end. Please try again shortly.";

const reply = (body: Record<string, unknown>, status = 200, headers?: Record<string, string>) =>
  Response.json(body, { status, headers });

/**
 * POST /api/lead  { kind, name, email, firm?, details, website (honeypot, must be empty), startedAt (ms) }
 * Order: size cap, JSON, Origin, honeypot, validation, time-on-form, rate limit, saveLead().
 * A honeypot hit answers 200 and sends nothing. Errors never include stack traces or secrets.
 */
export async function POST(request: Request) {
  try {
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_BODY_BYTES) {
      return reply({ ok: false, error: "too_large", message: "That request is too large." }, 413);
    }
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return reply({ ok: false, error: "too_large", message: "That request is too large." }, 413);
    }

    if (!originAllowed(request)) {
      return reply({ ok: false, error: "forbidden", message: "This request can't be accepted from here." }, 403);
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply({ ok: false, error: "invalid_request", message: "Invalid request." }, 400);
    }

    const parsed = parseLead(body);

    // Honeypot: bots fill the hidden field. Pretend it worked, send nothing.
    if (body && typeof body === "object" && !Array.isArray(body)) {
      const hp = (body as Record<string, unknown>).website;
      if (hp !== undefined && hp !== null && hp !== "") return reply({ ok: true, delivered: false, sent: false });
    }

    if (!parsed.ok) return reply({ ok: false, error: parsed.error, message: parsed.message }, parsed.status);

    if (tooFast(parsed.startedAt)) {
      return reply({ ok: false, error: "too_fast", message: "Please take a moment to check your details, then try again." }, 400);
    }

    const limit = checkLeadRate(clientIp(request), parsed.lead.email);
    if (!limit.ok) {
      return reply(
        { ok: false, error: "rate_limited", message: "We've had a lot of requests from you. Please try again in a little while.", retryAfter: limit.retryAfter },
        429,
        { "Retry-After": String(limit.retryAfter) },
      );
    }

    const { delivered, sent } = await saveLead({ ...parsed.lead, receivedAt: new Date().toISOString() });
    return reply({ ok: true, delivered, sent });
  } catch {
    return reply({ ok: false, error: "server_error", message: SERVER_ERROR }, 500);
  }
}
