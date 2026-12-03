const express = require("express");
const db = require("../db");
const { autenticar } = require("../autenticacao");

const router = express.Router();

function validarId(req, res, next) {
  const { id } = req.params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ erro: "ID inválido" });
  }
  req.encomendaId = Number(id);
  return next();
}

// Devolve uma encomenda pelo seu identificador.
router.get("/:id", validarId, autenticar, async (req, res) => {
  const linhas = await db.query(
    "SELECT * FROM encomendas WHERE id = ?",
    [req.encomendaId]
  );
  const encomenda = linhas.find(
    (linha) => linha.utilizadorId === req.utilizador.sub
  );

  if (!encomenda) {
    return res.status(404).json({ erro: "não encontrada" });
  }

  res.json(encomenda);
});

// Lista as encomendas do utilizador autenticado.
router.get("/", autenticar, async (req, res) => {
  const linhas = await db.query("SELECT * FROM encomendas");
  res.json(linhas.filter((e) => e.utilizadorId === req.utilizador.sub));
});

module.exports = router;
