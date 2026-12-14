<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch Legacy (`legacy`).** Esta é a versão que eu gostaria de ter entregue na época do TCC.
> [Repositório principal · `main`](https://github.com/nayarawatanuki/emotions/tree/main)

### Índice

- [:pencil: Descrição do Projeto](#pencil-descrição-do-projeto)
- [:white_circle: Status do Projeto](#white_circle-status-do-projeto)
- [:hammer: Funcionalidades e Demonstração da Aplicação](#hammer-funcionalidades-e-demonstração-da-aplicação)
- [:open_file_folder: Acesso ao Projeto](#open_file_folder-acesso-ao-projeto)
- [:rocket: Abrir e rodar o projeto](#rocket-abrir-e-rodar-o-projeto)
- [:keyboard: Tecnologias utilizadas](#keyboard-tecnologias-utilizadas)
- [:woman_technologist: Desenvolvedor(a) do Projeto](#woman_technologist-desenvolvedora-do-projeto)

## :pencil: Descrição do Projeto

Desenvolvi o **Emotions** como trabalho de conclusão de curso. O projeto
apoia atividades de reconhecimento de emoções com crianças com transtorno do
espectro autista (TEA), sob orientação de profissionais. A criança observa
uma imagem, escolhe a emoção que identifica e pode receber uma recompensa
visual ao concluir a atividade. O profissional acompanha as atividades e
consulta os resultados.

## :white_circle: Status do Projeto

> Legacy e Legacy TCC disponíveis para demonstração :white_check_mark:
>
> Modernização em desenvolvimento :construction:

| Versão | Sobre |
| --- | --- |
| **Legacy** | A versão que eu gostaria de ter entregue na época do TCC, com melhorias nos componentes, na navegação e na apresentação das atividades. |
| **Legacy TCC** | O projeto original do TCC com os ajustes mínimos de acessibilidade orientados por ABNT e WCAG, preservando a identidade da apresentação, os botões dourados e o modal com confetes. |
| **Modernização** | Nova implementação em TypeScript. Já inclui a base de autenticação, a ativação por convite, a administração de profissionais e o cadastro de crianças. A migração de atividades, recompensas e resultados segue em andamento. |

Acompanhe a modernização pelo [roteiro técnico](https://github.com/nayarawatanuki/emotions/blob/chore/typescript-migration/MIGRATION.md) e pela
[issue Reviving Emotions 🦋🩵](https://github.com/nayarawatanuki/emotions/issues/2).

## :hammer: Funcionalidades e Demonstração da Aplicação

- `Acesso da criança` — Entra diretamente em **Atividades da Criança** e
  permite escolher uma atividade e responder.
- `Acesso profissional` — Abre a área de consulta do perfil fictício
  **Criança**, com as atividades e os resultados de exemplo.
- `Recompensa` — Apresenta a imagem e a mensagem da atividade após a
  resposta correta. No Legacy, também é possível reabrir a recompensa de
  uma atividade concluída quando ela está disponível.

🎀 **Experimente a atividade da apresentação.** Na demo, entre pelo acesso da
criança, abra **Atividade 1** e escolha **Raiva** na imagem do Hulk. A
recompensa exibe a mensagem **“Olá, eu sou a raiva!”**.

Cada versão abre com **1 perfil fictício, 3 atividades, 1 resultado e 3
recompensas**. Os botões da demo dispensam senha, e o progresso das novas
respostas fica na sessão de quem está experimentando.

O primeiro acesso, a lista de atividades e o modal da recompensa foram
testados nas duas demos em uma janela anônima do Chrome. A revisão inclui
teclado, foco, contraste e responsividade. A avaliação com leitor de tela e
a verificação integral de WCAG e ABNT seguem em aberto.

## :open_file_folder: Acesso ao Projeto

🌷 **Online:** [Abrir a vitrine do Emotions](https://nayarawatanuki.github.io/emotions/)

| Versão | Demonstração | Código-fonte |
| --- | --- | --- |
| Legacy | [Abrir Legacy](https://nayarawatanuki.github.io/emotions/abrir/?versao=legacy) | [Branch `legacy`](https://github.com/nayarawatanuki/emotions/tree/legacy) |
| Legacy TCC | [Abrir Legacy TCC](https://nayarawatanuki.github.io/emotions/abrir/?versao=tcc) | [Branch `legacy-tcc`](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc) |
| Modernização | Em desenvolvimento | [Branch `chore/typescript-migration`](https://github.com/nayarawatanuki/emotions/tree/chore/typescript-migration) |

O GitHub Pages hospeda a vitrine e as demonstrações com dados de exemplo. O
backend usa PostgreSQL no Supabase quando configurado para esse ambiente.

## :rocket: Abrir e rodar o projeto

Abra a demo na tabela acima ou compile o frontend localmente com Node.js 24 e Yarn Classic.

```bash
git clone --branch legacy https://github.com/nayarawatanuki/emotions.git
cd emotions
yarn install --frozen-lockfile
yarn build
```

Para rodar a API local, copie [`.env.example`](.env.example) para `.env`,
configure uma base MySQL de desenvolvimento e rode `yarn startBack`.

## :keyboard: Tecnologias utilizadas

- **Legacy e Legacy TCC:** React, React Router, Vite, Express, Sequelize e PostgreSQL. O MySQL segue disponível no desenvolvimento local.
- **Modernização:** React, TypeScript, React Router, Vite, NestJS, Express,
  TypeORM e PostgreSQL.
- **Hospedagem e entrega:** GitHub Pages, Supabase e GitHub Actions.

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki)


### PostgreSQL no Supabase

Em produção, configure `DB_DIALECT=postgres`. Esta versão usa o
schema `emotions_legacy`, inclusive para o histórico de migrations.

1. Provisione o schema com uma conta de migração e mantenha-o fora dos schemas
   expostos pela Data API do Supabase. Use uma role de execução com acesso apenas
   às tabelas e sequências deste schema.
2. Configure `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` e
   `PGSSLROOTCERT` no ambiente. O último campo aponta para o certificado CA do
   banco. Use o endpoint direto ou o pooler em modo sessão conforme a rede do
   backend.
3. Execute `yarn sequelize-cli db:migrate` com a role de migração. Depois,
   importe os dados da versão, valide a integridade e ajuste as sequências
   antes de apontar o servidor para o PostgreSQL com a role de execução.

Consulte a [configuração de conexões do Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres).

As imagens das atividades de demonstração foram adaptadas de *Steamboat Willie* (1928), de Walt Disney e Ub Iwerks. [Quadro do Mickey](https://commons.wikimedia.org/wiki/File:Mickey_Mouse_as_he_appears_in_Steamboat_Willie_(1928).jpg), [quadro do capitão](https://commons.wikimedia.org/wiki/File:Earlypete.jpg) e [quadro do convés](https://commons.wikimedia.org/wiki/File:Pete_in_Steamboat_Willie_(1928)_(cropped).jpg). As recompensas ilustram personagens de *Divertida Mente*.
