-- Define o perfil administrativo da conta. Cadastros comuns permanecem como false.
BEGIN;
SET LOCAL search_path TO public;

ALTER TABLE public.usuarios
    ADD COLUMN IF NOT EXISTS administrador boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.usuarios.administrador IS
    'Indica se a conta possui acesso administrativo ao Musikcom.';

COMMIT;
