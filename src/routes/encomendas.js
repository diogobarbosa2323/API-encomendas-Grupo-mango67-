const express = require("express");
const db = require("../db");
const { autenticar } = require("../autenticacao");

const router = express.Router();

function validarIdEncomenda(req, res, next) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ erro: "ID inválido" });
  }

  req.idEncomenda = id;
  return next();
}

// Devolve uma encomenda pelo seu identificador.
router.get("/:id", validarIdEncomenda, autenticar, async (req, res) => {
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
