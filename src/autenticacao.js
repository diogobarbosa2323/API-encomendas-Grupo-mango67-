const jwt = require("jsonwebtoken");
const config = require("./config");
const db = require("./db");

// Confirma que o pedido traz um token válido e coloca o utilizador em req.utilizador.
async function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";

  if (!token) {
    return res.status(401).json({ erro: "sem token" });
  }

  try {
    const utilizadorToken = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });
    const agora = Math.floor(Date.now() / 1000);

    if (
      !utilizadorToken ||
      typeof utilizadorToken !== "object" ||
      !Number.isSafeInteger(utilizadorToken.sub) ||
      utilizadorToken.sub <= 0 ||
      !Number.isSafeInteger(utilizadorToken.iat) ||
      !Number.isSafeInteger(utilizadorToken.exp) ||
      utilizadorToken.iat > agora ||
      utilizadorToken.exp <= utilizadorToken.iat ||
      utilizadorToken.exp - utilizadorToken.iat > 900
    ) {
      return res.status(401).json({ erro: "token inválido" });
    }

    const linhas = await db.query(
      "SELECT * FROM utilizadores WHERE id = ?",
      [utilizadorToken.sub]
    );
    if (linhas.length === 0) {
      return res.status(401).json({ erro: "token inválido" });
    }

    req.utilizador = utilizadorToken;
    return next();
  } catch (e) {
    return res.status(401).json({ erro: "token inválido" });
  }
}

module.exports = { autenticar };
