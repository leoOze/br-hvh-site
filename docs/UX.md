# Interface do BR hvh

## Caminho principal

No Lobby, a pessoa escolhe 5v5 ou 2v2, vê a ocupação e entra na busca. O painel mantém o contador, o botão e as vagas no mesmo lugar. As vagas ocupadas mostram nomes em ordem de chegada. As livres aparecem numeradas, e a lista de espera abre abaixo da escalação. Quando uma partida é formada, o painel mostra a etapa atual e abre o card no Discord quando disponível.

O site lê o pool de mapas do bot e acompanha o veto em andamento. Cada capitão veta no Discord. O último mapa segue para o MatchZy. No fluxo automático, o bot confirma a liberação depois que a ponte retorna o ID da partida e o mesmo mapa. Os mapas ilustrados usam as miniaturas do menu do CS2. Um mapa novo sem miniatura continua aparecendo pelo nome.

O status do servidor, a explicação do fluxo e os mapas ficam à direita no desktop e depois da fila no celular. O verde identifica a ação principal, a seleção e estados positivos. Textos acompanham os indicadores de cor. O cabeçalho concentra navegação e conta.

## Navegação e estados

| Tela | O que oferece |
| --- | --- |
| Lobby | Fila, entrada e saída, posição, partida atual e mapas. |
| Ranking | Classificação do modo escolhido a partir do bot. |
| Partidas | Histórico pessoal filtrado por modo. |
| Meu perfil | Nome do Discord, rating por modo e acesso ao histórico. |

A tela de acesso oferece o convite do servidor e o login Discord. O lobby, o ranking e o perfil exigem uma conta que já tenha concluído a entrada no Discord do BR hvh. O bot confirma a associação em cada pedido de dados, e o site permite conferir novamente após aceitar o convite. Um SteamID64 selecionado também é necessário para buscar. Carregamento, falha e fila indisponível têm mensagens próprias.

## Validação

Prévia no navegador em 1280 e 375 pixels. Com dados simulados foram verificados entrada e saída, mudança de modo, fila vazia e cheia, espera excedente, fila indisponível, SteamID64 ausente, falha de rede, veto, histórico, perfil e ranking. A prévia não reserva vagas no servidor real.
