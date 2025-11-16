// api/login.js
const { createJwt } = require("./_jwt");

module.exports = (req, res) => {
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.json({ message: "Method not allowed" });
  }

  const { username, password } = req.body || {};

  if (!username || !password) {
    res.statusCode = 400;
    return res.json({ message: "Username and password required" });
  }

  const uname = String(username).trim();

  // Block direct CEO/admin login – force JWT exploitation
  if (uname.toLowerCase() === "ceo" || uname.toLowerCase() === "administrator") {
    res.statusCode = 403;
    return res.json({
      message:
        "CEO login via form is disabled for this CTF. Sign in as a normal participant and try attacking the JWT.",
    });
  }

  const token = createJwt(uname);

  // IMPORTANT: httpOnly cookie so JS can't read it (but Burp can)
  // For local http testing, you may want to remove "Secure" if needed.
  const cookie = [
    `session=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    // "Secure", // uncomment when deploying on https (Vercel)
  ].join("; ");

  res.setHeader("Set-Cookie", cookie);
  res.statusCode = 200;
  return res.json({ message: "Logged in", username: uname });
};
