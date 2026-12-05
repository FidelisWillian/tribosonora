-- Consulta somente leitura. Executar conectado ao banco musikcom no pgAdmin.
SELECT
    current_database() AS banco,
    current_user AS usuario_conectado,
    current_schema() AS esquema_atual;

SELECT
    table_schema AS esquema,
    table_name AS tabela
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

SELECT
    table_name AS tabela,
    ordinal_position AS ordem,
    column_name AS coluna,
    data_type AS tipo,
    is_nullable AS aceita_nulo
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('usuarios', 'ufs', 'cidades', 'avatares', 'indicacoes')
ORDER BY table_name, ordinal_position;
