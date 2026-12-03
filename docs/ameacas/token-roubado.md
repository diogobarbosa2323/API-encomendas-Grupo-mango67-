# A-04 — Reutilizar um token roubado

**Estado:** mitigada parcialmente; tokens limitados a 15 minutos e claims/conta validados, sem mecanismo de revogação.

**Política associada:** [PS-04 — Gestão de tokens](../politicas/PS-04-gestao-de-tokens.md).

## Caso de abuso

Como atacante, quero reutilizar o token de outro utilizador, para efetuar pedidos à API com a identidade dessa pessoa.

## Evidência no código atual

[`src/routes/auth.js`](../../src/routes/auth.js) emite tokens com duração de 15 minutos. O middleware em [`src/autenticacao.js`](../../src/autenticacao.js) restringe a validação a `HS256`, exige `sub`, `iat` e `exp` coerentes, limita a validade a 900 segundos e verifica a existência do utilizador.

Não existe um mecanismo de revogação. O segredo de assinatura passou a ser fornecido por `JWT_SECRET` em [`src/config.js`](../../src/config.js), sem alternativa fixa; o arranque recusa valores ausentes, vazios ou com menos de 32 bytes. A verificação da assinatura não impede a reutilização de um token legítimo roubado.

## Impacto

Um token válido comprometido pode ser reutilizado até expirar ou ser revogado. A duração atual aumenta essa janela. A exposição do segredo de assinatura permite ainda criar tokens fraudulentos, um risco relacionado que exige retirar esse segredo do código.

## Mitigação prevista

- Permitir revogar sessões comprometidas e verificar essa revogação nas rotas protegidas.
- Manter o segredo numa variável de ambiente e substituir em todas as instalações a chave que estava exposta; a leitura por `JWT_SECRET` já está implementada.
- Usar HTTPS em produção e excluir tokens e cabeçalhos de autorização dos logs.

## Critérios de aceitação

1. Um token válido, não revogado e dentro do prazo permite o acesso autorizado.
2. Tokens ausentes, adulterados, expirados ou revogados devolvem `401`.
3. Algoritmo diferente, campos ausentes ou inválidos, duração excessiva e utilizador inexistente devolvem `401`.
4. Depois da revogação, o mesmo token deixa de permitir pedidos protegidos.
5. A revisão confirma o segredo fora do código, o HTTPS no ambiente de produção e a ausência de tokens nos logs.

Os testes automatizados verificam a validação descrita e a configuração em [test/config.test.js](../../test/config.test.js); revogação, transporte e logs precisam também de revisão no ambiente correspondente. Ver a [política geral](../../SECURITY.md).
