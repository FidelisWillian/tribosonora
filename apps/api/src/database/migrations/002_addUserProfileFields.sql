-- Campos complementares da tela Meu perfil.
BEGIN;
SET LOCAL search_path TO public;

ALTER TABLE public.usuarios
    ADD COLUMN IF NOT EXISTS apresentacao_publica text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS estilos_musicais text[] NOT NULL DEFAULT ARRAY[]::text[];

COMMENT ON COLUMN public.usuarios.apresentacao_publica IS
    'Texto público de apresentação do usuário no perfil Musik.';
COMMENT ON COLUMN public.usuarios.estilos_musicais IS
    'Estilos musicais de interesse selecionados pelo usuário.';

COMMIT;
