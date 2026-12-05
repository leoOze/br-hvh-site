# Arquitetura de integração

```mermaid
flowchart LR
  A[React] <--> B[Worker: sessões e API]
  C[Discord] <--> B
  B <--> D[Durable Object SQLite: estado autoritativo]
  D <--> E[Ponte autenticada MatchZy]
  E <--> F[Servidor CS2]
```

O bot atual já tem Durable Object SQLite. O frontend não tem API de login nem acesso a esse estado; essa ligação será implementada depois. Reusar estado autoritativo evita disputa entre fila web e Discord. Pedidos simultâneos precisam reservar vagas de forma serializada.

Discord OAuth valida identidade no backend e cria sessão segura. Operações exigem sessão e permissão. Resultado vem do servidor, nunca de dados calculados pelo navegador. Sincronização de tela deve respeitar cotas e evitar polling agressivo.

Um processo CS2 só atende uma partida. A segunda pode formar jogadores enquanto espera. Agenda de torneio e fila comum precisam reservar o mesmo recurso sem interromper partida ativa.

Perfis, vínculos Steam, partidas e rating ficam persistidos. Avaliar esquema do armazenamento existente antes de adicionar D1. A nova liga começa em implantação/temporada vazia, sem destruir dados anteriores.

Frontend e backend podem compartilhar Cloudflare; CS2 fica separado. Meta inicial de R$0 dentro das franquias, com limite solicitado de R$20/mês; domínio e jogo separados. Limites da conta também incluem o bot. API web autenticada, retenção de dados e controles de abuso ainda pendentes.
