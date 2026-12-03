const assert = require("node:assert/strict");
const { test } = require("node:test");
const { promisify } = require("node:util");
const { randomBytes, scrypt: scryptCallback } = require("node:crypto");
const jwt = require("jsonwebtoken");
const db = require("../../src/db");
const { request } = require("../../test-support/http");
const scrypt = promisify(scryptCallback);

function resumo(resposta) {
  return {
    status: resposta.status,
    erro: resposta.body?.erro,
    tokenEmitido: typeof resposta.body?.token === "string",
  };
}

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

test("PS-01: palavra-passe válida para o hash emite um token de curta duração", async () => {
  const password = "palavra-passe-de-teste";
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  const queryOriginal = db.query;
  db.query = async () => [
    {
      id: 1,
      email: "ana@exemplo.pt",
      passwordHash: `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`,
      perfil: "cliente",
    },
  ];

  try {
    const resposta = await request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "ana@exemplo.pt", password }),
    });

    assert.equal(resposta.status, 200);
    const claims = jwt.decode(resposta.body.token);
    assert.equal(claims.sub, 1);
    assert.ok(claims.exp - claims.iat <= 900);
  } finally {
    db.query = queryOriginal;
  }
});
