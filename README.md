<h1 align="center">
  <img src="https://nayarawatanuki.github.io/emotions/spectrum-ribbon.png" width="80" alt="Fitinha colorida do Emotions">
  <br>
  Emotions 🦋🩵
</h1>

<p align="center"><strong>Cada emoção, uma descoberta.</strong> ✨</p>

> **Você está na branch principal (`main`). Aqui está a modernização do Emotions e a entrada para as três versões.**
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

Nayara Watanuki e Kevin Cavalheiro de Camargo desenvolveram o projeto e o apresentaram como **Emoções** no TCC de 2021. No GitHub, o repositório se chama **Emotions**. A ferramenta permite que profissionais proponham atividades visuais de reconhecimento de emoções a crianças com transtorno do espectro autista (TEA). As atividades, as respostas e os resultados dão suporte ao acompanhamento profissional.

A retomada recuperou a experiência de 2021 depois da perda da hospedagem original. O Legacy reúne a versão que eu gostaria de ter entregue naquela época. A modernização parte dessa segunda versão e preserva a lógica das áreas da criança e do profissional, com uma API tipada, acessos separados, armazenamento privado e componentes compartilhados.

O TCC original foi orientado pelo [guia GAIA](https://talitapagani.com/gaia/). ABNT e WCAG passaram a orientar a revisão anos depois, na retomada.

## :white_circle: Status do Projeto

> Legacy TCC e Legacy disponíveis para demonstração :white_check_mark:
>
> Modernização integrada à `main`. Demonstração pública com dados fictícios no GitHub Pages.

| Versão | O que representa |
| --- | --- |
| **Legacy TCC** | A experiência universitária de 2021, com botões dourados, atividade do Hulk e recompensa com confetes. Recebeu ajustes essenciais na retomada. |
| **Legacy** | A versão que eu gostaria de ter entregue no TCC. Melhora a navegação e a consulta de atividades e acrescenta reabertura de recompensa e relatório imprimível. |
| **Modernização** | A evolução do Legacy para React com TypeScript e API NestJS. Acrescenta convites, papéis, cadastros protegidos, histórico de execuções e armazenamento privado. |

A revisão posterior à apresentação usa a [ABNT NBR 17225](https://abnt.org.br/lancamento-da-abnt-nbr-17225/) e [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
como referências para teclado, foco, contraste, redimensionamento e conforto visual.
A validação manual com leitores de tela e a verificação integral de conformidade
seguem abertas.

## :hammer: Funcionalidades e Demonstração da Aplicação

| Fluxo | Legacy TCC | Legacy | Modernização |
| --- | --- | --- | --- |
| **Acesso** | Conta profissional e código de acesso da criança, com o formato de credencial histórico. | Sessões protegidas e credenciais com hash no backend. | Administração, profissional e criança com acessos isolados. Convites de ativação de uso único. |
| **Cadastro** | Cadastro, consulta, edição e exclusão. | Consulta com ações no contexto do perfil. | Abas **Ativas** e **Arquivadas**, edição em modal, restauração e fotos com acesso privado. |
| **Atividade** | Imagem, três alternativas, dica visual e recompensa. | Controles compartilhados, melhor leitura em telas estreitas e reabertura da recompensa. | Exercício sem contagem regressiva, até três tentativas por execução, feedback e repetição com histórico preservado. A aba **Medalhinhas** mostra uma conquista por emoção reconhecida, com a imagem da recompensa. |
| **Acompanhamento** | Estado, resposta, tentativas e tempo registrado. | Relatório imprimível e consulta à recompensa. | Histórico por execução e relatório com a atividade, as tentativas e a recompensa quando disponível. |
| **Interface** | Estética da apresentação de 2021. | Componentes reutilizáveis e refinamento das áreas. | Moldura comum para criança e profissional, tema azul, foco visível e confetes que respeitam a preferência por movimento reduzido. |

Na recompensa, os confetes se espalham pelas laterais do modal em uma única sequência de até 4,56 segundos. Com a preferência de movimento reduzido, a celebração tem confetes estáticos. [Controle de movimento](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [Pausar, parar ou ocultar](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

### O que saiu da arquitetura moderna

| Antes | Substituição e motivo |
| --- | --- |
| Código de acesso definido pelo profissional no cadastro | Convites com expiração e uso único separam o cadastro da ativação. A aplicação revoga acessos quando o cadastro é arquivado. |
| Exclusão direta de cadastro | Arquivamento reversível mantém o histórico e permite recuperar o cadastro quando necessário. |
| Resultado associado ao exercício sem sequência de execuções | Resultados e tentativas são registros separados. Assim, a criança pode repetir a atividade e o profissional consultar cada execução. |
| Dica visual automática com a resposta após o erro | O fluxo moderno usa feedback por tentativa e encerra após o acerto ou a terceira tentativa. |
| URLs públicas de arquivos da aplicação autenticada | Imagens ficam em armazenamento privado e são entregues por rotas que verificam o acesso. As imagens das demos públicas são usadas com os dados fictícios. |
| Heroku, ClearDB, AWS e a implantação posterior na Oracle | A vitrine usa GitHub Pages e os dados das demonstrações usa Supabase. Cada versão tem seu próprio schema, com os mesmos dados fictícios. MySQL segue como opção de desenvolvimento onde documentado. |
| Componentes de interface repetidos e código JavaScript da implementação histórica | Componentes compartilhados e contratos em TypeScript concentram regras de interface e integração. As versões históricas ficam disponíveis em branches próprias. |

### Como usei IA

Usei o Codex como apoio de engenharia na retomada. Dividi o trabalho em entregas revisáveis por assunto, com requisitos e referências explícitos. Comparei propostas com o Legacy, revisei os diffs e usei testes e validação visual para conferir o resultado antes de integrar. As decisões de produto, identidade e aprovação das mudanças ficaram comigo.

| Aplicação de IA | Método de validação |
| --- | --- |
| Mapear fluxos existentes, propor componentes e apoiar a refatoração | Comparar as telas em Chrome, percorrer os acessos por teclado e verificar se tabelas, ações e diálogos preservam os fluxos da criança e do profissional. |
| Apoiar autenticação, migrations e integração com PostgreSQL | Revisar os contratos da API e as permissões, rodar testes HTTP e de integração e conferir os efeitos dos dados nos schemas de demonstração. |
| Revisar acessibilidade, segurança e documentação | Conferir as fontes oficiais, distinguir verificações manuais das automatizadas e confrontar o README com o código, as demos e os registros de entrega. |

A IA foi usada durante o desenvolvimento. As respostas corretas e as recompensas do produto são definidas pelo profissional ao montar a atividade.

### Os desafios que mais exigiram revisão

- **Modernizar sem descaracterizar.** A primeira revisão visual mudou demais algumas telas. Voltei ao Legacy como referência para as janelas, os fluxos e os confetes. A moldura compartilhada, o azul e a fitinha dão unidade à modernização.
- **Manter a vitrine disponível.** A instabilidade da hospedagem anterior levou à separação entre a interface, os dados de demonstração e aplicação autenticada. A vitrine passou a consultar o Supabase e usar os mesmos dados fictícios em contingência.
- **Migrar dados sem misturar versões.** Os schemas são independentes e os dados de demonstração foram comparados entre as três versões. Na aplicação autenticada, o histórico de resultados, as tentativas e as imagens privadas têm regras de acesso próprias.

[Registro das decisões e entregas](https://github.com/nayarawatanuki/emotions/issues/2)

## :open_file_folder: Acesso ao Projeto

🌷 **Online:** [Abrir a vitrine do Emotions](https://nayarawatanuki.github.io/emotions/)

| Versão | Demonstração | Código-fonte |
| --- | --- | --- |
| Legacy TCC | [Abrir Legacy TCC](https://nayarawatanuki.github.io/emotions/demos/tcc/) | [`legacy-tcc`](https://github.com/nayarawatanuki/emotions/tree/legacy-tcc) |
| Legacy | [Abrir Legacy](https://nayarawatanuki.github.io/emotions/demos/legacy/) | [`legacy`](https://github.com/nayarawatanuki/emotions/tree/legacy) |
| Modernização | [Abrir demonstração](https://nayarawatanuki.github.io/emotions/demos/modern/) | [`main`](https://github.com/nayarawatanuki/emotions/tree/main) |

As três demonstrações públicas usam os mesmos perfis e atividades fictícios e dispensam senha. TCC e Legacy consultam os dados no Supabase, com uma cópia local de contingência. A demonstração moderna usa uma cópia desses dados. As três vitrines guardam o progresso no navegador, em localStorage, com armazenamento separado por versão.

🎀 **Experimente o exemplo da apresentação.** Entre no acesso da criança, escolha **Criança**, abra **Atividade 1** e selecione **Raiva** na imagem do Hulk. A recompensa apresenta a mensagem **“Olá, eu sou a raiva!”**. Os outros cinco perfis têm duas atividades exclusivas cada.

[Créditos das imagens de demonstração](https://github.com/nayarawatanuki/emotions/blob/gh-pages/contingencia/media/CREDITOS.md) · [Histórico da evolução do projeto](https://github.com/nayarawatanuki/emotions/issues/2)

## :rocket: Abrir e rodar o projeto

Use Node.js 24 e Yarn Classic 1.22.22. Configure o banco PostgreSQL, a autenticação e o armazenamento de imagens seguindo a [documentação da API](backend/README.md).

```bash
# Backend
cd backend
yarn install --frozen-lockfile
yarn start:dev
```

```bash
# Frontend, em outro terminal na raiz do projeto
cd frontend
yarn install --frozen-lockfile
yarn dev
```

Abra o endereço exibido pelo Vite. O projeto usa um proxy local para a API. Consulte o [guia do frontend](frontend/README.md) para as rotas e a configuração da hospedagem.

### Validação do código

- **Backend:** em `backend/`, execute `yarn verify` para tipos, lint, testes unitários, testes HTTP e build.
- **Frontend:** em `frontend/`, execute `yarn lint`, `yarn test` e `yarn build`.
- **Dependências de produção:** execute `yarn audit --groups dependencies` em cada pacote. A CI da modernização repete essas verificações.

## :keyboard: Tecnologias utilizadas

| Camada | Tecnologia e decisão |
| --- | --- |
| Interface | React, TypeScript, React Router, Vite e CSS nativo. Componentes compartilhados incluem tabelas, abas, paginação, botões e o layout das áreas de acesso. |
| API | NestJS com Express, módulos de domínio e TypeORM. A separação mantém os contratos HTTP, as regras de negócio e a persistência em camadas identificáveis. |
| Dados | PostgreSQL no Supabase. A API usa paginação por cursor nas listagens modernas e armazenamento privado de imagens, com credenciais fornecidas pelo ambiente. |
| Entrega | GitHub Actions, Dependabot e vitrine no GitHub Pages. As demos Legacy consultam uma Edge Function de leitura, que um workflow agendado também chama três vezes por dia para o plano Free do Supabase não pausar o projeto. A demo moderna usa uma cópia dos mesmos dados fictícios. Respostas e medalhinhas permanecem no navegador. |

[Recomendações de acessibilidade WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [ABNT NBR 17225](https://abnt.org.br/lancamento-da-abnt-nbr-17225/) · [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)

## :woman_technologist: Desenvolvedor(a) do Projeto

:star: [Nayara Watanuki](https://github.com/nayarawatanuki) e Kevin Cavalheiro de Camargo desenvolveram juntos o Emotions como TCC.

Nayara desenvolveu o Legacy e a Modernização após o TCC.
