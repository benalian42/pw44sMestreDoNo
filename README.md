# Mestre do Nó — e-commerce de macramê

Projeto final de PW44S (Programação para Web, UTFPR) · Aluno: Newton Filipe Nied

Ementa do projeto: https://github.com/viniciuspegorini/pw44s-2026-2

| Pasta | O que é |
|---|---|
| `server/` | API REST: Spring Boot, Spring Security + JWT, JPA, H2 em memória |
| `client/` | Cliente web: React, Vite, TypeScript, PrimeReact |
| `bruno/` | Coleção de requisições da API (Bruno) |

## Como rodar

Pré-requisitos: Java 25, Maven e Node 24.

**Servidor** (porta 8081):

```bash
cd server
mvn spring-boot:run
```

- Console do H2: http://localhost:8081/h2-console (JDBC URL `jdbc:h2:mem:testdb`).
- O `import.sql` carrega categorias, produtos e dados de exemplo a cada início.
- O banco é **em memória**: reiniciar o servidor apaga os usuários cadastrados. Os usuários do `import.sql` não conseguem logar; cadastre um novo em `/cadastro`.
- Testes: `mvn test`.

**Cliente** (porta 5173):

```bash
cd client
npm install
npm run dev
```

Abra http://localhost:5173. A API é acessada em `http://localhost:8081` (`client/src/lib/axios.ts`).

## O que o sistema faz

- Lista de produtos com filtro por categoria e paginação; página de detalhes do produto.
- Carrinho (local, funciona sem login) com ajuste de quantidade e confirmação ao remover.
- Cadastro e login com JWT; usuário e e-mail únicos.
- Finalizar compra (exige login): escolha de endereço, forma de pagamento e frete.
- Vários endereços por usuário, com preenchimento pelo CEP (ViaCEP).
- Frete calculado **no servidor** por uma API externa (BrasilAPI): R$ 10,00 + R$ 0,02 por km a partir de Curitiba, com valor estimado de R$ 35,00 se a API não responder.
- Lista de pedidos do usuário. O preço dos itens e o frete são sempre recalculados pelo servidor.

| Rota | Acesso |
|---|---|
| `/`, `/produtos/:id`, `/carrinho`, `/login`, `/cadastro` | pública |
| `/checkout`, `/pedidos`, `/enderecos` | exige login |
