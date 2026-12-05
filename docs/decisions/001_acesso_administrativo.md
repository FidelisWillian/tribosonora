# Acesso administrativo

**Status:** decisão aprovada para a primeira versão.

## Identificação

A tabela `public.usuarios` terá a coluna booleana `administrador`, com `false` como padrão. Cadastros comuns não podem definir nem alterar esse campo. A primeira conta administrativa será promovida por uma operação controlada no banco após a escolha da conta.

## Login e navegação

A API autentica e-mail e senha, lê `usuarios.administrador` e retorna o valor junto aos dados do usuário autenticado. O frontend encaminha contas com `administrador = true` ao painel administrativo; as demais seguem ao painel do usuário.

## Segurança

O redirecionamento é apenas navegação. Operações administrativas devem validar a permissão no servidor, vinculando a ação ao administrador autenticado e registrando auditoria quando a operação altera conteúdo ou dados de conta.

## Escopo atual

A primeira entrega implementa a coluna, sua leitura no login e a abertura da página inicial administrativa. Módulos administrativos, indicadores reais e operações de gestão serão integrados por etapas.
