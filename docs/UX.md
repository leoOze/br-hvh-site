# Interface do BR hvh

## Caminho principal

No Lobby, a pessoa escolhe 5v5 ou 2v2, vê a ocupação e entra na busca. O painel mantém o contador, o botão e as vagas no mesmo lugar. As vagas ocupadas mostram nomes em ordem de chegada. As livres aparecem numeradas, e a lista de espera abre abaixo da escalação. Quando uma partida é formada, o painel mostra a etapa atual e abre o card no Discord quando disponível.

O status do servidor, a explicação do fluxo e os mapas ficam à direita no desktop e depois da fila no celular. O verde identifica a ação principal, a seleção e estados positivos. Textos acompanham os indicadores de cor. O cabeçalho concentra navegação e conta.

## Navegação e estados

| Tela | O que oferece |
| --- | --- |
| Lobby | Fila, entrada e saída, posição, partida atual e mapas. |
| Ranking | Classificação do modo escolhido a partir do bot. |
| Partidas | Histórico pessoal filtrado por modo. |
| Meu perfil | Nome do Discord, rating por modo e acesso ao histórico. |

A consulta é pública. Para buscar, a pessoa precisa autenticar pelo Discord e ter um SteamID64 selecionado. Carregamento, falha e fila indisponível têm mensagens próprias. Se uma atualização falha, o último dado da fila fica visível com um aviso e as ações aguardam nova consulta. O histórico usa um estado vazio quando o modo ainda não tem resultados.

## Validação

Prévia no navegador em 1280 e 375 pixels. Com dados simulados foram verificados entrada e saída, mudança de modo, fila vazia e cheia, espera excedente, fila indisponível, SteamID64 ausente, falha de rede, veto, histórico, perfil e ranking. A prévia não reserva vagas no servidor real.
