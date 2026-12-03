// Camada de dados.
//
// Nota: para efeitos do workshop não há base de dados real. A função query()
// recebe uma string SQL, regista-a e devolve linhas de um conjunto em memória.
// O importante aqui é COMO a string SQL é construída por quem chama.

const utilizadores = [
  { id: 1, email: "ana@exemplo.pt", nome: "Ana Dias", passwordHash: "scrypt$00112233445566778899aabbccddeeff$dfa23c227bc4556962504fa3eb94da1ff6a691e5a78784ac4c52c29c280c762a00adc5c1f2f7c401d44ee153305bc7f2c07d65ef7c20e7234d3af0511502cedd", perfil: "cliente", nif: "500000000" },
  { id: 2, email: "rui@exemplo.pt", nome: "Rui Matos", passwordHash: "scrypt$ffeeddccbbaa99887766554433221100$379b69506ecb413e6607f1a00a7e6cc9d4397418dcfab935f73bcfbda153222bdea651584fb3310ea9705b547c080b9a65cff28141076e746f391afcd767bff9", perfil: "cliente", nif: "500000001" },
];

const encomendas = [
  { id: 101, utilizadorId: 1, total: 42.5, estado: "enviada" },
  { id: 102, utilizadorId: 2, total: 19.9, estado: "pendente" },
  { id: 103, utilizadorId: 2, total: 310.0, estado: "paga" },
];

function query(sql, params = []) {
  console.log("[SQL]", sql);

  const idParametro = /id\s*=\s*\?/i.test(sql) ? params[0] : undefined;
  const idPedido =
    idParametro === undefined
      ? (sql.match(/id\s*=\s*'?(\d+)'?/) || [])[1]
      : String(idParametro);
  const tabela = sql.includes("encomendas") ? encomendas : utilizadores;

  if (idPedido) {
    return Promise.resolve(tabela.filter((r) => String(r.id) === idPedido));
  }
  return Promise.resolve(tabela);
}

module.exports = { query };
