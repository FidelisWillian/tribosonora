-- Carteiras, razão de Claves e relações de indicação.
-- O saldo inicial dos usuários existentes começa em zero; não há ledger anterior que justifique migrar o valor demonstrativo da interface.
BEGIN;
SET LOCAL search_path TO public;

DO $$
BEGIN
    IF EXISTS (
        SELECT lower(btrim(email))
        FROM public.usuarios
        GROUP BY lower(btrim(email))
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'A migração de indicações requer a resolução prévia de e-mails duplicados em usuarios.';
    END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS usuarios_email_ci_uq
    ON public.usuarios (lower(btrim(email)));

CREATE TABLE IF NOT EXISTS public.claves_carteiras (
    id_carteira bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id bigint NOT NULL UNIQUE,
    saldo_atual numeric(12,2) NOT NULL DEFAULT 0,
    atualizado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT claves_carteiras_usuario_fk
        FOREIGN KEY (usuario_id) REFERENCES public.usuarios (id_usuario),
    CONSTRAINT claves_carteiras_saldo_ck
        CHECK (saldo_atual >= 0)
);

CREATE TABLE IF NOT EXISTS public.claves_movimentacoes (
    id_movimentacao bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id bigint NOT NULL,
    tipo varchar(20) NOT NULL,
    origem varchar(40) NOT NULL,
    referencia_id bigint,
    quantidade numeric(12,2) NOT NULL,
    saldo_anterior numeric(12,2) NOT NULL,
    saldo_posterior numeric(12,2) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'EFETIVADA',
    chave_idempotencia varchar(100) NOT NULL UNIQUE,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    efetivado_em timestamptz,
    CONSTRAINT claves_movimentacoes_usuario_fk
        FOREIGN KEY (usuario_id) REFERENCES public.usuarios (id_usuario),
    CONSTRAINT claves_movimentacoes_tipo_ck
        CHECK (tipo IN ('CREDITO', 'DEBITO', 'ESTORNO')),
    CONSTRAINT claves_movimentacoes_origem_ck
        CHECK (origem IN ('APLAUSO', 'EVENTO', 'INDICACAO', 'CONCURSO', 'DESTAQUE', 'PREMIUM', 'AJUSTE_ADMINISTRATIVO')),
    CONSTRAINT claves_movimentacoes_quantidade_ck
        CHECK (quantidade > 0),
    CONSTRAINT claves_movimentacoes_saldos_ck
        CHECK (saldo_anterior >= 0 AND saldo_posterior >= 0),
    CONSTRAINT claves_movimentacoes_status_ck
        CHECK (status IN ('PENDENTE', 'EFETIVADA', 'ESTORNADA', 'CANCELADA')),
    CONSTRAINT claves_movimentacoes_efetivacao_ck
        CHECK (status <> 'EFETIVADA' OR efetivado_em IS NOT NULL),
    CONSTRAINT claves_movimentacoes_idempotencia_ck
        CHECK (length(btrim(chave_idempotencia)) > 0)
);

CREATE INDEX IF NOT EXISTS claves_movimentacoes_usuario_criado_idx
    ON public.claves_movimentacoes (usuario_id, criado_em DESC);

CREATE TABLE IF NOT EXISTS public.indicacoes (
    id_indicacao bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_indicador_id bigint NOT NULL,
    usuario_indicado_id bigint NOT NULL UNIQUE,
    codigo_utilizado varchar(20) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'PENDENTE',
    recompensa_claves numeric(12,2) NOT NULL DEFAULT 50,
    movimentacao_claves_id bigint UNIQUE,
    criado_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    validada_em timestamptz,
    CONSTRAINT indicacoes_indicador_fk
        FOREIGN KEY (usuario_indicador_id) REFERENCES public.usuarios (id_usuario),
    CONSTRAINT indicacoes_indicado_fk
        FOREIGN KEY (usuario_indicado_id) REFERENCES public.usuarios (id_usuario),
    CONSTRAINT indicacoes_movimentacao_fk
        FOREIGN KEY (movimentacao_claves_id) REFERENCES public.claves_movimentacoes (id_movimentacao),
    CONSTRAINT indicacoes_nao_autorreferida_ck
        CHECK (usuario_indicador_id <> usuario_indicado_id),
    CONSTRAINT indicacoes_codigo_formato_ck
        CHECK (codigo_utilizado ~ '^[A-Z]{3}[0-9]{3}$'),
    CONSTRAINT indicacoes_status_ck
        CHECK (status IN ('PENDENTE', 'VALIDADA', 'INVALIDADA')),
    CONSTRAINT indicacoes_recompensa_ck
        CHECK (recompensa_claves >= 0),
    CONSTRAINT indicacoes_validada_data_ck
        CHECK (status <> 'VALIDADA' OR validada_em IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS indicacoes_indicador_criado_idx
    ON public.indicacoes (usuario_indicador_id, criado_em DESC);

INSERT INTO public.claves_carteiras (usuario_id)
SELECT id_usuario
FROM public.usuarios
ON CONFLICT (usuario_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.rejeitar_alteracao_movimentacao_claves()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Movimentações de Claves são imutáveis; registre uma nova movimentação para corrigir o saldo.';
END;
$$;

DROP TRIGGER IF EXISTS claves_movimentacoes_somente_insercao
    ON public.claves_movimentacoes;
CREATE TRIGGER claves_movimentacoes_somente_insercao
    BEFORE UPDATE OR DELETE ON public.claves_movimentacoes
    FOR EACH ROW EXECUTE FUNCTION public.rejeitar_alteracao_movimentacao_claves();
COMMENT ON TABLE public.claves_carteiras IS
    'Saldo materializado de consulta rápida; reconciliável com as movimentações efetivadas.';
COMMENT ON TABLE public.claves_movimentacoes IS
    'Razão imutável de créditos, débitos e estornos de Claves; correções são novas movimentações.';
COMMENT ON TABLE public.indicacoes IS
    'Vínculo único entre um novo usuário indicado e o usuário proprietário do código utilizado.';

COMMIT;