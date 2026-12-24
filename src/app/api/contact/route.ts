import { NextResponse } from "next/server";
import { getResend } from "@/lib/resend";
import { createClient } from "@/lib/supabase/server";
import { apiErrorMessage } from "@/lib/i18n/api-errors";
import { escapeHtml } from "@/lib/study-cards";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { SUPPORT_EMAIL, FEEDBACK_EMAIL, FROM_EMAIL } from "@/lib/email-config";

// Route API del form contatti: salva il messaggio su Supabase e lo invia via
// email al supporto.
// Max invii per IP all'ora — protegge DB ed email da spam/abusi.
const CONTACT_LIMIT = 5;

export async function POST(request: Request) {
  try {
    const rl = await rateLimit("contact-form", getClientIp(request), {
      limit: CONTACT_LIMIT,
      windowMs: RATE_LIMIT_WINDOWS.HOUR_MS,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: await apiErrorMessage("rateLimited") },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
      );
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const [name, email, subject, message] = ["name", "email", "subject", "message"].map((key) => {
      const value = body?.[key];
      return typeof value === "string" ? value.trim() : "";
    });

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: await apiErrorMessage("allFieldsRequired") },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    const { error: dbError } = await supabase
      .from("contact_messages")
      .insert({ name, email, subject, message });

    if (dbError) {
      console.error("Failed to store contact message:", dbError);
    }

    const { error: emailError } = await getResend().emails.send({
      from: FROM_EMAIL,
      to: [SUPPORT_EMAIL],
      ...(FEEDBACK_EMAIL && FEEDBACK_EMAIL !== SUPPORT_EMAIL
        ? { cc: [FEEDBACK_EMAIL] }
        : {}),
      replyTo: email,
      subject: `Contact form: ${subject} — from ${name}`,
      html: `
        <h2>New contact message</h2>
        <table style="border-collapse:collapse;width:100%;max-width:600px">
          <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Name</td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Email</td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(email)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Subject</td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(subject)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Message</td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(message)}</td></tr>
        </table>
      `,
    });

    if (emailError) {
      return NextResponse.json({ error: emailError.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form failed:", err);
    return NextResponse.json(
      {
        error: await apiErrorMessage("internalServerError"),
      },
      { status: 500 },
    );
  }
}