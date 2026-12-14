<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch Legacy (`legacy`). Esta é a versão que eu gostaria de ter entregue na época do TCC.**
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

O **Legacy** é a versão que eu gostaria de ter entregue em 2021. Parte do [Legacy TCC, a versão original restaurada](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc). O profissional ainda monta uma atividade de reconhecimento de emoções para cada criança, e a criança responde olhando uma imagem antes de receber sua recompensa.

A evolução se concentra no uso diário. A área profissional reúne os dados necessários para decidir o próximo passo, enquanto a criança encontra um fluxo de resposta e recompensa sem precisar atravessar outras telas.

## :white_circle: Status do Projeto

> Legacy disponível para demonstração :white_check_mark:

A versão mantém a base técnica em React e Express. Ela amplia a experiência de consulta, revisão e impressão, com padrões de interface compartilhados.

A revisão posterior à apresentação usa a [ABNT NBR 17225](https://abnt.org.br/lancamento-da-abnt-nbr-17225/) e [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
como referências para teclado, foco, contraste, redimensionamento e conforto visual.
A validação manual com leitores de tela e a verificação integral de conformidade
seguem abertas.

## :hammer: Funcionalidades e Demonstração da Aplicação

| Fluxo | Como era no TCC | O que mudou no Legacy e por quê |
| --- | --- | --- |
| **Cadastro e consulta** | A tabela dava acesso aos cadastros e às atividades. | A lista resume informações úteis ao profissional e usa tabelas reutilizáveis, paginação e estados vazios para dar consistência às consultas. |
| **Responder à atividade** | A criança escolhia uma alternativa e recebia feedback na tela. | Controles de emoção mais fáceis de distinguir, layout responsivo e navegação de teclado ajudam a manter o foco no quadro e nas respostas. |
| **Recompensa** | O modal celebrava o acerto durante a atividade. | A imagem e a mensagem podem ser reabertas em atividades concluídas. A versão mantém a celebração e oferece tratamento para movimento reduzido. |
| **Resultados e relatório** | O especialista consultava resposta, tentativas e tempo na lista. | A área profissional explicita a ação **Ver recompensa** e permite **Imprimir relatório** com imagem, alternativas, resultados, observações e recompensa disponível. |
| **Navegação e feedback** | As telas foram construídas para a apresentação original. | Cabeçalhos, botões, campos e diálogos padronizados reduzem diferenças entre telas. Os diálogos agrupam confirmações e recompensas no contexto de uso. |

### O que saiu e por quê

| Substituição | Motivo |
| --- | --- |
| Controles feitos separadamente em cada tela | A reutilização de componentes reduz divergências de estilo, foco, espaçamento e comportamento. |
| Recompensa acessível apenas no momento do acerto | A consulta posterior evita refazer o exercício para mostrar a imagem. |
| Consulta do resultado restrita ao contexto da lista | A versão imprimível permite revisar a atividade completa junto aos dados da execução. |
| AWS para upload e Oracle/MySQL para a vitrine | A API passou a gerir uploads, e a vitrine passou a consultar PostgreSQL no Supabase. A cópia de contingência usa os mesmos dados fictícios e as mesmas telas. |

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
git clone --branch legacy https://github.com/nayarawatanuki/emotions.git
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

Em outro terminal, execute `yarn start` e abra o endereço indicado pelo Vite. Use contas do ambiente local para entrar na aplicação.

### PostgreSQL no Supabase

O perfil de produção usa `DB_DIALECT=postgres` e o schema `emotions_legacy`. Use a conexão direta ou o pooler em modo sessão, conforme a rede do servidor. Configure as variáveis `PG*` do exemplo e a CA em `PGSSLROOTCERT` para verificar o certificado TLS. Aplique as migrations com uma role administrativa separada e conceda à aplicação acesso limitado ao seu schema. Mantenha o schema fora da Data API pública.

[Conexões PostgreSQL no Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)

## :keyboard: Tecnologias utilizadas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, React Router, Vite e componentes de interface em JavaScript |
| API | Node.js, Express e Sequelize |
| Dados | PostgreSQL no Supabase para produção e MySQL como opção de desenvolvimento local |
| Entrega | GitHub Actions para validação e GitHub Pages para a demonstração pública |

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki) e Kevin Cavalheiro de Camargo desenvolveram juntos o Emotions como TCC.

Nayara desenvolveu o Legacy e a Modernização após o TCC.
