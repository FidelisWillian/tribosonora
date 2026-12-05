-- Musikcom — estrutura inicial do cadastro de usuários.
-- Aplicar somente no banco musikcom, esquema public.
-- A transação é abortada se alguma tabela-alvo já existir.
BEGIN;
SET LOCAL search_path TO public;

DO $validacao$
DECLARE
    tabelas_existentes text;
BEGIN
    SELECT string_agg(tablename, ', ' ORDER BY tablename)
      INTO tabelas_existentes
      FROM pg_catalog.pg_tables
     WHERE schemaname = 'public'
       AND tablename IN ('ufs', 'cidades', 'avatares', 'usuarios');

    IF tabelas_existentes IS NOT NULL THEN
        RAISE EXCEPTION
            'Migration cancelada: tabelas já existentes no esquema public: %. Inspecione e adapte a migration antes de aplicar.',
            tabelas_existentes;
    END IF;
END
$validacao$;

CREATE TABLE public.ufs (
    sigla_uf varchar(2) PRIMARY KEY,
    codigo_ibge_uf varchar(2) NOT NULL UNIQUE,
    nome_uf varchar(80) NOT NULL UNIQUE,
    CONSTRAINT ufs_sigla_formato_ck
        CHECK (sigla_uf ~ '^[A-Z]{2}$'),
    CONSTRAINT ufs_codigo_ibge_formato_ck
        CHECK (codigo_ibge_uf ~ '^[0-9]{2}$'),
    CONSTRAINT ufs_codigo_sigla_uq
        UNIQUE (codigo_ibge_uf, sigla_uf),
    CONSTRAINT ufs_nome_preenchido_ck
        CHECK (length(btrim(nome_uf)) > 0)
);

CREATE TABLE public.cidades (
    id_cidade bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo_ibge varchar(7) NOT NULL,
    codigo_ibge_uf varchar(2) GENERATED ALWAYS AS (left(codigo_ibge, 2)) STORED,
    nome_cidade varchar(120) NOT NULL,
    sigla_uf varchar(2) NOT NULL,
    capital boolean NOT NULL DEFAULT false,
    origem varchar(24) NOT NULL,
    data_inclusao timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ativo boolean NOT NULL DEFAULT true,
    CONSTRAINT cidades_uf_fk
        FOREIGN KEY (sigla_uf) REFERENCES public.ufs (sigla_uf),
    CONSTRAINT cidades_uf_codigo_ibge_fk
        FOREIGN KEY (codigo_ibge_uf, sigla_uf)
        REFERENCES public.ufs (codigo_ibge_uf, sigla_uf),
    CONSTRAINT cidades_codigo_uf_uq
        UNIQUE (codigo_ibge, sigla_uf),
    CONSTRAINT cidades_codigo_ibge_formato_ck
        CHECK (codigo_ibge ~ '^[0-9]{7}$'),
    CONSTRAINT cidades_nome_preenchido_ck
        CHECK (length(btrim(nome_cidade)) > 0),
    CONSTRAINT cidades_origem_ck
        CHECK (origem IN ('capital_inicial', 'api_ibge'))
);

CREATE UNIQUE INDEX cidades_nome_uf_ci_uq
    ON public.cidades (sigla_uf, lower(btrim(nome_cidade)));

CREATE TABLE public.avatares (
    id_avatar bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo_avatar varchar(40) NOT NULL UNIQUE,
    nome_avatar varchar(80) NOT NULL,
    caminho_imagem varchar(255) NOT NULL,
    ativo boolean NOT NULL DEFAULT true,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT avatares_codigo_preenchido_ck
        CHECK (length(btrim(codigo_avatar)) > 0),
    CONSTRAINT avatares_nome_preenchido_ck
        CHECK (length(btrim(nome_avatar)) > 0)
);

CREATE TABLE public.usuarios (
    id_usuario bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome_completo varchar(150) NOT NULL,
    nome_usuario varchar(50) NOT NULL,
    email varchar(254) NOT NULL,
    telefone varchar(25),
    senha_hash varchar(255) NOT NULL,
    email_confirmado boolean NOT NULL DEFAULT false,
    email_confirmado_em timestamptz,
    codigo_usuario varchar(6) NOT NULL,
    id_cidade bigint NOT NULL,
    id_avatar bigint NOT NULL,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT usuarios_nome_completo_preenchido_ck
        CHECK (length(btrim(nome_completo)) > 0),
    CONSTRAINT usuarios_nome_usuario_preenchido_ck
        CHECK (length(btrim(nome_usuario)) > 0),
    CONSTRAINT usuarios_email_preenchido_ck
        CHECK (length(btrim(email)) > 0),
    CONSTRAINT usuarios_codigo_usuario_formato_ck
        CHECK (codigo_usuario ~ '^[A-Z]{3}[0-9]{3}$'),
    CONSTRAINT usuarios_codigo_usuario_uq
        UNIQUE (codigo_usuario),
    CONSTRAINT usuarios_cidade_fk
        FOREIGN KEY (id_cidade) REFERENCES public.cidades (id_cidade),
    CONSTRAINT usuarios_avatar_fk
        FOREIGN KEY (id_avatar) REFERENCES public.avatares (id_avatar)
);

CREATE UNIQUE INDEX usuarios_nome_usuario_ci_uq
    ON public.usuarios (lower(btrim(nome_usuario)));

CREATE INDEX usuarios_email_busca_idx
    ON public.usuarios (lower(btrim(email)));

CREATE INDEX usuarios_cidade_idx
    ON public.usuarios (id_cidade);

CREATE INDEX usuarios_avatar_idx
    ON public.usuarios (id_avatar);

COMMENT ON TABLE public.usuarios IS
    'Conta e perfil do usuário Musikcom. O código de indicação usado e o vínculo de recompensa pertencem à tabela INDICACOES, não a esta tabela.';
COMMENT ON COLUMN public.usuarios.senha_hash IS
    'Armazenar somente o hash seguro da senha; nunca persistir a senha em texto puro.';
COMMENT ON COLUMN public.usuarios.email_confirmado_em IS
    'Data e hora da confirmação do e-mail; permanece nula enquanto o endereço não estiver confirmado.';
COMMENT ON COLUMN public.usuarios.codigo_usuario IS
    'Código permanente gerado pelo sistema, no formato de três letras seguidas por três números.';
COMMENT ON COLUMN public.usuarios.atualizado_em IS
    'Atualizar pela API sempre que os dados persistidos do usuário forem alterados.';

COMMIT;

