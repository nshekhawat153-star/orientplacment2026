export type LeadPayload = {
  kind: "salary" | "kit" | "kit-request" | "post" | "hire-from";
  name: string;
  email: string;
  firm?: string;
  details: Record<string, string | number>;
  website: string; // honeypot, must stay empty
  startedAt: number; // when the form was shown (ms since epoch)
};

export type LeadOutcome =
  | { status: "sent"; delivered: boolean; emailed: boolean } // emailed: the resource itself reached the visitor's inbox
  | { status: "rejected"; message: string } // the server rejected the input (HTTP 400): ask the visitor to fix it
  | { status: "unavailable" }; // network error, timeout, rate limit, server error: show the result anyway

/** Posts the lead. Never throws. Results are shown for every outcome except "rejected". */
export async function submitLead(payload: LeadPayload): Promise<LeadOutcome> {
  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000), // the server sends the resource email before it answers
    });
    let data: { ok?: boolean; delivered?: boolean; sent?: boolean; message?: string } = {};
    try {
      data = await res.json();
    } catch {}
    if (res.ok && data.ok) return { status: "sent", delivered: !!data.delivered, emailed: !!data.sent };
    if (res.status === 400 && data.message) return { status: "rejected", message: data.message };
    console.warn(`[lead] could not record the request (HTTP ${res.status}); showing the result anyway`);
    return { status: "unavailable" };
  } catch (err) {
    console.warn("[lead] could not reach /api/lead; showing the result anyway", err instanceof Error ? err.message : err);
    return { status: "unavailable" };
  }
}
