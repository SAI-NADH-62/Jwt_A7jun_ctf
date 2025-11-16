// api/admin.js
const { parseCookies, verifyJwt } = require("./_jwt");

module.exports = (req, res) => {
  try {
    const cookies = parseCookies(req.headers.cookie || "");
    const token = cookies.session;
    if (!token) {
      res.statusCode = 401;
      return res.json({ message: "Not logged in" });
    }

    const user = verifyJwt(token);

    // Only CEO / administrator should see the flag
    const subLower = String(user.sub || "").toLowerCase();
    if (subLower === "ceo" || subLower === "administrator") {
      res.statusCode = 200;
      return res.json({
        message: `Welcome, ${user.sub}. You have reached the CEO panel.`,
        flag: "CH{jwt_alg_none_dance_ceo_bypass}",
      });
    }

    res.statusCode = 403;
    return res.json({
      message: `Access denied. You are logged in as ${user.sub} (role: ${user.role}). Only the CEO can view this panel.`,
    });
  } catch (e) {
    res.statusCode = 401;
    return res.json({ message: "Invalid or missing JWT" });
  }
};
