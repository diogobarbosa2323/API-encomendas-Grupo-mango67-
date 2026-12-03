const express = require("express");
const jwt = require("jsonwebtoken");
const { promisify } = require("node:util");
const { scrypt: scryptCallback, timingSafeEqual } = require("node:crypto");
const config = require("../config");
const db = require("../db");

const router = express.Router();
const scrypt = promisify(scryptCallback);
const dummySalt = Buffer.alloc(16);
const passwordHashPattern = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

async function verificarPalavraPasse(password, storedHash) {
  const validPassword =
    typeof password === "string" && password.length > 0 && password.length <= 1024;
  const hashMatch = typeof storedHash === "string" && storedHash.match(passwordHashPattern);
  const salt = hashMatch ? Buffer.from(hashMatch[1], "hex") : dummySalt;
  const expectedHash = hashMatch ? Buffer.from(hashMatch[2], "hex") : Buffer.alloc(64);
  const derivedHash = await scrypt(validPassword ? password : "", salt, 64);
  return Boolean(
    validPassword &&
      hashMatch &&
      timingSafeEqual(derivedHash, expectedHash)
  );
}

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  const linhas = await db.query(
    "SELECT * FROM utilizadores WHERE email = ?",
    [email]
  );
  const utilizador = linhas[0];
  const passwordValid = await verificarPalavraPasse(
    password,
    utilizador?.passwordHash
  );

  if (!utilizador || !passwordValid) {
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
