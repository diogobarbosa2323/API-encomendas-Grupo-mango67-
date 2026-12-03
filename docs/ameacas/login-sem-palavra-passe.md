# A-01 — Obter um token sem palavra-passe

**Estado:** mitigada; correção e testes específicos implementados.

**Política associada:** [PS-01 — Autenticação](../politicas/PS-01-autenticacao.md).

## Caso de abuso

Como atacante, quero obter um token indicando apenas o email de um utilizador, para aceder à API em seu nome sem conhecer a palavra-passe.

## Evidência no código atual

Em [`src/routes/auth.js`](../../src/routes/auth.js), `POST /auth/login` exige uma palavra-passe e compara-a com o hash guardado antes de emitir um JWT. A camada de dados do exercício é simulada em [`src/db.js`](../../src/db.js).

## Impacto

Quem conheça um email existente pode fazer-se passar pelo respetivo utilizador. O token obtido permite chamar as rotas protegidas e amplia o impacto das restantes falhas de autorização.

## Mitigação implementada

- Exigir email e palavra-passe e validar os respetivos tipos antes de autenticar.
- Comparar a palavra-passe com um hash válido através de uma função própria para esse fim.
- Emitir um token apenas depois de a comparação ser bem-sucedida.
- Devolver o mesmo `401` e `{"erro":"credenciais inválidas"}` para email inexistente e palavra-passe ausente ou incorreta, sem devolver credenciais nem token.

## Critérios de aceitação

1. Um login válido devolve um token para o utilizador correto.
2. Um email existente sem palavra-passe não devolve token.
3. Palavra-passe incorreta e email inexistente devolvem a mesma resposta de erro prevista na política.
4. Os testes usam hashes e credenciais de teste válidos, em vez dos hashes ilustrativos atuais.

A verificação faz parte dos testes PS-01 em `npm test`. Ver também a [política geral](../../SECURITY.md).
