# Relatório de entrega das correções de segurança — Grupo 03

O Grupo 04 avaliou a aplicação Expenses Control Security em 30/11/2026, na revisão `ca06987`. Dos quatro achados, o Grupo 03 corrigiu dois e mitigou parcialmente dois. As alterações foram submetidas para revisão no [repositório do projeto](https://github.com/GabrielMuehlbauer/expenses-control-security).

| Pull request | Alterações propostas | Branch de destino na abertura |
|---|---|---|
| [#2 — Limite de cadastro](https://github.com/GabrielMuehlbauer/expenses-control-security/pull/2) | Corrige a contagem de cadastros por IP (VULN-01). | `main` |
| [#3 — Privacidade, paginação e sessão](https://github.com/GabrielMuehlbauer/expenses-control-security/pull/3) | Trata POT-01 a POT-03 e acrescenta os testes de regressão e a documentação. | `fix/limite-cadastro`, a branch do PR #2 |

## Resultado por achado

| Achado | Resultado | O que mudou e como verificar |
|---|---|---|
| VULN-01 — Limite de cadastro (média) | Corrigido | Cadastros bem-sucedidos agora consomem a cota de 20 tentativas por hora por IP. Esgotada a cota, a API responde com HTTP 429 e informa a espera em `Retry-After`. O login mantém uma cota separada de cinco falhas em 15 minutos. |
| POT-01 — Enumeração de e-mails (baixa) | Parcialmente mitigado | O cadastro público e o de filhos devolvem HTTP 204 sem corpo tanto para um e-mail novo quanto para um existente. Uma tentativa duplicada preserva a senha e o vínculo familiar originais. Um responsável ainda pode inferir o resultado ao consultar a própria lista de filhos. |
| POT-02 — Listagens e limites de requisição (baixa) | Parcialmente mitigado | Categorias e lançamentos aceitam até 100 registros por página. O histórico aplica os filtros antes da paginação. As rotas privadas limitam cada usuário autenticado a 300 requisições por minuto. Os contadores permanecem locais ao processo. |
| POT-03 — Política de estilos e token CSRF (informativa) | Corrigido | O build usa folhas de estilo e a política de segurança de conteúdo (CSP) dispensa a permissão de estilos inline. O login renova o token CSRF, a API rejeita o token anterior e o logout limpa os cookies de sessão e de CSRF. |

## Pendências e justificativas

- **Titularidade do e-mail.** A resposta uniforme reduz a exposição imediata. Confirmar quem controla o endereço depende de um fluxo de envio e validação de confirmações ou convites, fora desta entrega.
- **Contadores compartilhados.** A implantação avaliada usa uma instância da API. Reiniciar o processo zera a contagem. Para aplicar a mesma cota entre várias réplicas, será necessário compartilhar o armazenamento e validar o comportamento nessa infraestrutura.
- **Homologação HTTPS.** A configuração de cookies seguros já existe para produção. A validação com o proxy HTTPS do ambiente de destino permanece pendente porque a avaliação e os testes ocorreram localmente.

**Falsos positivos:** nenhum. As quatro condições relatadas existiam na revisão avaliada. XSS e injeção de SQL, por exemplo, foram classes testadas sem falha identificada pelo Grupo 04. Por isso, não foram contabilizadas como achados nem reclassificadas como falsos positivos.

## Evidência de validação

A equipe validou as mudanças em conjunto, localmente. Passaram **39 testes da API com MySQL 8.4** e **6 testes de ponta a ponta em desktop e celular**, além do lint e do build. Uma verificação adicional no build servido pela API confirmou a navegação em um histórico com 51 lançamentos, a busca por filtro e a seleção da 101ª categoria no formulário.

Os testes de regressão podem ser consultados na [suíte de segurança da API](../apps/api/test/security.test.js) e na [suíte de controle parental](../apps/api/test/family-receipts.test.js).
