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

  let utilizador;
  try {
    utilizador = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch (e) {
    return res.status(401).json({ erro: "token inválido" });
  }

  const agora = Math.floor(Date.now() / 1000);
  if (
    !utilizador ||
    typeof utilizador !== "object" ||
    !Number.isSafeInteger(utilizador.sub) ||
    utilizador.sub <= 0 ||
    !Number.isSafeInteger(utilizador.iat) ||
    !Number.isSafeInteger(utilizador.exp) ||
    utilizador.iat > agora ||
    utilizador.exp <= utilizador.iat ||
    utilizador.exp - utilizador.iat > 900
  ) {
    return res.status(401).json({ erro: "token inválido" });
  }

  try {
    const linhas = await db.query(
      "SELECT * FROM utilizadores WHERE id = ?",
      [utilizador.sub]
    );
    if (linhas.length === 0) {
      return res.status(401).json({ erro: "token inválido" });
    }

    req.utilizador = utilizador;
    return next();
  } catch (e) {
    return next(e);
  }
}

module.exports = { autenticar };
