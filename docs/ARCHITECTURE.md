# Arquitetura de integração

```mermaid
flowchart LR
  A[React] <--> B[Worker: sessões e API]
  C[Discord] <--> B
  B <--> D[Durable Object SQLite: estado autoritativo]
  D <--> E[Ponte autenticada MatchZy]
  E <--> F[Servidor CS2]
```

O bot mantém estado autoritativo em Durable Object SQLite. O Worker do site implementa OAuth Discord com PKCE, sessão assinada e rotas de leitura/entrada/saída. Ele encaminha mudanças à rota privada `/site-api` do bot, usando um segredo partilhado que nunca vai ao navegador. Assim, os painéis do Discord e o site usam a mesma fila e o mesmo rating.

Discord OAuth valida identidade no backend e cria sessão segura. Operações exigem sessão e permissão. Resultado vem do servidor, nunca de dados calculados pelo navegador. Sincronização de tela deve respeitar cotas e evitar polling agressivo.

Um processo CS2 só atende uma partida. A segunda pode formar jogadores enquanto espera. Agenda de torneio e fila comum precisam reservar o mesmo recurso sem interromper partida ativa.

Perfis, vínculos Steam, partidas e ratings ficam no estado do bot. A nova liga usa uma tabela lógica `leagueRatings` que começa vazia, preservando ratings antigos sem os importar. A fila exige que o usuário tenha SteamID64 vinculado e selecionado no bot.

Frontend e backend compartilham Cloudflare; CS2 fica separado. O Worker de site exige `SESSION_SECRET` e `SITE_API_TOKEN`; o bot exige o mesmo `SITE_API_TOKEN`. Defina no app Discord o callback `https://premiere-queue-br.skyzinlegit.workers.dev/auth/callback`. As cotas variam por conta e podem mudar; monitorar uso antes de aumentar tráfego.
