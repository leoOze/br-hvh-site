# Próxima entrega do BR hvh — fila permanente

## Regras definidas

- O Discord terá uma fila permanente por modo: 1v1, 2v2 e 5v5. A entrada normal será pelo botão **Entrar na fila**, disponível sem cargo Host e sem rodar `/lobby`. O painel continua disponível após cada partida. A partida é criada automaticamente quando houver jogadores elegíveis suficientes.
- Formar cada partida pela ordem de chegada à fila daquele modo: 2 jogadores no 1v1, 4 no 2v2 e 10 no 5v5. Rating segue como classificação e fica fora da seleção de jogadores nesta fase.
- Uma partida ocupa o servidor CS2 de cada vez. Enquanto ela roda, as filas seguem recebendo jogadores. Se alguém da partida atual entrar de novo, entra no fim da fila. O retorno ao servidor não dá preferência sobre quem já estava esperando.
- Preservar o vínculo entre Discord e SteamID64. A fila pertence ao jogador do Discord, e o SteamID64 vinculado identifica sua vaga para o servidor. Contas Steam alternativas vinculadas à mesma pessoa não dão vagas extras.
- Site e Discord consultam e alteram o mesmo estado. Reaproveitar o fluxo atual de partida e a ponte MatchZy para times, veto, configuração do jogo e resultado.

## To-do em ordem

- [x] **Bot e estado no Discord.** Painéis permanentes de 1v1, 2v2 e 5v5 publicados nos canais de host; botões de entrada/saída, status privado de busca e criação automática pela ordem da fila. As filas continuam recebendo jogadores enquanto uma partida usa o servidor.
- [ ] **Site em paralelo.** Integrar login Discord e ações de entrada e saída pela API autenticada. Mostrar modo, posição e estado da fila. Reforçar o verde brasileiro nos painéis e substituir os símbolos genéricos por imagens autorizadas dos mapas correspondentes, incluindo Dust2 e Inferno.
- [ ] **Servidor CS2.** Validar a disponibilidade e a configuração dos modos e mapas no ambiente de teste. Exercitar a ponte MatchZy com os SteamIDs vinculados, times, veto, carregamento do mapa e devolução do resultado.
- [ ] **Teste integrado.** Fazer partidas reais nos três modos com contas SteamID64 vinculadas e verificar o caso de rotação abaixo. A integração do site ainda não existe; confirmar futuramente que entrar pelo Discord aparece no site e vice-versa. Repetir cliques e testar reinício do serviço para verificar que posição e vagas continuam corretas.

## Caso de aceitação — rotação no 5v5

Dez pessoas estão jogando. Outras cinco entram na fila 5v5. Quando a partida termina, os jogadores que quiserem repetir entram atrás dessas cinco. A próxima partida é formada com as cinco que já esperavam e as cinco primeiras entradas elegíveis seguintes. Ninguém perde posição por uma diferença de rating ou por não ter cargo Host.

## Decisões a fechar na implementação

- Desempate entre filas de modos diferentes prontas ao mesmo tempo e tratamento de uma pessoa inscrita em múltiplos modos.
- Regras de presença, desistência e substituição antes de carregar a partida. Guardar a ordem original dos demais jogadores nessas situações.
- Comunidade, clãs e torneios permanecem no planejamento. A investigação sobre identificação de software no computador do jogador foi encerrada a pedido do usuário.
