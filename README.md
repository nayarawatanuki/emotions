<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch principal (`main`).** Comece por aqui para conhecer o projeto e abrir as demos.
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

Desenvolvi o **Emotions** com Kevin Cavalheiro de Camargo como trabalho de
conclusão de curso. O projeto apoia atividades de reconhecimento de emoções com crianças com transtorno do
espectro autista (TEA), sob orientação de profissionais. A criança observa
uma imagem, escolhe a emoção que identifica e pode receber uma recompensa
visual ao concluir a atividade. O profissional acompanha as atividades e
consulta os resultados.

No TCC original, seguimos recomendações do guia GAIA. Os ajustes orientados
pela ABNT e pelas WCAG começaram anos depois, quando retomei o projeto.

## :white_circle: Status do Projeto

> Legacy TCC e Legacy disponíveis para demonstração :white_check_mark:
>
> Modernização integrada à `main`. Publicação e revisão final em andamento :construction:

| Versão | Sobre |
| --- | --- |
| **Legacy TCC** | O projeto original do TCC, com ajustes pontuais de ABNT e WCAG feitos na retomada. Preserva a identidade da apresentação, os botões dourados e o modal com confetes. |
| **Legacy** | A versão que eu gostaria de ter entregue na época do TCC, com melhorias nos componentes, na navegação e na apresentação das atividades. |
| **Modernização** | O frontend continua em React, agora com TypeScript. A API em NestJS usa PostgreSQL no Supabase. Inclui convites, cadastros, atividades, recompensas, resultados e relatórios. |

Acompanhe a modernização pela [documentação da API](backend/README.md) e pela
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
| Legacy TCC | [Abrir Legacy TCC](https://nayarawatanuki.github.io/emotions/abrir/?versao=tcc) | [Branch `legacy-tcc`](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc) |
| Legacy | [Abrir Legacy](https://nayarawatanuki.github.io/emotions/abrir/?versao=legacy) | [Branch `legacy`](https://github.com/nayarawatanuki/emotions/tree/legacy) |
| Modernização | Publicação pendente | [Branch `main`](https://github.com/nayarawatanuki/emotions/tree/main) |

O GitHub Pages hospeda a vitrine. Quando o servidor Oracle está disponível,
cada demo abre sua versão conectada a uma base MySQL privada. Quando o
servidor fica indisponível, a vitrine abre as mesmas telas com dados de
exemplo. O acesso público à demo dispensa login no console da Oracle.

## :rocket: Abrir e rodar o projeto

Para experimentar a atividade do Hulk, abra uma das demos acima. Para
executar a modernização localmente, use Node.js 24 e Yarn Classic 1.22.22.

Configure o backend com a [documentação da API](backend/README.md) e abra
um terminal para cada parte da aplicação:

```bash
# Backend
cd backend
yarn install --frozen-lockfile
yarn start:dev
```

```bash
# Frontend (em outro terminal, na raiz do projeto)
cd frontend
yarn install --frozen-lockfile
yarn dev
```

Abra o endereço exibido pelo Vite. Consulte a [documentação do frontend](frontend/README.md)
para as rotas e os comandos de validação. Para rodar as versões históricas,
use a documentação da branch correspondente.

## :keyboard: Tecnologias utilizadas

- **Legacy TCC e Legacy:** React, React Router, Vite, Express, Sequelize e MySQL.
- **Modernização:** React, TypeScript, React Router, Vite, NestJS, Express,
  TypeORM e PostgreSQL no Supabase.
- **Hospedagem e entrega:** GitHub Pages, Oracle Cloud, MySQL HeatWave e GitHub
  Actions.

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki) e Kevin Cavalheiro de
Camargo desenvolveram juntos o Emotions como TCC.

Nayara desenvolveu o Legacy e a Modernização após o TCC.
