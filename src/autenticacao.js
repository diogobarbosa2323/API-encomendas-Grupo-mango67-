const jwt = require("jsonwebtoken");
const config = require("./config");
const db = require("./db");

// Confirma que o pedido traz um token válido e coloca o utilizador em req.utilizador.
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || "";
  const token =
    cabecalho.slice(0, 7).toLowerCase() === "bearer "
      ? cabecalho.slice(7).trim()
      : "";

  if (!token) {
    return res.status(401).json({ erro: "sem token" });
  }

  try {
    const utilizador = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });
    const agora = Math.floor(Date.now() / 1000);
    if (
      !Number.isSafeInteger(utilizador.sub) ||
      utilizador.sub <= 0 ||
      !Number.isSafeInteger(utilizador.iat) ||
      !Number.isSafeInteger(utilizador.exp) ||
      utilizador.iat > agora ||
      utilizador.exp <= utilizador.iat ||
      utilizador.exp - utilizador.iat > 900 ||
      utilizador.exp <= agora ||
      !db.utilizadorPorId(utilizador.sub)
    ) {
      return res.status(401).json({ erro: "token inválido" });
    }

    req.utilizador = utilizador;
    return next();
  } catch (e) {
    return res.status(401).json({ erro: "token inválido" });
  }
}

module.exports = { autenticar };
