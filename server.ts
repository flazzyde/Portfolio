import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const newsletterRateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = newsletterRateBuckets.get(ip) ?? [];
  const recent = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    newsletterRateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  newsletterRateBuckets.set(ip, recent);

  if (newsletterRateBuckets.size > 500) {
    for (const [key, list] of newsletterRateBuckets.entries()) {
      const valid = list.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) {
        newsletterRateBuckets.delete(key);
      } else {
        newsletterRateBuckets.set(key, valid);
      }
    }
  }

  return false;
}

function resolveRedirectUrl(): string {
  const candidates = [
    process.env.BREVO_REDIRECT_URL,
    process.env.APP_URL ? `${process.env.APP_URL.replace(/\/+$/, "")}/?newsletter=confirmed` : undefined,
    "https://flazzy.de/?newsletter=confirmed",
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate.trim());
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
    } catch {
      // ignore invalid URL candidates
    }
  }

  return "https://flazzy.de/?newsletter=confirmed";
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "16kb" }));

  // Contact API Route
  app.post("/api/contact", (req, res) => {
    const { name, email, message } = req.body ?? {};
    if (!name || !email || !message) {
      res.status(400).json({ success: false, message: "Missing required fields." });
      return;
    }

    res.json({
      success: true,
      message: "Message received! I'll get back to you at info@flazzy.de soon.",
    });
  });

  // Brevo Double-Opt-In Newsletter Subscription Route
  app.post("/api/newsletter", async (req, res) => {
    const clientIp = req.ip || "unknown";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        success: false,
        message: "Zu viele Anfragen in kurzer Zeit. Bitte warte eine Minute.",
      });
      return;
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const consent = body.consent === true;
    const honeypot = typeof body.website === "string" ? body.website.trim() : "";

    // Silently discard automated bot submissions caught by honeypot
    if (honeypot.length > 0) {
      res.json({
        success: true,
        message: "Bitte prüfe dein Postfach und bestätige deine Anmeldung über den Link.",
      });
      return;
    }

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
      res.status(400).json({
        success: false,
        message: "Bitte gib eine gültige E-Mail-Adresse ein.",
      });
      return;
    }

    if (!consent) {
      res.status(400).json({
        success: false,
        message: "Bitte bestätige die Einwilligung gemäß Datenschutzerklärung.",
      });
      return;
    }

    const apiKey = process.env.BREVO_API_KEY?.trim();
    const listId = Number.parseInt(process.env.BREVO_LIST_ID ?? "", 10);
    const templateId = Number.parseInt(process.env.BREVO_DOI_TEMPLATE_ID ?? "", 10);

    if (
      !apiKey ||
      !Number.isInteger(listId) ||
      listId <= 0 ||
      !Number.isInteger(templateId) ||
      templateId <= 0
    ) {
      res.status(503).json({
        success: false,
        code: "NOT_CONFIGURED",
        message:
          "Die Brevo-Anbindung ist serverseitig noch nicht vollständig konfiguriert (API-Key, Listen-ID oder DOI-Template-ID fehlt).",
      });
      return;
    }

    try {
      const brevoRes = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({
          email: rawEmail,
          includeListIds: [listId],
          templateId,
          redirectionUrl: resolveRedirectUrl(),
        }),
      });

      if (brevoRes.ok) {
        res.status(201).json({
          success: true,
          message:
            "Fast geschafft: Wir haben dir eine Bestätigungs-E-Mail (Double-Opt-In) gesendet. Bitte klicke auf den Link in deinem Postfach.",
        });
        return;
      }

      const errorPayload = await brevoRes.json().catch(() => null);
      const brevoCode = typeof errorPayload?.code === "string" ? errorPayload.code : "";

      if (brevoRes.status === 400 && brevoCode === "duplicate_parameter") {
        res.status(200).json({
          success: true,
          message:
            "Falls diese Adresse noch nicht bestätigt ist, prüfe bitte dein Postfach oder deinen Spam-Ordner.",
        });
        return;
      }

      if (brevoRes.status === 400) {
        res.status(400).json({
          success: false,
          message: "Die E-Mail-Adresse konnte nicht verarbeitet werden. Bitte prüfe deine Eingabe.",
        });
        return;
      }

      res.status(502).json({
        success: false,
        message: "Der Versanddienst konnte die Anfrage aktuell nicht annehmen. Bitte versuche es später erneut.",
      });
    } catch {
      res.status(502).json({
        success: false,
        message: "Verbindung zum Newsletter-Dienst fehlgeschlagen. Bitte später erneut versuchen.",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
