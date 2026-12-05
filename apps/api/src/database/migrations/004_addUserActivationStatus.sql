-- Registra a situação da conta e quando o usuário a desativou.
BEGIN;
SET LOCAL search_path TO public;

ALTER TABLE public.usuarios
    ADD COLUMN IF NOT EXISTS ativo boolean NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS desativado_em timestamptz;

COMMENT ON COLUMN public.usuarios.ativo IS
    'Indica se a conta pode autenticar e acessar o Musik.';
COMMENT ON COLUMN public.usuarios.desativado_em IS
    'Data e hora em que a conta foi desativada pelo usuário.';

COMMIT;
