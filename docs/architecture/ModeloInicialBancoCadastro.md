# Modelo inicial do banco para cadastro

## Escopo

Scripts preparados para o banco PostgreSQL existente musikcom, no esquema public. Eles não criam banco de dados e ainda não foram aplicados.

Antes da execução, conferir o esquema atual com apps/api/src/database/inspectSchema.sql. A migration 001 é transacional e cancela a execução sem alterações se já encontrar qualquer uma das quatro tabelas-alvo.

## Ordem de execução

1. Executar a consulta de inspeção e conferir o resultado.
2. Se as tabelas não existirem, executar migrations/001_createUserRegistrationSchema.sql.
3. Executar seeds/001_loadRegistrationReferences.sql.
4. Conferir as 27 UFs, 27 capitais e 10 avatares carregados.

## Tabelas e responsabilidades

- ufs: sigla, código IBGE da UF e nome oficial.
- cidades: código IBGE, nome, UF, indicador de capital, origem, data de inclusão e disponibilidade.
- avatares: catálogo de avatares e caminho público da imagem.
- usuarios: identificação, credencial armazenada como hash, confirmação de e-mail, código individual, cidade, avatar e datas de controle.

Relacionamentos de usuarios:

- usuarios.id_cidade referencia cidades.id_cidade.
- usuarios.id_avatar referencia avatares.id_avatar.
- cidade e avatar são obrigatórios no cadastro.

A confirmação de senha não é armazenada. A senha em texto puro nunca deve chegar ao banco. O código individual é validado no formato de três letras e três números e tem unicidade garantida no banco. A unicidade do nome de usuário ignora diferenças entre maiúsculas e minúsculas.

O e-mail tem índice de busca, mas não restrição de unicidade nesta migration: a documentação exige explicitamente a unicidade do nome de usuário, mas não fecha essa regra para e-mail. Confirmar a regra antes de transformá-la em restrição.

O código de convite informado durante o cadastro não é coluna de usuarios. A documentação determina que a associação e o controle de recompensa ficam em INDICACOES; a migration dessa tabela deve ser construída com base no Módulo 12.

## Decisões físicas desta versão

- Chaves internas como bigint identity, evitando dependência de extensão PostgreSQL.
- Código IBGE de município como varchar(7), preservando os sete dígitos.
- Instantes como timestamptz.
- Nomes SQL em minúsculas sem aspas; PostgreSQL normaliza identificadores não citados para minúsculas.
- O serviço da API deve atualizar usuarios.atualizado_em a cada alteração.
- A origem de cidade distingue as capitais da carga inicial e os municípios validados pelo IBGE.

## Estado da aplicação

A migration e a carga inicial estão preparadas, mas ainda não executadas. A conexão local pelo psql não autenticou porque o servidor exigiu senha. Nenhuma tabela ou dado do banco foi alterado por estes scripts.

## Perfil administrativo

A migration 003 acrescenta `usuarios.administrador` como booleano não nulo com padrão `false`. Nenhum cadastro comum pode definir esse campo. A primeira conta administrativa deve ser promovida por uma operação controlada após a escolha da conta; a migration não promove usuários automaticamente.