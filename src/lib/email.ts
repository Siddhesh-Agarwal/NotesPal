function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type ResetPasswordEmail = {
  email: string;
  name: string;
  url: string;
};

export async function sendPasswordResetEmail({
  email,
  name,
  url,
}: ResetPasswordEmail) {
  const apiKey = (process.env as Record<string, string | undefined>)
    .RESEND_API_KEY;
  const from =
    (process.env as Record<string, string | undefined>).EMAIL_FROM ??
    "NotesPal <noreply@notespal.siddhesh.cc>";
  const displayName = name.trim() || "there";

  if (!apiKey) {
    if (import.meta.env.DEV) {
      console.info(`[NotesPal] Password reset link for ${email}: ${url}`);
      return;
    }
    throw new Error("Email delivery is not configured.");
  }

  const escapedName = escapeHtml(displayName);
  const escapedUrl = escapeHtml(url);
  const text = [
    `Hi ${displayName},`,
    "",
    "We received a request to reset your NotesPal password. Open the link below within the next hour:",
    "",
    url,
    "",
    "If you didn't ask for this, you can ignore this email. Your password will stay the same.",
    "",
    "NotesPal",
  ].join("\n");

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#fff8e7;color:#2f2a22;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
    <div style="max-width:520px;margin:0 auto;background:#fffdf7;border:1px solid #e0d1b0;border-radius:16px;padding:32px;">
      <p style="margin:0 0 24px;font-size:20px;font-weight:700;">NotesPal</p>
      <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;">Reset your password</h1>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Hi ${escapedName},</p>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">We received a request to reset your NotesPal password. This link works for the next hour.</p>
      <p style="margin:0 0 24px;">
        <a href="${escapedUrl}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#2f2a22;color:#fff8e7;text-decoration:none;font-size:15px;font-weight:600;">Reset password</a>
      </p>
      <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#665946;">Or copy this link into your browser:<br><span style="word-break:break-all;">${escapedUrl}</span></p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#665946;">If you didn't ask for this, you can ignore this email. Your password will stay the same.</p>
    </div>
  </body>
</html>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Reset your NotesPal password",
      text,
      html,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Failed to send password reset email (${response.status}): ${body}`,
    );
  }
}
