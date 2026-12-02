# Sprint 2: Front-end e integração com o back-end

Roteiro de avaliação da atividade **"Projeto Front-end | Integração"** (entrega em 14/12/2026). Cada entregável da Sprint aparece abaixo com o lugar exato onde está no código e o jeito de conferir na tela.

A Sprint 2 continua a Sprint 1: a API Java (Spring Boot + MySQL) foi mantida e a interface React consome as rotas dela.

## Onde testar

| Versão | Endereço | Para que serve |
|---|---|---|
| **Sistema completo (use esta para avaliar a integração)** | [bee-good-food-app.vercel.app](https://bee-good-food-app.vercel.app) | Interface React na Vercel, API Java no Render e MySQL na Aiven. Tudo o que aparece na tela vem da API. |
| Execução local | `npm run dev` em `frontend/` com a API rodando | Mesma integração, na sua máquina. O Vite encaminha `/api` para `http://127.0.0.1:8080`. Passo a passo no [README](../../README.md#como-executar-localmente). |
| Demonstração simulada | [bee-good-food-recode.vercel.app](https://bee-good-food-recode.vercel.app) | Abre sem servidor, com uma API **simulada no navegador** e dados fictícios. Só serve para conhecer as telas. **Não é a integração** e tem uma faixa "Demonstração de TCC" no topo para deixar isso claro. |

> **Primeiro acesso ao sistema completo:** a API fica no plano gratuito do Render, que desliga o servidor depois de um tempo sem uso. O primeiro acesso pode levar **cerca de 1 minuto** enquanto a API liga de novo. Se aparecer "API indisponível", aguarde e recarregue a página.

## Entregáveis da Sprint

| Entregável | Onde está | Como conferir |
|---|---|---|
| **Front-end desenvolvido** | [`frontend/`](../../frontend): React 19, TypeScript e Vite, com telas para cliente, dona de loja e moderação. | Abrir o sistema completo e navegar pela vitrine, carrinho, pedidos, painel da loja e moderação. |
| **Componentização e organização** | [`componentes/`](../../frontend/src/componentes) (peças reutilizáveis), [`paginas/`](../../frontend/src/paginas) (uma pasta por perfil), [`api/`](../../frontend/src/api) (acesso à API), [`auth/`](../../frontend/src/auth) (sessão) e [`carrinho/`](../../frontend/src/carrinho) (regras do carrinho). | Ver a tabela de componentes em [Atendimento ao desafio](atendimento-ao-desafio.md#componentização). |
| **Integração com a API** | Cliente HTTP único em [`api/client.ts`](../../frontend/src/api/client.ts) e todas as rotas em [`api/endpoints.ts`](../../frontend/src/api/endpoints.ts). O token JWT vai no cabeçalho `Authorization`. | No navegador, abrir as Ferramentas do desenvolvedor > Rede e ver as chamadas para `/api/v1/...` a cada ação. |
| **Funcionalidades operacionais** | Cadastro e login, busca de ofertas, carrinho e reserva, acompanhamento do pedido, gestão da loja e moderação. | Seguir o roteiro de teste abaixo. |
| **Repositório atualizado** | Este repositório, com a CI rodando os testes a cada push ([fluxo](../../.github/workflows/ci.yml)). | Selo "Testes" no topo do README. |

## Métodos HTTP usados pela interface

Todas as chamadas estão em [`api/endpoints.ts`](../../frontend/src/api/endpoints.ts).

| Método | Exemplos de uso na interface |
|---|---|
| **GET** (consulta) | Vitrine e busca (`/api/v1/ofertas`), detalhe da oferta, categorias, minhas lojas, produtos, meus pedidos, fila de pedidos da loja, indicadores, lojas para moderar. |
| **POST** (cadastro e ações) | Cadastro e login (`/api/v1/auth/...`), solicitar loja, criar produto, criar oferta, criar categoria, fazer reserva (`/api/v1/pedidos`), avançar ou cancelar pedido, publicar ou pausar oferta, moderar loja. |
| **PUT** (atualização) | Editar loja, produto, oferta e categoria. |
| **DELETE** (exclusão) | Remover produto, oferta e categoria. |

## Cadastro, consulta, atualização e exclusão

Três CRUDs completos pela interface, todos gravando no MySQL pela API:

| CRUD | Quem usa | Onde fica na tela |
|---|---|---|
| Categorias | Moderação | Moderação > Categorias |
| Produtos | Dona de loja | Minhas lojas > loja > Produtos e ofertas |
| Ofertas | Dona de loja | Minhas lojas > loja > Produtos e ofertas > produto |

Rotas de cada operação em [Atendimento ao desafio](atendimento-ao-desafio.md#cruds-completos-pela-interface).

## Tratamento das respostas da API

| Situação | O que a pessoa vê | Onde está no código |
|---|---|---|
| Sucesso | Aviso rápido no canto da tela (ex.: "Pedido cancelado", "Produto removido", item adicionado ao carrinho) ou mensagem de confirmação no formulário. | `toast.success` nas páginas e componente `Sucesso` em [`Estados.tsx`](../../frontend/src/componentes/Estados.tsx) |
| Dados inválidos (400) | Mensagem geral e o erro de cada campo embaixo do próprio campo, com o texto que a API devolveu. | `ApiError.campos` em [`client.ts`](../../frontend/src/api/client.ts), componentes `Campo` e `ErroEnvio` |
| Sessão expirada (401) | A sessão é encerrada e a pessoa é levada a entrar de novo. | `aoPerderSessao` em [`client.ts`](../../frontend/src/api/client.ts) |
| Sem permissão (403), não encontrado (404), muitas tentativas (429) | Mensagem explicando o que aconteceu. | `mensagemPadrao` em [`client.ts`](../../frontend/src/api/client.ts) |
| Regra de negócio (409), ex.: oferta esgotada ou remoção de item com histórico | Mensagem da API explicando o motivo e o que fazer. | Erros no formato `ProblemDetail`, lidos em [`client.ts`](../../frontend/src/api/client.ts) |
| API fora do ar ou sem internet | "Sem conexão" ou "API indisponível", com botão para tentar de novo. | `ApiError` com status 0 ou 502 e componente `ErroCarga` |
| Carregando ou lista vazia | Indicador de carregamento e mensagens de lista vazia. | `Carregando` e `Vazio` em [`Estados.tsx`](../../frontend/src/componentes/Estados.tsx) |

## Roteiro de teste da integração (cerca de 5 minutos)

1. Abra o [sistema completo](https://bee-good-food-app.vercel.app). Se for o primeiro acesso do dia, aguarde a API ligar.
2. **Cadastro (POST):** em *Criar conta*, envie o formulário vazio e veja os erros por campo vindos da API. Depois preencha e crie a conta.
3. **Consulta (GET):** na página inicial, busque por texto, filtre por categoria e abra uma oferta.
4. **Reserva (POST):** adicione a oferta ao carrinho, escolha a forma de pagamento e reserve. O total mostrado no pedido é calculado pela API.
5. **Acompanhamento:** em *Meus pedidos*, abra o pedido e veja o código de retirada e as etapas.
6. **Gestão da loja (POST, PUT, DELETE):** com uma conta de responsável aprovada, crie um produto, edite e remova. Faça o mesmo com uma oferta.
7. **Erro tratado:** tente remover um produto que já tem pedido. A API recusa e a tela explica o motivo.

## Testes automatizados da integração

- **Backend:** testes HTTP contra um MySQL real cobrem todas as rotas usadas pela interface ([`backend/src/test`](../../backend/src/test)).
- **Navegador:** os testes Playwright em [`frontend/e2e`](../../frontend/e2e) percorrem os fluxos de cliente, responsável e moderação.
- A CI do GitHub roda as suítes a cada push ([fluxo](../../.github/workflows/ci.yml)).
