<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch da vitrine (`gh-pages`).** Ela contém a página pública e os arquivos das demos públicas.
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

- `Acesso da criança` — Permite escolher um perfil de demonstração e
  entrar em suas atividades sem senha.
- `Acesso profissional` — Abre a área de consulta com os perfis fictícios, atividades e resultados de exemplo.
- `Recompensa` — Apresenta a imagem e a mensagem da atividade após a
  resposta correta. No Legacy, também é possível reabrir a recompensa de
  uma atividade concluída quando ela está disponível.

🎀 **Experimente a atividade da apresentação.** Na demo, entre pelo acesso da
criança, escolha o perfil **Criança (atividade do Hulk)**, abra **Atividade 1** e escolha **Raiva** na imagem do Hulk. A
recompensa exibe a mensagem **“Olá, eu sou a raiva!”**.

Cada versão consulta o próprio schema no Supabase, com **6 perfis fictícios,
11 atividades e 11 recompensas**. O perfil Criança mantém a atividade original
do Hulk. Os outros cinco perfis têm duas atividades exclusivas cada. Os botões dispensam senha, e o
progresso das novas respostas fica na sessão de quem está experimentando.

O primeiro acesso, a lista de atividades e o modal da recompensa foram
testados nas duas demos em uma janela anônima do Chrome. A revisão inclui
teclado, foco, contraste e responsividade. A avaliação com leitor de tela e
a verificação integral de WCAG e ABNT seguem em aberto.

As novas atividades incluem Cinderela, Ariel e o Chapeleiro Maluco, com uma
personagem por imagem. As fontes das imagens estão nos [créditos](contingencia/media/CREDITOS.md).

## :open_file_folder: Acesso ao Projeto

🌷 **Online:** [Abrir a vitrine do Emotions](https://nayarawatanuki.github.io/emotions/)

| Versão | Demonstração | Código-fonte |
| --- | --- | --- |
| Legacy | [Abrir Legacy](https://nayarawatanuki.github.io/emotions/demos/legacy/) | [Branch `legacy`](https://github.com/nayarawatanuki/emotions/tree/legacy) |
| Legacy TCC | [Abrir Legacy TCC](https://nayarawatanuki.github.io/emotions/demos/tcc/) | [Branch `legacy-tcc`](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc) |
| Modernização | [Abrir demonstração](https://nayarawatanuki.github.io/emotions/demos/modern/) | [Branch `main`](https://github.com/nayarawatanuki/emotions/tree/main) |

O GitHub Pages hospeda as três demonstrações. TCC e Legacy consultam uma
Supabase Edge Function de leitura e usam os dados locais se a consulta falhar.
A demonstração moderna usa uma cópia dos mesmos perfis, atividades e recompensas
fictícios. As três demonstrações guardam respostas e progresso no localStorage
do navegador, com armazenamento separado por versão. Os cadastros fictícios
das vitrines ficam disponíveis para consulta.

## :rocket: Abrir e rodar o projeto

Para experimentar as atividades, escolha uma demo na tabela acima. Para
rodar o código localmente, use a documentação da branch correspondente. Ao
publicar mudanças nos dados de demonstração, rode `node contingencia/refresh-demo-data.mjs`
para atualizar as cópias de contingência. Gere os builds com
`python3 contingencia/build-demos.py CAMINHO_LEGACY CAMINHO_TCC`, usando
checkouts das respectivas branches com as dependências instaladas. Na branch
`main`, rode `yarn build:pages-demo` dentro de `frontend` e publique a saída
de `frontend/dist` em `demos/modern`.

## :keyboard: Tecnologias utilizadas

- **Legacy e Legacy TCC:** React, React Router, Vite, Express, Sequelize e PostgreSQL (Supabase).
- **Modernização:** React, TypeScript, React Router, Vite, NestJS, Express,
  TypeORM e PostgreSQL (Supabase).
- **Hospedagem e entrega:** GitHub Pages e GitHub Actions.

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki)
