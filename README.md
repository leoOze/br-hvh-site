# [BR hvh] Site

Frontend React + Vite em JavaScript. Este repositório contém os arquivos de trabalho do site e a documentação para continuar o desenvolvimento.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run build
```

O servidor local informa o endereço para abrir no navegador. O build fica em dist, ignorado pelo Git.

## Implementado

Interface BR hvh em verde, seletor local 2v2/5v5, navegação para ranking/partidas/perfil, pool por modo para veto, foto licenciada de Florianópolis e opção undercover. Estados ainda sem integração apresentam aviso ou tela vazia; não há jogadores ou resultados fictícios apresentados como reais.

## Em desenvolvimento

A identidade BR hvh e os modos locais 2v2/5v5 foram aplicados. Login Discord, fila compartilhada, veto multiplayer, ranking real e torneios ainda não estão integrados ao frontend. Fórum e clãs permanecem no planejamento.

## Hospedagem

wrangler.jsonc prepara o build estático para Cloudflare Workers Free. Após configurar sua conta e escolher o nome da implantação:

```sh
npm run build
npx wrangler deploy
```

Não existe deploy automático de produção. O site e o bot podem usar Cloudflare, mas a API web autenticada ainda precisa ser implementada. Não colocar tokens do bot, segredo da ponte ou credenciais administrativas em variáveis públicas VITE_.

Leia [arquitetura](docs/ARCHITECTURE.md), [produto](docs/PROJETO.md), [conceito](docs/CONCEITO-PARCIAL.md) e [estado](docs/STATUS.md).

## Projetos relacionados

- [Bot do Discord](https://github.com/leoOze/br-hvh-discord-bot)
- [Site React](https://github.com/leoOze/br-hvh-site)
- [Servidor CS2](https://github.com/leoOze/br-hvh-cs2-server)

## Imagem

Fotografia de HelenCampos, CC BY-SA 4.0. Fonte, licença e forma de exibição em [atribuição](public/images/ATTRIBUTION.md). A licença da imagem é independente da licença MIT do código.
