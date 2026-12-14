<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch Legacy TCC (`legacy-tcc`). Esta versão preserva a experiência da apresentação de 2021.**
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

O **Emotions** nasceu em 2021 como Trabalho de Conclusão de Curso em Análise e Desenvolvimento de Sistemas no IFSP, câmpus Bragança Paulista. A proposta era dar ao especialista uma ferramenta web responsiva para montar exercícios de reconhecimento de emoções para crianças com transtorno do espectro autista (TEA) e acompanhar sua realização também fora das sessões.

Cada atividade é modular. O profissional escolhe qual emoção trabalhar, prepara a imagem e define as alternativas e a recompensa de acordo com os interesses da criança. A personalização permite trabalhar a mesma emoção com contextos visuais diferentes.

A dupla levantou requisitos com um especialista, passou por protótipos em papel, wireframes e um protótipo navegável e incorporou seu feedback. O desenvolvimento seguiu Programação Extrema (XP) com acompanhamento em Kanban. A equipe adotou recomendações do [guia GAIA](https://talitapagani.com/gaia/) no trabalho original. A avaliação com o especialista tratou do protótipo e dos requisitos. O relatório deixou testes mais amplos de usabilidade como trabalho futuro.

## :white_circle: Status do Projeto

> Experiência do TCC preservada e disponível para demonstração :white_check_mark:

O Legacy TCC reapresenta a interface de 2021 com os ajustes essenciais de acessibilidade, segurança e operação feitos na retomada. Os botões dourados, a sequência da atividade e o modal de recompensa com confetes continuam a identificar esta versão.

A revisão posterior à apresentação usa a [ABNT NBR 17225](https://abnt.org.br/lancamento-da-abnt-nbr-17225/) e [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
como referências para teclado, foco, contraste, redimensionamento e conforto visual.
A validação manual com leitores de tela e a verificação integral de conformidade
seguem abertas.

## :hammer: Funcionalidades e Demonstração da Aplicação

| Área | Funcionalidades |
| --- | --- |
| **Profissional** | Acesso com conta, cadastro e consulta de crianças, edição e exclusão de registros. O cadastro reúne identificação, código de acesso, grau, data de nascimento, responsável e observações. |
| **Atividades** | Criação e exclusão de exercícios por criança. O profissional cadastra título, emoção, imagem, três alternativas com uma resposta correta e uma recompensa com imagem e mensagem. |
| **Criança** | Acesso com código, lista de atividades e exercício visual. O fluxo original apresenta uma dica visual após uma tentativa incorreta e abre a recompensa após o acerto. |
| **Acompanhamento** | Estado de realização e consulta à resposta registrada, à quantidade de tentativas e ao tempo decorrido. |

### O que mudou na retomada

| Antes | Decisão e motivo |
| --- | --- |
| Implantação original no Heroku e banco ClearDB | A hospedagem original deixou de estar disponível. A vitrine no GitHub Pages voltou a abrir a experiência, com catálogo no Supabase e contingência para falhas de consulta. |
| Uploads ligados à AWS | O backend passou a gerir os arquivos das atividades. A integração e as credenciais antigas saíram do fluxo atual para reduzir dependências de implantação. |
| Credenciais e acesso da implementação original | A retomada acrescentou sessões, verificação de papéis e exclusão de credenciais das respostas da API. O armazenamento de credenciais da aplicação histórica segue o formato original. Use a demo pública com os perfis fictícios. |
| Controles e tabelas da apresentação original | A estrutura visual foi preservada. A retomada adicionou controles reutilizáveis, rótulos, foco visível, navegação por teclado e ajustes para telas estreitas. |
| Referência original de acessibilidade centrada no GAIA | ABNT e WCAG entraram anos depois para orientar melhorias graduais sem descaracterizar a apresentação. |

## :open_file_folder: Acesso ao Projeto

🌷 **Online:** [Abrir a vitrine do Emotions](https://nayarawatanuki.github.io/emotions/)

| Versão | Demonstração | Código-fonte |
| --- | --- | --- |
| Legacy TCC | [Abrir Legacy TCC](https://nayarawatanuki.github.io/emotions/demos/tcc/) | [`legacy-tcc`](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc) |
| Legacy | [Abrir Legacy](https://nayarawatanuki.github.io/emotions/demos/legacy/) | [`legacy`](https://github.com/nayarawatanuki/emotions/tree/legacy) |
| Modernização | Publicação pendente | [`main`](https://github.com/nayarawatanuki/emotions/tree/main) |

As duas demos públicas usam perfis fictícios e dispensam senha. O GitHub Pages entrega as telas, e uma Edge Function de leitura consulta o catálogo da versão no Supabase. Se a consulta falhar, a interface usa uma cópia local do mesmo catálogo. As respostas da visita ficam na sessão do navegador.

🎀 **Experimente o exemplo da apresentação.** Entre no acesso da criança, escolha **Criança**, abra **Atividade 1** e selecione **Raiva** na imagem do Hulk. A recompensa apresenta a mensagem **“Olá, eu sou a raiva!”**. Os outros cinco perfis têm duas atividades exclusivas cada.

[Créditos das imagens de demonstração](https://github.com/nayarawatanuki/emotions/blob/gh-pages/contingencia/media/CREDITOS.md) · [Histórico da evolução do projeto](https://github.com/nayarawatanuki/emotions/issues/2)

## :rocket: Abrir e rodar o projeto

Use Node.js 24 e Yarn Classic 1.22.22. A demonstração pública pode ser usada diretamente pelo navegador.

```bash
git clone --branch legacy-tcc https://github.com/nayarawatanuki/emotions.git
cd emotions
yarn install --frozen-lockfile
yarn test
yarn build
```

Para usar o aplicativo completo localmente, prepare uma base MySQL de desenvolvimento, copie [`.env.example`](.env.example) para `.env`, preencha as variáveis da base privada e aplique as migrations.

```bash
yarn sequelize-cli db:migrate
yarn startBack
```

Em outro terminal, execute `yarn start` e abra o endereço indicado pelo Vite. Use somente contas e dados fictícios no ambiente local desta versão histórica.

### PostgreSQL no Supabase

O perfil de produção usa `DB_DIALECT=postgres` e o schema `emotions_tcc`. Use a conexão direta ou o pooler em modo sessão, conforme a rede do servidor. Configure as variáveis `PG*` do exemplo e a CA em `PGSSLROOTCERT` para verificar o certificado TLS. Aplique as migrations com uma role administrativa separada e conceda à aplicação acesso limitado ao seu schema. Mantenha o schema fora da Data API pública.

[Conexões PostgreSQL no Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)

## :keyboard: Tecnologias utilizadas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, React Router, Vite e componentes de interface em JavaScript |
| API | Node.js, Express e Sequelize |
| Dados | PostgreSQL no Supabase para produção e MySQL como opção de desenvolvimento local |
| Entrega | GitHub Actions para validação e GitHub Pages para a demonstração pública |

**Referências do trabalho:** CAMARGO, Kevin Cavalheiro de; WATANUKI, Nayara Marinho. *Ferramenta de gerenciamento de atividades modulares em reconhecimento de emoções para auxiliar no tratamento de pessoas com transtorno do espectro autista (TEA).* Relatório técnico-científico e apresentação de TCC, IFSP, câmpus Bragança Paulista, 2021. A descrição acompanha os requisitos da apresentação e as telas registradas no capítulo 4 do relatório.

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki) e Kevin Cavalheiro de Camargo desenvolveram juntos o Emotions como TCC.

Nayara desenvolveu o Legacy e a Modernização após o TCC.

O TCC contou com a orientação de Talita de Paula Cypriano de Souza e a coorientação de José Erick de Souza Lima.
