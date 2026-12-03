const express = require("express");
const jwt = require("jsonwebtoken");
const { promisify } = require("node:util");
const { scrypt, timingSafeEqual } = require("node:crypto");
const config = require("../config");
const db = require("../db");

const router = express.Router();
const scryptAsync = promisify(scrypt);
const saltPlaceholder = Buffer.alloc(16);
const hashPlaceholder = Buffer.alloc(64);

async function verificarPalavraPasse(palavraPasse, hashGuardado) {
  const palavraPasseValida =
    typeof palavraPasse === "string" && palavraPasse.length > 0;
  const partes = typeof hashGuardado === "string" ? hashGuardado.split("$") : [];
  const hashValido =
    partes.length === 3 &&
    partes[0] === "scrypt" &&
    /^[a-f\d]{32}$/i.test(partes[1]) &&
    /^[a-f\d]{128}$/i.test(partes[2]);
  const salt = hashValido ? Buffer.from(partes[1], "hex") : saltPlaceholder;
  const esperado = hashValido ? Buffer.from(partes[2], "hex") : hashPlaceholder;
  const recebido = await scryptAsync(palavraPasseValida ? palavraPasse : "", salt, 64);

  return palavraPasseValida && hashValido && timingSafeEqual(recebido, esperado);
}

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  const linhas = await db.query("SELECT * FROM utilizadores");
  const utilizador = linhas.find((u) => u.email === email);
  const palavraPasseValida = await verificarPalavraPasse(
    password,
    utilizador?.passwordHash
  );

  if (!utilizador || !palavraPasseValida) {
    return res.status(401).json({ erro: "credenciais inválidas" });
  }

  const token = jwt.sign(
    { sub: utilizador.id, perfil: utilizador.perfil },
    config.jwtSecret,
    { expiresIn: "15m" }
  );

  res.json({ token });
});

module.exports = router;
