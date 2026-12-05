# [BR hvh] Site

Frontend React + Vite em JavaScript. Este repositório contém os arquivos de trabalho do site e a documentação para continuar o desenvolvimento.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run build
```

O servidor local informa o endereço para abrir no navegador. O build fica em dist, ignorado pelo Git.

## Implementado

- Login Discord via OAuth2 Authorization Code com PKCE e sessão assinada no Worker.
- Fila 2v2/5v5 compartilhada com os painéis do bot: lista pública de busca, entrada por **Puxar** e saída.
- Formação de partida pela rotina existente quando os jogadores suficientes estão na fila e o servidor está disponível.
- Ranking BR hvh novo separado dos ratings antigos, iniciado em 1000; histórico e resultados vêm do estado autoritativo do bot.
- Perfil pessoal, estado do servidor e telas de lobby, ranking e partidas.

Para acessar o site, entre com Discord e conclua a entrada no servidor da comunidade. O bot valida a associação no servidor configurado. Para buscar, também é preciso vincular e selecionar seu SteamID64 pelo comando `/steam`. O veto e os capitães continuam no Discord após a formação.

## Próximas etapas

Torneios, fórum, clãs e temporadas permanecem no planejamento. A implantação do site não implica que esses recursos estejam prontos.

## Cloudflare

O `wrangler.jsonc` publica o React estático e a API no mesmo Worker. Configure os segredos `SESSION_SECRET` e `SITE_API_TOKEN` no Worker do site e o mesmo `SITE_API_TOKEN` no Worker do bot. `SESSION_SECRET` deve ser aleatório e privado; não use valores `VITE_*` para segredos. O bot já publica a rota privada `/site-api`.

Cadastre como redirect URI do aplicativo Discord:

`https://premiere-queue-br.skyzinlegit.workers.dev/auth/callback`

Para publicar:

```sh
npm run build
npx wrangler deploy
```

O plano e as cotas aplicáveis dependem da conta Cloudflare. Não colocar tokens do bot, segredo da ponte ou credenciais administrativas em variáveis públicas `VITE_*`.

Leia [arquitetura](docs/ARCHITECTURE.md), [produto](docs/PROJETO.md), [conceito](docs/CONCEITO-PARCIAL.md) e [estado](docs/STATUS.md).

## Projetos relacionados

- [Bot do Discord](https://github.com/leoOze/br-hvh-discord-bot)
- [Site React](https://github.com/leoOze/br-hvh-site)
- [Servidor CS2](https://github.com/leoOze/br-hvh-cs2-server)

## Imagem

A foto do título do Brasil e a referência do mascote foram fornecidas pelo mantenedor. O mascote dourado é um recorte refeito a partir dessa referência. As miniaturas dos mapas vêm das telas de seleção do Counter-Strike 2 e pertencem aos respectivos titulares. A licença MIT cobre o código do projeto.
