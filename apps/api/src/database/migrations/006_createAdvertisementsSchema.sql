-- Musikcom — modelo persistente dos anúncios, conforme o Módulo 3 da documentação técnica.
-- Pré-requisito: migrations 001–005 aplicadas no esquema public.
-- Aplicar antes de ativar o formulário de anúncios no portal.
BEGIN;
SET LOCAL search_path TO public;

DO $validacao$
DECLARE
    tabelas_existentes text;
BEGIN
    IF to_regclass('public.usuarios') IS NULL OR to_regclass('public.cidades') IS NULL THEN
        RAISE EXCEPTION 'Migration de anúncios requer public.usuarios e public.cidades. Inspecione o banco e aplique as migrations-base antes.';
    END IF;

    SELECT string_agg(nome, ', ' ORDER BY nome)
      INTO tabelas_existentes
      FROM unnest(ARRAY[
        'anuncios', 'anuncios_status_historico', 'anuncios_imagens', 'anuncios_redes_sociais',
        'anuncio_brasil_colaboracao_musical_online',
        'anuncio_brasil_musicos_cantores_bandas_hobby',
        'anuncio_brasil_cursos_online',
        'anuncio_brasil_gravacao_mixagem_remota',
        'anuncio_brasil_producao_musical_remota',
        'anuncio_brasil_escola_musica_online',
        'anuncio_brasil_musico_sessao_online',
        'anuncio_brasil_musicos_cantores_bandas_profissional',
        'anuncio_brasil_equipamentos_instrumentos',
        'anuncio_cidade_musicos_cantores_bandas_hobby',
        'anuncio_cidade_to_sem_banda',
        'anuncio_cidade_colaboracao_musical',
        'anuncio_cidade_escola_musica',
        'anuncio_cidade_estudios_ensaio',
        'anuncio_cidade_luthier_servicos',
        'anuncio_cidade_locacao_equipamentos_instrumentos',
        'anuncio_cidade_musicos_cantores_bandas_profissional',
        'anuncio_cidade_producao_musical',
        'anuncio_cidade_gravacao_mixagem',
        'anuncio_cidade_musico_sessao',
        'anuncio_cidade_bares_casas_de_show'
      ]) AS nomes(nome)
     WHERE to_regclass('public.' || nome) IS NOT NULL;

    IF tabelas_existentes IS NOT NULL THEN
        RAISE EXCEPTION 'Migration cancelada: tabelas de anúncios já existem: %. Inspecione e adapte antes de aplicar.', tabelas_existentes;
    END IF;
END
$validacao$;

CREATE TABLE public.anuncios (
    id_anuncio bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario bigint NOT NULL,
    tipo_anuncio varchar(20) NOT NULL,
    abrangencia varchar(10) NOT NULL,
    id_cidade bigint,
    categoria varchar(120) NOT NULL,
    titulo varchar(80) NOT NULL,
    descricao text NOT NULL,
    preco_modo varchar(20),
    preco numeric(10,2),
    imagem_url varchar(500),
    status varchar(20) NOT NULL DEFAULT 'RASCUNHO',
    aceite_responsabilidade_contato boolean NOT NULL,
    aceite_condicoes_venda boolean NOT NULL DEFAULT false,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    publicado_em timestamptz,
    expira_em timestamptz,
    prazo_vigencia_dias smallint,
    encerrado_em timestamptz,
    motivo_encerramento varchar(40),
    renovado_para_id bigint UNIQUE REFERENCES public.anuncios(id_anuncio),
    CONSTRAINT anuncios_usuario_fk FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario),
    CONSTRAINT anuncios_cidade_fk FOREIGN KEY (id_cidade) REFERENCES public.cidades(id_cidade),
    CONSTRAINT anuncios_tipo_ck CHECK (tipo_anuncio IN ('service', 'sale', 'community')),
    CONSTRAINT anuncios_abrangencia_ck CHECK (abrangencia IN ('Brasil', 'Cidade')),
    CONSTRAINT anuncios_categoria_ck CHECK (categoria IN (
        'Colaboração musical online', 'Músicos, Cantores e Bandas (Autoral/Hobby)',
        'Cursos online', 'Gravação e mixagem remota', 'Produção musical remota',
        'Escola de música online', 'Músico de sessão online',
        'Músicos, Cantores e Bandas (Profissional)', 'Equipamentos e instrumentos',
        'Tô sem banda', 'Colaboração musical', 'Escola de música', 'Estúdios de ensaio',
        'Luthier e serviços', 'Locação de Equipamentos e Instrumentos',
        'Produção musical', 'Gravação e mixagem', 'Músico de sessão', 'Bares e casas de show'
    )),
    CONSTRAINT anuncios_titulo_ck CHECK (length(btrim(titulo)) > 0),
    CONSTRAINT anuncios_descricao_ck CHECK (length(btrim(descricao)) > 0),
    CONSTRAINT anuncios_preco_modo_ck CHECK (preco_modo IS NULL OR preco_modo IN ('PRECO', 'A_COMBINAR')),
    CONSTRAINT anuncios_preco_ck CHECK (preco IS NULL OR preco >= 0),
    CONSTRAINT anuncios_preco_categoria_ck CHECK (
        preco_modo IS NULL OR
        (tipo_anuncio = 'sale' AND abrangencia = 'Brasil' AND categoria = 'Equipamentos e instrumentos') OR
        (tipo_anuncio = 'service' AND abrangencia = 'Brasil' AND categoria IN ('Cursos online', 'Gravação e mixagem remota', 'Produção musical remota', 'Escola de música online', 'Músico de sessão online', 'Músicos, Cantores e Bandas (Profissional)')) OR
        (tipo_anuncio = 'service' AND abrangencia = 'Cidade' AND categoria IN ('Músicos, Cantores e Bandas (Profissional)', 'Produção musical', 'Gravação e mixagem', 'Músico de sessão', 'Locação de Equipamentos e Instrumentos'))
    ),
    CONSTRAINT anuncios_preco_modo_valor_ck CHECK (
        (preco_modo IS NULL AND preco IS NULL) OR
        (preco_modo = 'PRECO' AND preco IS NOT NULL) OR
        (preco_modo = 'A_COMBINAR' AND preco IS NULL)
    ),
    CONSTRAINT anuncios_status_ck CHECK (status IN ('RASCUNHO', 'ATIVO', 'ENCERRADO', 'CANCELADO')),
    CONSTRAINT anuncios_localizacao_ck CHECK (
        (abrangencia = 'Brasil' AND id_cidade IS NULL) OR
        (abrangencia = 'Cidade' AND id_cidade IS NOT NULL)
    ),
    CONSTRAINT anuncios_venda_brasil_ck CHECK (tipo_anuncio <> 'sale' OR abrangencia = 'Brasil'),
    CONSTRAINT anuncios_aceite_contato_ck CHECK (aceite_responsabilidade_contato),
    CONSTRAINT anuncios_aceite_venda_ck CHECK (tipo_anuncio <> 'sale' OR aceite_condicoes_venda),
    CONSTRAINT anuncios_publicacao_datas_ck CHECK (
        (status = 'RASCUNHO' AND publicado_em IS NULL AND expira_em IS NULL AND prazo_vigencia_dias IS NULL) OR
        (status <> 'RASCUNHO' AND publicado_em IS NOT NULL AND expira_em IS NOT NULL AND prazo_vigencia_dias > 0)
    ),
    CONSTRAINT anuncios_renovacao_ck CHECK (renovado_para_id IS NULL OR status = 'ENCERRADO'),
    CONSTRAINT anuncios_encerramento_data_ck CHECK (
        (status IN ('ENCERRADO', 'CANCELADO') AND encerrado_em IS NOT NULL) OR
        (status IN ('RASCUNHO', 'ATIVO') AND encerrado_em IS NULL)
    )
);

CREATE INDEX anuncios_usuario_status_criado_idx ON public.anuncios (id_usuario, status, criado_em DESC);
CREATE INDEX anuncios_categoria_status_idx ON public.anuncios (categoria, status, criado_em DESC);
CREATE INDEX anuncios_abrangencia_status_idx ON public.anuncios (abrangencia, status, criado_em DESC);
CREATE INDEX anuncios_cidade_status_idx ON public.anuncios (id_cidade, status, criado_em DESC) WHERE id_cidade IS NOT NULL;
CREATE INDEX anuncios_status_expira_idx ON public.anuncios (status, expira_em) WHERE status = 'ATIVO';

CREATE TABLE public.anuncios_status_historico (
    id_historico bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_anuncio bigint NOT NULL REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    status_anterior varchar(20),
    status_novo varchar(20) NOT NULL,
    acao varchar(40) NOT NULL,
    origem varchar(30) NOT NULL,
    id_usuario_responsavel bigint REFERENCES public.usuarios(id_usuario),
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT anuncios_status_historico_novo_ck CHECK (status_novo IN ('RASCUNHO', 'ATIVO', 'ENCERRADO', 'CANCELADO')),
    CONSTRAINT anuncios_status_historico_anterior_ck CHECK (status_anterior IS NULL OR status_anterior IN ('RASCUNHO', 'ATIVO', 'ENCERRADO', 'CANCELADO'))
);
CREATE INDEX anuncios_status_historico_anuncio_idx ON public.anuncios_status_historico (id_anuncio, criado_em DESC);

CREATE TABLE public.anuncios_imagens (
    id_imagem bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_anuncio bigint NOT NULL REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    nome_arquivo varchar(255) NOT NULL,
    tipo_mime varchar(80) NOT NULL,
    tamanho_bytes integer NOT NULL,
    hash_sha256 char(64) NOT NULL,
    conteudo bytea NOT NULL,
    ordem smallint NOT NULL DEFAULT 1,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT anuncios_imagens_tamanho_ck CHECK (tamanho_bytes BETWEEN 1 AND 1048576),
    CONSTRAINT anuncios_imagens_ordem_ck CHECK (ordem > 0),
    CONSTRAINT anuncios_imagens_ordem_uq UNIQUE (id_anuncio, ordem)
);
CREATE INDEX anuncios_imagens_anuncio_idx ON public.anuncios_imagens (id_anuncio, ordem);

CREATE TABLE public.anuncios_redes_sociais (
    id_anuncio_rede bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_anuncio bigint NOT NULL REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    plataforma varchar(30) NOT NULL,
    endereco_perfil varchar(500) NOT NULL,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT anuncios_redes_plataforma_ck CHECK (plataforma IN ('WhatsApp', 'Instagram', 'YouTube', 'TikTok', 'Facebook', 'SoundCloud', 'Spotify', 'Bandcamp', 'X (Twitter)', 'Outro')),
    CONSTRAINT anuncios_redes_endereco_ck CHECK (length(btrim(endereco_perfil)) > 0),
    CONSTRAINT anuncios_redes_plataforma_uq UNIQUE (id_anuncio, plataforma)
);
CREATE INDEX anuncios_redes_anuncio_idx ON public.anuncios_redes_sociais (id_anuncio);

CREATE TABLE public.anuncio_brasil_colaboracao_musical_online (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    atuacoes_musicais jsonb,
    estilos_musicais jsonb
);
CREATE TABLE public.anuncio_brasil_musicos_cantores_bandas_hobby (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb
);
CREATE TABLE public.anuncio_brasil_cursos_online (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    areas_curso jsonb
);
CREATE TABLE public.anuncio_brasil_gravacao_mixagem_remota (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estrutura_trabalho varchar(30),
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_brasil_producao_musical_remota (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_brasil_escola_musica_online (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    areas_curso jsonb,
    modalidade_atendimento varchar(60)
);
CREATE TABLE public.anuncio_brasil_musico_sessao_online (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    instrumentos_vozes jsonb,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_brasil_musicos_cantores_bandas_profissional (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_brasil_equipamentos_instrumentos (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    condicao_produto varchar(10)
);
CREATE TABLE public.anuncio_cidade_musicos_cantores_bandas_hobby (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb
);
CREATE TABLE public.anuncio_cidade_to_sem_banda (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    classificacao_busca_banda varchar(20),
    atuacoes_musicais jsonb,
    estilos_musicais jsonb
);
CREATE TABLE public.anuncio_cidade_colaboracao_musical (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    atuacoes_musicais jsonb,
    estilos_musicais jsonb
);
CREATE TABLE public.anuncio_cidade_escola_musica (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    areas_curso jsonb,
    bairro varchar(100),
    logradouro varchar(150),
    numero_endereco varchar(20),
    dias_atendimento jsonb,
    horario_inicio time,
    horario_fim time
);
CREATE TABLE public.anuncio_cidade_estudios_ensaio (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    bairro varchar(100),
    logradouro varchar(150),
    numero_endereco varchar(20),
    dias_funcionamento jsonb,
    horario_inicio time,
    horario_fim time
);
CREATE TABLE public.anuncio_cidade_luthier_servicos (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    instrumentos_atendidos jsonb,
    bairro varchar(100),
    logradouro varchar(150),
    numero_endereco varchar(20),
    dias_atendimento jsonb,
    horario_inicio time,
    horario_fim time
);
CREATE TABLE public.anuncio_cidade_locacao_equipamentos_instrumentos (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    servicos_oferecidos jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_cidade_musicos_cantores_bandas_profissional (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_cidade_producao_musical (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_cidade_gravacao_mixagem (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    tipo_estudio varchar(30),
    estilos_musicais jsonb,
    bairro varchar(100),
    logradouro varchar(150),
    numero_endereco varchar(20),
    dias_atendimento jsonb,
    horario_inicio time,
    horario_fim time,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_cidade_musico_sessao (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    instrumentos_vozes jsonb,
    estilos_musicais jsonb,
    formas_cobranca jsonb
);
CREATE TABLE public.anuncio_cidade_bares_casas_de_show (
    id_anuncio bigint PRIMARY KEY REFERENCES public.anuncios(id_anuncio) ON DELETE CASCADE,
    tipo_estabelecimento varchar(20),
    bairro varchar(100),
    logradouro varchar(150),
    numero_endereco varchar(20),
    dias_funcionamento jsonb,
    horario_inicio time,
    horario_fim time
);

CREATE FUNCTION public.validar_tabela_detalhe_anuncio() RETURNS trigger
LANGUAGE plpgsql AS $funcao$
DECLARE
    categoria_anuncio varchar(120);
    tipo_anuncio_atual varchar(20);
    abrangencia_atual varchar(10);
BEGIN
    SELECT categoria, tipo_anuncio, abrangencia
      INTO categoria_anuncio, tipo_anuncio_atual, abrangencia_atual
      FROM public.anuncios WHERE id_anuncio = NEW.id_anuncio;
    IF NOT FOUND OR categoria_anuncio <> TG_ARGV[2] OR tipo_anuncio_atual <> TG_ARGV[0] OR abrangencia_atual <> TG_ARGV[1] THEN
        RAISE EXCEPTION 'A tabela complementar não corresponde ao tipo, abrangência e categoria do anúncio %.', NEW.id_anuncio;
    END IF;
    RETURN NEW;
END
$funcao$;

CREATE FUNCTION public.validar_detalhe_anuncio_obrigatorio() RETURNS trigger
LANGUAGE plpgsql AS $funcao$
DECLARE
    tabela_detalhe text;
    detalhe_existe boolean;
BEGIN
    tabela_detalhe := CASE (NEW.tipo_anuncio || '|' || NEW.abrangencia || '|' || NEW.categoria)
        WHEN 'community|Brasil|Colaboração musical online' THEN 'anuncio_brasil_colaboracao_musical_online'
        WHEN 'community|Brasil|Músicos, Cantores e Bandas (Autoral/Hobby)' THEN 'anuncio_brasil_musicos_cantores_bandas_hobby'
        WHEN 'service|Brasil|Cursos online' THEN 'anuncio_brasil_cursos_online'
        WHEN 'service|Brasil|Gravação e mixagem remota' THEN 'anuncio_brasil_gravacao_mixagem_remota'
        WHEN 'service|Brasil|Produção musical remota' THEN 'anuncio_brasil_producao_musical_remota'
        WHEN 'service|Brasil|Escola de música online' THEN 'anuncio_brasil_escola_musica_online'
        WHEN 'service|Brasil|Músico de sessão online' THEN 'anuncio_brasil_musico_sessao_online'
        WHEN 'service|Brasil|Músicos, Cantores e Bandas (Profissional)' THEN 'anuncio_brasil_musicos_cantores_bandas_profissional'
        WHEN 'sale|Brasil|Equipamentos e instrumentos' THEN 'anuncio_brasil_equipamentos_instrumentos'
        WHEN 'community|Cidade|Músicos, Cantores e Bandas (Autoral/Hobby)' THEN 'anuncio_cidade_musicos_cantores_bandas_hobby'
        WHEN 'community|Cidade|Tô sem banda' THEN 'anuncio_cidade_to_sem_banda'
        WHEN 'community|Cidade|Colaboração musical' THEN 'anuncio_cidade_colaboracao_musical'
        WHEN 'service|Cidade|Escola de música' THEN 'anuncio_cidade_escola_musica'
        WHEN 'service|Cidade|Estúdios de ensaio' THEN 'anuncio_cidade_estudios_ensaio'
        WHEN 'service|Cidade|Luthier e serviços' THEN 'anuncio_cidade_luthier_servicos'
        WHEN 'service|Cidade|Locação de Equipamentos e Instrumentos' THEN 'anuncio_cidade_locacao_equipamentos_instrumentos'
        WHEN 'service|Cidade|Músicos, Cantores e Bandas (Profissional)' THEN 'anuncio_cidade_musicos_cantores_bandas_profissional'
        WHEN 'service|Cidade|Produção musical' THEN 'anuncio_cidade_producao_musical'
        WHEN 'service|Cidade|Gravação e mixagem' THEN 'anuncio_cidade_gravacao_mixagem'
        WHEN 'service|Cidade|Músico de sessão' THEN 'anuncio_cidade_musico_sessao'
        WHEN 'service|Cidade|Bares e casas de show' THEN 'anuncio_cidade_bares_casas_de_show'
        ELSE NULL
    END;
    IF tabela_detalhe IS NULL THEN
        RAISE EXCEPTION 'Combinação de tipo, abrangência e categoria não permitida no anúncio %.', NEW.id_anuncio;
    END IF;
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE id_anuncio = $1)', tabela_detalhe)
       INTO detalhe_existe USING NEW.id_anuncio;
    IF NOT detalhe_existe THEN
        RAISE EXCEPTION 'O anúncio % precisa de seu registro complementar em %.', NEW.id_anuncio, tabela_detalhe;
    END IF;
    RETURN NULL;
END
$funcao$;

DO $triggers$
DECLARE
    item record;
BEGIN
    FOR item IN SELECT * FROM (VALUES
        ('anuncio_brasil_colaboracao_musical_online','community','Brasil','Colaboração musical online'),
        ('anuncio_brasil_musicos_cantores_bandas_hobby','community','Brasil','Músicos, Cantores e Bandas (Autoral/Hobby)'),
        ('anuncio_brasil_cursos_online','service','Brasil','Cursos online'),
        ('anuncio_brasil_gravacao_mixagem_remota','service','Brasil','Gravação e mixagem remota'),
        ('anuncio_brasil_producao_musical_remota','service','Brasil','Produção musical remota'),
        ('anuncio_brasil_escola_musica_online','service','Brasil','Escola de música online'),
        ('anuncio_brasil_musico_sessao_online','service','Brasil','Músico de sessão online'),
        ('anuncio_brasil_musicos_cantores_bandas_profissional','service','Brasil','Músicos, Cantores e Bandas (Profissional)'),
        ('anuncio_brasil_equipamentos_instrumentos','sale','Brasil','Equipamentos e instrumentos'),
        ('anuncio_cidade_musicos_cantores_bandas_hobby','community','Cidade','Músicos, Cantores e Bandas (Autoral/Hobby)'),
        ('anuncio_cidade_to_sem_banda','community','Cidade','Tô sem banda'),
        ('anuncio_cidade_colaboracao_musical','community','Cidade','Colaboração musical'),
        ('anuncio_cidade_escola_musica','service','Cidade','Escola de música'),
        ('anuncio_cidade_estudios_ensaio','service','Cidade','Estúdios de ensaio'),
        ('anuncio_cidade_luthier_servicos','service','Cidade','Luthier e serviços'),
        ('anuncio_cidade_locacao_equipamentos_instrumentos','service','Cidade','Locação de Equipamentos e Instrumentos'),
        ('anuncio_cidade_musicos_cantores_bandas_profissional','service','Cidade','Músicos, Cantores e Bandas (Profissional)'),
        ('anuncio_cidade_producao_musical','service','Cidade','Produção musical'),
        ('anuncio_cidade_gravacao_mixagem','service','Cidade','Gravação e mixagem'),
        ('anuncio_cidade_musico_sessao','service','Cidade','Músico de sessão'),
        ('anuncio_cidade_bares_casas_de_show','service','Cidade','Bares e casas de show')
    ) AS definicoes(tabela, tipo, abrangencia, categoria)
    LOOP
        EXECUTE format('CREATE TRIGGER %I BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.validar_tabela_detalhe_anuncio(%L, %L, %L)',
            item.tabela || '_categoria_trg', item.tabela, item.tipo, item.abrangencia, item.categoria);
    END LOOP;
END
$triggers$;

CREATE CONSTRAINT TRIGGER anuncios_detalhe_obrigatorio_trg
AFTER INSERT OR UPDATE OF tipo_anuncio, abrangencia, categoria ON public.anuncios
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION public.validar_detalhe_anuncio_obrigatorio();

COMMENT ON TABLE public.anuncios IS 'Dados compartilhados dos anúncios; a tabela complementar 1:1 depende do tipo, abrangência e categoria.';
COMMENT ON TABLE public.anuncios_status_historico IS 'Auditoria das mudanças de status dos anúncios.';
COMMENT ON TABLE public.anuncios_imagens IS 'Arquivo persistente do anúncio; limite técnico inicial de 1 MiB, pois o mockup deixa formato/tamanho sem definição.';
COMMENT ON TABLE public.anuncios_redes_sociais IS 'Canais e links associados a cada anúncio.';

COMMIT;