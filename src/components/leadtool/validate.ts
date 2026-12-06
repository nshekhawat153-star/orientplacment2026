export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const MAX_NAME = 120;

export type Contact = { name: string; email: string; firm: string };

export function validateContact(c: Contact, opts: { emailLabel: string; showFirm: boolean }): Record<string, string> {
  const e: Record<string, string> = {};
  const name = c.name.trim();
  if (!name) e.name = "Please enter your name.";
  else if (name.length > MAX_NAME) e.name = `Please keep your name under ${MAX_NAME} characters.`;
  const email = c.email.trim();
  if (!email) e.email = `Please enter your ${opts.emailLabel.toLowerCase()}.`;
  else if (email.length > 254 || !EMAIL_RE.test(email)) e.email = "That email doesn't look right. It should look like name@yourfirm.com.";
  if (opts.showFirm && c.firm.trim().length > MAX_NAME) e.firm = `Please keep the firm name under ${MAX_NAME} characters.`;
  return e;
}

/** Returns the value only when it is one of the allowed options (used for ?role=&city= prefill). */
export function pickParam(value: string | null | undefined, allowed: readonly string[]): string {
  return value && allowed.includes(value) ? value : "";
}
