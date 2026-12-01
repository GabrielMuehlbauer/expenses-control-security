# Resposta do Grupo 03 à avaliação de segurança

O Grupo 04 avaliou o Expenses Control Security em 30/11/2026, na revisão `ca06987`. A tabela registra o tratamento dos quatro achados nos pull requests do Grupo 03. O estado “corrigido” descreve o código proposto para integração à `main`.

| Achado | Estado | Alteração, evidência e justificativa |
|---|---|---|
| VULN-01 · Limite de cadastro (média) | Corrigido | O cadastro público contabiliza tentativas aceitas e rejeitadas pelo limitador, com cota de 20 por hora por IP. Quando a cota se esgota, a próxima tentativa recebe HTTP 429 e `Retry-After`. O login mantém sua cota separada de cinco falhas em 15 minutos. A suíte da API verifica o consumo da cota e o bloqueio. |
| POT-01 · Enumeração de e-mails (baixa) | Mitigado parcialmente | Os endpoints de cadastro público e de filhos devolvem HTTP 204 sem corpo tanto para um e-mail novo quanto para um já cadastrado. Uma duplicata preserva a senha e o vínculo familiar existentes. O teste de controle parental verifica que a conta de outra família continua fora da listagem do solicitante. Permanece a possibilidade de inferência por fluxos posteriores, como consultar os filhos vinculados. A confirmação de titularidade por e-mail exigiria implementar a entrega e a validação de convites ou confirmações. |
| POT-02 · Paginação e limites em memória (baixa) | Mitigado parcialmente | As consultas de categorias e lançamentos aceitam páginas com até 100 registros. O histórico aplica os filtros antes da paginação e informa o total filtrado. As rotas privadas têm limite de 300 requisições por minuto por usuário autenticado. O contador continua em memória na implantação de uma instância e reinicia com o processo. A adoção de múltiplas réplicas requer um armazenamento compartilhado. |
| POT-03 · Estilos inline e token CSRF (informativa) | Corrigido | Os estilos da interface foram transferidos para CSS e a política CSP deixou de permitir `'unsafe-inline'`. O login emite um novo token CSRF vinculado à sessão e o logout limpa os cookies de sessão e CSRF. O teste da API verifica a rejeição do token anterior ao login. |

**Falsos positivos.** Nenhum dos quatro achados foi classificado como falso positivo. As condições descritas estavam presentes na revisão avaliada. As classes em que o Grupo 04 não encontrou falha, como XSS e injeção de SQL, são resultados da cobertura de testes e não entram na contagem de achados.

## Validação das alterações

- **API:** 39 testes aprovados com MySQL 8.4, incluindo cadastro, sessão, autorização entre contas e paginação.
- **Interface:** seis testes de ponta a ponta aprovados em perfis de desktop e celular. Lint e build também passaram.
- **Conferência adicional:** no build servido pela API, foram verificados a navegação e o filtro com 51 lançamentos, a seleção da 101ª categoria e o uso da interface com a política de estilos atualizada.

Os resultados acima são da execução local das mudanças em conjunto. A homologação do proxy HTTPS e do comportamento dos limites em uma implantação com múltiplas réplicas permanece pendente.
