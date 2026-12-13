# Emotions — frontend

React, TypeScript e Vite, com CSS nativo e verificações pelo Oxlint.

## Executar

Use Node.js 24 e Yarn Classic 1.22.22. Dentro de `frontend/`:

```sh
yarn install --frozen-lockfile
yarn dev
```

Abra o endereço exibido pelo Vite, normalmente `http://localhost:5173`.

```sh
yarn lint
yarn build
yarn preview
```

O build verifica os tipos e gera `dist/`. Preview serve o build localmente.

## Organização

- `src/pages/`: páginas da aplicação e seus estilos.
- `src/components/`: componentes reutilizáveis, separados por responsabilidade.
- `src/index.css`: estilos globais e foco de teclado.
- `src/App.tsx`: composição da aplicação.

## Aplicação

O frontend usa a API por meio de `/api` na mesma origem. Em desenvolvimento,
o Vite encaminha essas requisições para o backend local. Consulte a
[documentação da API](../backend/README.md) para configurar autenticação,
PostgreSQL e armazenamento privado antes de testar os fluxos com login.

## Navegação

- `/` apresenta o projeto.
- `/login` abre o acesso de adultos.
- `/child/login` abre o acesso da criança.
- `/activate-account` permite ativar um convite.
- `/workspace` abre a administração ou a área profissional conforme o papel da conta.
- `/child` abre atividades e recompensas da criança.
- `/mapa` lista os caminhos públicos.

Use `yarn lint`, `yarn test` e `yarn build` para validar mudanças.
A rodada completa de acessibilidade e a validação no ambiente público
continuam em andamento.
