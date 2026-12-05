export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    let parsedBody = req.body;
    if (typeof parsedBody === "string") {
      try {
        parsedBody = JSON.parse(parsedBody);
      } catch (_parseError) {
        return res.status(400).json({ error: "Invalid JSON request body." });
      }
    }
    const { name, email, subject, message, company } = parsedBody || {};

    // Honeypot field: bots often fill hidden inputs.
    if (company) {
      return res.status(200).json({ ok: true });
    }

    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim();
    const cleanSubject = String(subject || "").trim();
    const cleanMessage = String(message || "").trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({ error: "All fields are required." });
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({ error: "Message must be between 10 and 2000 characters." });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || "rounakraj783@gmail.com";
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";

    if (!resendApiKey) {
      return res.status(500).json({
        error: "Server email configuration is missing. Set RESEND_API_KEY for direct email delivery.",
      });
    }

    const emailPayload = {
      from: fromEmail,
      to: [toEmail],
      subject: `[Portfolio] ${cleanSubject}`,
      reply_to: cleanEmail,
      text: `New portfolio message\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`,
      html: `<h2>New portfolio message</h2><p><strong>Name:</strong> ${escapeHtml(cleanName)}</p><p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p><p><strong>Subject:</strong> ${escapeHtml(cleanSubject)}</p><p><strong>Message:</strong><br/>${escapeHtml(cleanMessage).replace(/\n/g, "<br/>")}</p>`,
    };

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
    });

    const emailResult = await emailResponse.json().catch(() => ({}));
    if (!emailResponse.ok) {
      const reason = emailResult?.message || "Email provider rejected the request.";
      return res.status(502).json({ error: reason });
    }

    return res.status(200).json({ ok: true });
  } catch (_error) {
    return res.status(500).json({ error: "Unexpected server error." });
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
