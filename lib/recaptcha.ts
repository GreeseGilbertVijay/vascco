const hosts = (process.env.RECAPTCHA_HOSTS || "vascco.in,www.vascco.in,vascco.vercel.app")
  .split(",").map(host => host.trim().toLowerCase()).filter(Boolean);
if (process.env.NODE_ENV === "development") hosts.push("localhost", "127.0.0.1");

export async function verifyCaptcha(token: string, action: string) {
  if (!token) return false;
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secret) throw new Error("Missing reCAPTCHA configuration");
  const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    body: new URLSearchParams({secret, response: token}),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("reCAPTCHA unavailable");
  const result = await response.json();
  return result.success === true && result.action === action &&
    hosts.includes(result.hostname) && typeof result.score === "number" && result.score >= 0.5;
}
