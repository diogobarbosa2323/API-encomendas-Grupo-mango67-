const assert = require("node:assert/strict");
const { test } = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../src/db");
const { request } = require("../../test-support/http");

function resumo(resposta) {
  return {
    status: resposta.status,
    erro: resposta.body?.erro,
    tokenEmitido: typeof resposta.body?.token === "string",
  };
}

test("PS-01: palavra-passe válida é verificada antes de emitir token", async () => {
  const utilizador = {
    id: 1,
    email: "ana@exemplo.pt",
    perfil: "cliente",
    passwordHash: await bcrypt.hash("correta", 4),
  };
  const queryOriginal = db.query;
  db.query = async () => [utilizador];

  try {
    const resposta = await request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: utilizador.email, password: "correta" }),
    });

    assert.equal(resposta.status, 200);
    assert.equal(typeof resposta.body?.token, "string");
    const decoded = jwt.decode(resposta.body.token, { complete: true });
    assert.equal(decoded.header.alg, "HS256");
    assert.equal(decoded.payload.sub, utilizador.id);
    assert.ok(decoded.payload.exp - decoded.payload.iat <= 900);
  } finally {
    db.query = queryOriginal;
  }
});

test("PS-01: email existente sem palavra-passe devolve 401 sem token", async () => {
  const resposta = await request("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "ana@exemplo.pt" }),
  });

  assert.equal(resposta.status, 401);
  assert.deepEqual(resposta.body, { erro: "credenciais inválidas" });
  assert.equal(typeof resposta.body?.token, "undefined");
});

test("PS-01: email inexistente e palavra-passe errada recebem a mesma resposta", async () => {
  const inexistente = await request("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "nao-existe@exemplo.pt", password: "incorreta" }),
  });
  const palavraPasseErrada = await request("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "ana@exemplo.pt", password: "incorreta" }),
  });

  assert.deepEqual(resumo(palavraPasseErrada), resumo(inexistente));
});
