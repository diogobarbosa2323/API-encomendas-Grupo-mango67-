const express = require("express");
const db = require("../db");
const { autenticar } = require("../autenticacao");

const router = express.Router();

function validarId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ erro: "id inválido" });
  }

  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) {
    return res.status(400).json({ erro: "id inválido" });
  }

  req.idEncomenda = id;
  return next();
}

// Devolve uma encomenda pelo seu identificador.
router.get("/:id", validarId, autenticar, async (req, res) => {
  const linhas = await db.query(
    "SELECT * FROM encomendas WHERE id = ?",
    [req.idEncomenda]
  );

  if (linhas.length === 0 || linhas[0].utilizadorId !== req.utilizador.sub) {
    return res.status(404).json({ erro: "não encontrada" });
  }

  res.json(linhas[0]);
});

// Lista as encomendas do utilizador autenticado.
router.get("/", autenticar, async (req, res) => {
  const linhas = await db.query("SELECT * FROM encomendas");
  res.json(linhas.filter((e) => e.utilizadorId === req.utilizador.sub));
});

module.exports = router;
