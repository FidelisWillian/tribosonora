# Musikcom Stack Tecnológica e Arquitetura Inicial

**Status:** direção tecnológica aprovada para iniciar o projeto  
**Data:** 6 de novembro de 2026  
**Objetivo:** servir como referência persistente para as conversas e decisões futuras sobre o desenvolvimento do Musikcom.

## 1. Contexto do projeto

O Musikcom será uma comunidade musical que reúne descoberta de artistas e eventos, conexão entre músicos, anúncios e serviços musicais, além de ferramentas para a comunidade. O projeto será iniciado do zero nesta pasta. Nenhum código do workspace anterior deve ser copiado automaticamente para cá.

As referências funcionais e visuais atuais são:

- `Musikcom_Documentacao_Tecnica_V1_00_v2_3.docx`: regras e modelos funcionais consolidados. O documento informa que algumas decisões permanecem em aberto.
- `Mockup/TriboSonora_V8_29.html`: referência visual mais recente enviada para a interface. A documentação técnica foi conferida com uma versão anterior do mockup (V7.95), então diferenças entre as versões precisam ser verificadas.

A documentação funcional define as regras aprovadas. O HTML define a aparência e demonstra fluxos de interface. Ações simuladas, dados fictícios e conteúdo de demonstração no mockup não comprovam comportamento de produção. Quando as fontes divergirem, registrar a divergência e seguir a regra formal aprovada; não inventar um comportamento para preencher lacunas.

## 2. Direção tecnológica aprovada

| Camada | Tecnologia | Estado |
|---|---|---|
| Interface web | React com TypeScript | Aprovada como direção |
| Estilos e apresentação | CSS organizado por componentes/áreas | Manter CSS; organizar e preservar a fidelidade visual ao mockup |
| API | Node.js em versão LTS, com TypeScript e NestJS | Aprovada como direção |
| Banco de dados relacional | PostgreSQL | Aprovado como direção; versão será escolhida ao iniciar a implementação |
| Comunicação entre interface e servidor | API REST | Aprovada como direção |
| Arquitetura inicial | Monólito modular | Aprovada como direção; não iniciar com microsserviços |

As versões exatas de Node.js, React, NestJS, PostgreSQL e das ferramentas de desenvolvimento devem ser escolhidas e registradas quando a implementação começar. Para Node.js, usar uma versão LTS suportada na data da implantação.

## 3. Motivos e responsabilidades de cada camada

### Interface

React organiza telas e interações em componentes. TypeScript será usado para tipar componentes, dados e chamadas à API. A marcação continuará baseada em HTML por meio de JSX/TSX, e CSS continuará responsável pela apresentação visual.

A migração do mockup deve preservar seu resultado visual e os fluxos aprovados, enquanto organiza a estrutura em componentes. Não é necessário copiar literalmente o arquivo HTML monolítico ou manter todos os remendos históricos de CSS como estão.

### API

Node.js executará o servidor. NestJS fornecerá a estrutura da aplicação e a separação por módulos funcionais. TypeScript será usado também no servidor, permitindo manter uma linguagem principal para interface e API.

A API será responsável por autenticação/autorização, validações de negócio, integrações externas, persistência e respostas REST. Regras importantes nunca devem depender somente de validações no navegador.

### Banco de dados

PostgreSQL armazenará os dados persistentes do Musikcom e aplicará chaves, relacionamentos, índices e restrições de unicidade definidas para cada módulo. Dados no navegador, `localStorage` ou registros demonstrativos não serão a fonte de dados de produção.

### Arquitetura inicial

O monólito modular mantém uma aplicação de servidor, organizada por domínios com limites claros. Cada módulo pode evoluir de forma independente dentro do mesmo sistema. A separação em serviços distribuídos só deve ser reavaliada se necessidades reais de escala, operação ou organização da equipe justificarem essa complexidade.

## 4. Domínios funcionais previstos

A organização exata do código será definida antes da primeira implementação, mas os limites iniciais devem acompanhar os módulos do produto, por exemplo:

- Contas, cadastro e autenticação
- Perfil do usuário e avatares
- UFs, cidades e localização compartilhada
- Convites, indicações e Claves
- Anúncios e categorias
- Eventos — Rolê da Cidade
- Mais Aplaudidos
- Mensagens
- Favoritos e fãs
- Repertório
- Vitrines e destaques
- Administração

A lista representa os domínios descritos na documentação, não significa que todos serão implementados na primeira entrega.

## 5. Primeiro fluxo sugerido: cadastro de usuários

O cadastro é um bom primeiro fluxo vertical porque cruza interface, API, persistência e integrações. A especificação atual inclui:

- Nome completo, nome de usuário único, e-mail, telefone opcional, senha e confirmação da senha.
- Escolha obrigatória de avatar musical.
- Seleção de UF e cidade.
- Código de convite opcional.
- Confirmação de e-mail por serviço especializado.
- Código individual do usuário gerado pelo sistema, exclusivo e permanente, com três letras e três números.
- Indicação vinculada ao usuário convidante. A recompensa prevista é de 50 Claves e só pode ser concedida uma vez por novo usuário válido.

A localização deve usar uma base compartilhada. As 27 UFs e capitais estarão disponíveis desde o início; outras cidades serão pesquisadas e validadas por uma API antes de serem incluídas. O sistema deve reutilizar uma cidade existente e impedir duplicidade. Não aceitar texto livre sem validação.

Essas regras estão descritas no Módulo 01 da documentação técnica. Os detalhes de autenticação fora do cadastro ainda não estão fechados.

## 6. Decisões que continuam em aberto

Não tratar os itens abaixo como requisitos aprovados até haver decisão registrada:

- Duração da sessão e recuperação de senha. O login usa e-mail e senha; a API retorna `administrador` e o frontend encaminha a conta ao painel correspondente.
- Quando uma indicação se torna válida para crédito: ao concluir o formulário ou somente após confirmar o e-mail.
- Aceite dos Termos de Uso no cadastro. A documentação prevê associação de aceite, mas o formulário não apresenta esse controle e o texto dos termos ainda não está pronto.
- Provedor de envio e confirmação de e-mail.
- API externa para validar municípios.
- Bibliotecas de banco/ORM, hospedagem, armazenamento de imagens, filas, cache e pipeline de implantação.
- Estrutura de pastas, gerenciador de pacotes e estratégia de repositório/monorepo.

Esses pontos podem virar cartões de decisão no Trello. Não implementar uma interpretação como se estivesse aprovada.

## 7. Regras de trabalho para futuras conversas

1. Consultar esta documentação, a documentação funcional e o mockup antes de propor alterações relevantes.
2. Tratar esta stack como a direção escolhida; não substituir tecnologias sem discutir a mudança com o usuário.
3. Distinguir requisitos confirmados, comportamentos demonstrativos e pontos em aberto.
4. Dividir o trabalho em entregas pequenas, preferencialmente um fluxo vertical que percorra interface, API e persistência.
5. Manter as regras de negócio no servidor e a integridade no banco, além das validações visuais da interface.
6. Atualizar este arquivo ou a documentação funcional quando uma decisão de arquitetura ou produto mudar.
7. Não copiar automaticamente dados fictícios, scripts de demonstração ou armazenamento local do mockup para produção.

## 8. Referências oficiais da stack

- [Node.js — versões e ciclo de suporte](https://nodejs.org/en/about/previous-releases)
- [React — uso de TypeScript](https://react.dev/learn/typescript)
- [NestJS — primeiros passos e TypeScript](https://docs.nestjs.com/first-steps)
- [NestJS — módulos](https://docs.nestjs.com/modules)
- [PostgreSQL — documentação oficial](https://www.postgresql.org/docs/)

As páginas de versões e suporte podem mudar. Consultá-las novamente ao definir versões concretas para o projeto.

## 9. Idioma e nomenclatura do projeto

O código próprio do Musikcom pode usar português em módulos, classes, funções, variáveis, campos do banco, comentários, mensagens e documentação. Os nomes dos arquivos-fonte usam inglês em camelCase. Os diretórios seguem a estrutura existente do projeto.

Convenções recomendadas:

- Componentes React, classes e tipos: PascalCase em português, por exemplo `CadastroUsuario`, `CadastroUsuarioServico` e `DadosCadastroUsuario`.
- Funções, variáveis e propriedades: camelCase em português, por exemplo `validarNomeUsuario`, `nomeCompleto` e `cidadeSelecionada`.
- Arquivos de código: nomes em inglês em camelCase, por exemplo `userRegistration.tsx` e `userProfileController.ts`.
- Campos de banco: português, como tabelas `USUARIOS`, `CIDADES`, `AVATARES`, `INDICACOES` e colunas `nome_usuario`, `criado_em`.
- Identificadores técnicos não usam acentos; textos da interface e documentação usam acentuação normal.

Nomes obrigatórios das linguagens, frameworks, formatos e bibliotecas permanecem no formato definido por essas ferramentas, como `@Module()`, `@Controller()`, `package.json`, `dependencies`, `TypeScript`, `Node.js`, `React`, `NestJS`, `PostgreSQL`, HTTP e REST. Scripts ou variáveis de ambiente exigidos por ferramentas também mantêm o nome esperado pela ferramenta; os nomes internos do Musikcom ficam em português.

## 10. Estrutura aprovada de diretórios

```text
Musik/
├─ apps/
│  ├─ web/
│  │  └─ src/
│  │     ├─ app/
│  │     ├─ features/
│  │     └─ shared/
│  └─ api/
│     └─ src/
│        ├─ modules/
│        ├─ common/
│        ├─ config/
│        ├─ database/
│        │  ├─ migrations/
│        │  └─ seeds/
│        └─ integrations/
├─ docs/
│  ├─ Mockup/
│  ├─ inventories/
│  │  └─ screens/
│  ├─ decisions/
│  └─ architecture/
├─ infra/
│  └─ local/
├─ package.json
├─ package-lock.json
├─ .env.example
├─ .gitignore
└─ README.md
```

Os arquivos de referência já existentes em `docs/` permanecem nos locais atuais. O código é organizado por domínio, por exemplo, em `apps/web/src/features/cadastro-usuario/` e `apps/api/src/modules/cadastro-usuario/`. Dentro dessas pastas, os nomes dos arquivos-fonte usam inglês em camelCase, e os identificadores próprios (classes, funções, propriedades e variáveis) usam português sem acentos. Cada módulo mantém suas responsabilidades; `common` e `shared` contêm somente recursos usados por mais de um módulo.

O repositório usará npm Workspaces para gerenciar `apps/web` e `apps/api` a partir do `package.json` raiz. A configuração concreta do workspace será criada junto com a inicialização das aplicações. Não criar uma camada genérica `packages/` até existir um componente ou contrato realmente compartilhado que justifique isso.

Esta convenção de idioma e esta estrutura passam a ser o padrão do projeto. Qualquer mudança deve ser registrada em `docs/decisions/` antes de alterar a organização de forma ampla.

Observação de versão do mockup: o arquivo atual se chama TriboSonora_V8_29.html, mas o título interno informa V8.24. Confirme a versão canônica antes de novas revisões pixel a pixel.

## 11. Organização aplicada após o primeiro refactor

No frontend, as funcionalidades ficam em pastas por domínio: administracao, autenticacao, cadastro-usuario, inicio, painel-usuario e perfil-usuario. Os módulos demonstrativos do painel do usuário ficam separados em arquivos próprios sob painel-usuario/modulos; componentes compartilhados desse painel permanecem no mesmo domínio. O catálogo de avatares usados no cadastro e no perfil fica em shared/catalogs, e padrões visuais globais ficam em shared/design-system.

Na API, cada módulo expõe controladores finos para as rotas HTTP e serviços de aplicação para regras, consultas e operações transacionais. Os serviços usam BancoDados diretamente enquanto o acesso permanecer local ao módulo; uma camada de repositório fica condicionada a uma necessidade concreta de compartilhamento. O segredo de sessão deve ser configurado por ambiente em MUSIK_SESSAO_SEGREDO.
