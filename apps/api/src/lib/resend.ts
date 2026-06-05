import { Resend } from "resend";
import { env } from "./env";
import { logger } from "./logger";

/**
 * Lazy runtime initialization of Resend client.
 * Never initialized at build time—only at request time.
 * Prevents build failures when RESEND_API_KEY is missing.
 */
function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    logger.warn(
      "RESEND_API_KEY is missing. Email functionality will be skipped."
    );
    return null;
  }

  try {
    return new Resend(apiKey);
  } catch (error) {
    logger.error("Failed to initialize Resend client", error);
    return null;
  }
}

export async function sendWaitlistConfirmation(to: string, name: string) {
  const resend = getResendClient();

  if (!resend) {
    logger.warn("Skipping waitlist confirmation email (Resend unavailable)");
    return {
      success: false,
      skipped: true,
    };
  }

  try {
    return await resend.emails.send({
      from: env.RESEND_FROM,
      to,
      subject: "You're on the NERI waitlist",
      html: `<div style="font-family:Inter,Arial,sans-serif;background:#07111A;color:#E6EDF3;padding:32px;border-radius:12px">
      <h1 style="font-family:'Space Grotesk',sans-serif;color:#00D2C6;margin:0 0 12px">Welcome aboard, ${escapeHtml(name)}.</h1>
      <p style="line-height:1.6;color:#A8B3BD">You're now on the NERI Group Sports Analytics early-access list. We'll be in touch as Q1 2026 cohort slots open.</p>
      <p style="color:#A8B3BD">— The NERI Group team</p>
    </div>`,
    });
  } catch (error) {
    logger.error("Failed to send waitlist confirmation email", error);
    return {
      success: false,
      error,
    };
  }
}

export async function sendWelcomeEmailWithRank(
  to: string,
  name: string,
  rank: number,
  referralCode: string,
  sport: string
) {
  const resend = getResendClient();

  if (!resend) {
    logger.warn("Skipping welcome email with rank (Resend unavailable)");
    return {
      success: false,
      skipped: true,
    };
  }

  const referralUrl = `https://neri.group/?ref=${encodeURIComponent(referralCode)}`;

  try {
    return await resend.emails.send({
    from: env.RESEND_FROM,
    to,
    subject: "You're officially on the NERI waitlist",
    html: `<!DOCTYPE html>
<html style="margin:0;padding:0">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 0; background: #07111A; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #07111A; color: #E6EDF3; }
    .card { background: linear-gradient(135deg, rgba(0, 210, 198, 0.1) 0%, rgba(240, 100, 35, 0.05) 100%); border: 1px solid rgba(0, 210, 198, 0.2); border-radius: 16px; padding: 40px; }
    .header { text-align: center; margin-bottom: 32px; }
    .logo { font-size: 24px; font-weight: bold; color: #00D2C6; font-family: 'Space Grotesk', monospace; letter-spacing: 2px; margin-bottom: 24px; }
    h1 { font-family: 'Space Grotesk', monospace; font-size: 28px; font-weight: 600; color: #00D2C6; margin: 0 0 12px 0; letter-spacing: -0.5px; }
    .subtitle { color: #A8B3BD; font-size: 16px; margin: 0; line-height: 1.5; }
    .rank-box { background: rgba(0, 210, 198, 0.1); border: 2px solid #00D2C6; border-radius: 12px; padding: 24px; margin: 32px 0; text-align: center; }
    .rank-label { color: #A8B3BD; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .rank-number { font-size: 48px; font-weight: 700; color: #00D2C6; font-family: 'Space Grotesk', monospace; }
    .sport { color: #A8B3BD; font-size: 14px; margin-top: 16px; }
    .info-section { margin: 32px 0; }
    .info-label { color: #A8B3BD; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .info-value { background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px 16px; font-family: monospace; font-size: 14px; color: #E6EDF3; word-break: break-all; }
    .copy-hint { color: #A8B3BD; font-size: 12px; margin-top: 8px; font-style: italic; }
    .cta-section { margin: 32px 0; text-align: center; }
    .btn { display: inline-block; background: linear-gradient(90deg, #FF6B35 0%, #FF8C5A 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 14px; transition: transform 0.2s; }
    .btn:hover { transform: translateY(-2px); }
    .divider { height: 1px; background: rgba(255, 255, 255, 0.1); margin: 32px 0; }
    .footer { text-align: center; color: #A8B3BD; font-size: 12px; margin-top: 32px; }
    .footer p { margin: 8px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <div class="logo">NERI</div>
        <h1>You're in.</h1>
        <p class="subtitle">Welcome to the NERI Group Sports Analytics waitlist</p>
      </div>

      <div class="rank-box">
        <div class="rank-label">Your Waitlist Position</div>
        <div class="rank-number">#${rank}</div>
        <div class="sport">Interested in ${escapeHtml(sport)}</div>
      </div>

      <div class="info-section">
        <div class="info-label">Your Referral Code</div>
        <div class="info-value">${referralCode}</div>
        <div class="copy-hint">Share this code with friends to move up the waitlist</div>
      </div>

      <div class="cta-section">
        <a href="${referralUrl}" class="btn">Share Your Referral Link</a>
      </div>

      <div class="divider"></div>

      <p style="color: #A8B3BD; line-height: 1.6; margin: 0;">
        We're building the next generation of sports intelligence. The Q1 2026 cohort is limited, and early members will get:
      </p>
      <ul style="color: #A8B3BD; margin: 16px 0; padding-left: 20px;">
        <li>Priority access to the platform</li>
        <li>Founding member pricing</li>
        <li>Direct input into the product roadmap</li>
      </ul>

      <p style="color: #A8B3BD; margin: 24px 0 0 0;">
        We'll reach out soon with next steps.
      </p>

      <div class="footer">
        <p>© 2026 NERI Group Sports Analytics. All rights reserved.</p>
        <p>You received this email because you joined our waitlist.</p>
      </div>
    </div>
  </div>
</body>
</html>`,
    });
  } catch (error) {
    logger.error("Failed to send welcome email with rank", error);
    return {
      success: false,
      error,
    };
  }
}

export async function sendInternalLeadNotification(payload: Record<string, unknown>) {
  const resend = getResendClient();

  if (!resend) {
    logger.warn("Skipping internal lead notification email (Resend unavailable)");
    return {
      success: false,
      skipped: true,
    };
  }

  try {
    return await resend.emails.send({
      from: env.RESEND_FROM,
      to: env.INTERNAL_NOTIFY_EMAIL,
      subject: `New lead: ${String(payload.email ?? "unknown")}`,
      html: `<pre style="font-family:ui-monospace,monospace;background:#0b0f14;color:#e6edf3;padding:16px;border-radius:8px">${escapeHtml(JSON.stringify(payload, null, 2))}</pre>`,
    });
  } catch (error) {
    logger.error("Failed to send internal lead notification", error);
    return {
      success: false,
      error,
    };
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
