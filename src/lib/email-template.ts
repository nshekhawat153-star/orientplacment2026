/*
  Branded email wrapper for Orion Placement, same structure as the Breeze Painting emails
  (wrapEmail in websites/breezepaintingsc/src/lib/email-templates.ts): table layout, inline styles,
  brand header with a hosted logo, accent line, serif greeting, brand footer band, mobile rules.

  Colors come from docs/orion-placement-design-system.md (logo navy #001749, boardroom navy #0B1728,
  blue #1D4ED8, paper #FAF9F5). Georgia stands in for DM Serif Display, which email clients do not load.

  The logo must be reachable on the public internet. It is served from public/images/orion-logo.png on the
  live site. Set SITE_URL (no trailing slash) if the site is on another host, for example a preview domain.
*/

const NAVY = "#0B1728";
const NAVY_DEEP = "#08142A";
const BLUE = "#1D4ED8";
const PAPER = "#FAF9F5";
const INK = "#0F172A";
const MUTED = "#64748B";

const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace";

export const EMAIL_FONTS = { SANS, SERIF, MONO };
export const EMAIL_COLORS = { NAVY, NAVY_DEEP, BLUE, PAPER, INK, MUTED };

export function siteUrl(): string {
  return (process.env.SITE_URL || "https://www.orionplacement.com").trim().replace(/\/+$/, "");
}

/** Wraps already-escaped content HTML in the branded shell. `preheader` is the grey preview line inboxes show. */
export function wrapEmail(contentHtml: string, opts: { preheader?: string; eyebrow?: string } = {}): string {
  const base = siteUrl();
  const pre = opts.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;">${opts.preheader}${"&nbsp;&zwnj;".repeat(40)}</div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>Orion Placement</title>
  <style>
    @media only screen and (max-width: 520px) {
      .oe-pad { padding-left: 22px !important; padding-right: 22px !important; }
      .oe-code { font-size: 34px !important; letter-spacing: 6px !important; }
      .oe-h1 { font-size: 24px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${PAPER};font-family:${SANS};color:${INK};-webkit-text-size-adjust:100%;">
  ${pre}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${PAPER};padding:40px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border-radius:14px;overflow:hidden;box-shadow:0 6px 18px rgba(11,23,40,0.10);border-top:3px solid ${BLUE};">
          <tr>
            <td align="center" style="padding:30px 30px 26px;background-color:${NAVY};">
              <a href="${base}" target="_blank" style="text-decoration:none;display:inline-block;">
                <img src="${base}/images/orion-logo.png" alt="Orion Placement" width="64" height="61" style="display:block;margin:0 auto 12px;width:64px;height:auto;border:0;border-radius:50%;" />
              </a>
              <p style="margin:0;font-family:${SERIF};font-size:22px;line-height:1.2;color:#FFFFFF;letter-spacing:-0.01em;">Orion Placement</p>
              <p style="margin:8px 0 0;font-family:${MONO};font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#93B4F8;">${opts.eyebrow || "Legal, finance &amp; executive recruiting"}</p>
            </td>
          </tr>
          <tr>
            <td style="height:3px;background-color:${BLUE};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="oe-pad" style="padding:40px 40px 36px;font-family:${SANS};color:${INK};">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:26px 30px;background-color:${NAVY_DEEP};">
              <p style="margin:0 0 6px;font-family:${SANS};font-size:13px;font-weight:600;color:#FFFFFF;">Orion Placement LLC</p>
              <p style="margin:0 0 10px;font-family:${SANS};font-size:12px;line-height:1.6;color:#B6C2D9;">510 Southeast 5th Avenue, Unit 1513, Fort Lauderdale, FL 33301</p>
              <p style="margin:0;font-family:${SANS};font-size:12px;line-height:1.6;color:#B6C2D9;">
                Questions? Just reply to this email. We&rsquo;re happy to help. &nbsp;&bull;&nbsp;
                <a href="${base}" target="_blank" style="color:#93B4F8;text-decoration:none;font-weight:600;">orionplacement.com</a>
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
