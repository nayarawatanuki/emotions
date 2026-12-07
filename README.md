<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch de modernização (`chore/typescript-migration`).** Esta versão reúne a implementação em TypeScript em andamento.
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

O GitHub Pages hospeda a vitrine. Quando o servidor Oracle está disponível,
cada demo abre sua versão conectada a uma base MySQL privada. Quando o
servidor fica indisponível, a vitrine abre as mesmas telas com dados de
exemplo. O acesso público à demo dispensa login no console da Oracle.

## :rocket: Abrir e rodar o projeto

Para experimentar o fluxo da apresentação, abra uma das demos acima. Para
executar a **modernização** localmente, use **Node.js 24** e **Yarn Classic
1.22.22**.

1. **Clone a branch da modernização.**

   ```bash
   git clone --branch chore/typescript-migration https://github.com/nayarawatanuki/emotions.git
   cd emotions
   ```

2. **Inicie o frontend.**

   ```bash
   cd frontend
   yarn install --frozen-lockfile
   yarn dev
   ```

   Abra **http://127.0.0.1:5173**.

3. **Inicie a API em outro terminal, a partir da raiz do projeto.**

   ```bash
   cd backend
   yarn install --frozen-lockfile
   yarn start:dev
   ```

   A API responde em **http://127.0.0.1:3000**. Para experimentar login,
   convites e dados persistidos, configure seu MySQL de desenvolvimento e
   o `.env` local seguindo os guias do [backend](backend/README.md) e do
   [banco de dados](backend/database/setup/README.md).

4. **Rode as verificações locais.**

   - No frontend, use `yarn lint && yarn test && yarn build`.
   - No backend, use `yarn verify`.

## :keyboard: Tecnologias utilizadas

- **Legacy e Legacy TCC:** React, React Router, Vite, Express, Sequelize e MySQL.
- **Modernização:** React, TypeScript, React Router, Vite, NestJS, Express,
  TypeORM e MySQL.
- **Hospedagem e entrega:** GitHub Pages, Oracle Cloud, MySQL HeatWave e GitHub
  Actions.

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki)
