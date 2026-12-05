-- Musikcom — dados iniciais compartilhados do cadastro.
-- Executar depois da migration 001_createUserRegistrationSchema.sql.
BEGIN;
SET LOCAL search_path TO public;

INSERT INTO public.ufs (sigla_uf, codigo_ibge_uf, nome_uf) VALUES
    ('AC', '12', 'Acre'),
    ('AL', '27', 'Alagoas'),
    ('AP', '16', 'Amapá'),
    ('AM', '13', 'Amazonas'),
    ('BA', '29', 'Bahia'),
    ('CE', '23', 'Ceará'),
    ('DF', '53', 'Distrito Federal'),
    ('ES', '32', 'Espírito Santo'),
    ('GO', '52', 'Goiás'),
    ('MA', '21', 'Maranhão'),
    ('MT', '51', 'Mato Grosso'),
    ('MS', '50', 'Mato Grosso do Sul'),
    ('MG', '31', 'Minas Gerais'),
    ('PA', '15', 'Pará'),
    ('PB', '25', 'Paraíba'),
    ('PR', '41', 'Paraná'),
    ('PE', '26', 'Pernambuco'),
    ('PI', '22', 'Piauí'),
    ('RJ', '33', 'Rio de Janeiro'),
    ('RN', '24', 'Rio Grande do Norte'),
    ('RS', '43', 'Rio Grande do Sul'),
    ('RO', '11', 'Rondônia'),
    ('RR', '14', 'Roraima'),
    ('SC', '42', 'Santa Catarina'),
    ('SP', '35', 'São Paulo'),
    ('SE', '28', 'Sergipe'),
    ('TO', '17', 'Tocantins')
ON CONFLICT (sigla_uf) DO NOTHING;

INSERT INTO public.cidades
    (codigo_ibge, nome_cidade, sigla_uf, capital, origem)
VALUES
    ('1200401', 'Rio Branco', 'AC', true, 'capital_inicial'),
    ('2704302', 'Maceió', 'AL', true, 'capital_inicial'),
    ('1600303', 'Macapá', 'AP', true, 'capital_inicial'),
    ('1302603', 'Manaus', 'AM', true, 'capital_inicial'),
    ('2927408', 'Salvador', 'BA', true, 'capital_inicial'),
    ('2304400', 'Fortaleza', 'CE', true, 'capital_inicial'),
    ('5300108', 'Brasília', 'DF', true, 'capital_inicial'),
    ('3205309', 'Vitória', 'ES', true, 'capital_inicial'),
    ('5208707', 'Goiânia', 'GO', true, 'capital_inicial'),
    ('2111300', 'São Luís', 'MA', true, 'capital_inicial'),
    ('5103403', 'Cuiabá', 'MT', true, 'capital_inicial'),
    ('5002704', 'Campo Grande', 'MS', true, 'capital_inicial'),
    ('3106200', 'Belo Horizonte', 'MG', true, 'capital_inicial'),
    ('1501402', 'Belém', 'PA', true, 'capital_inicial'),
    ('2507507', 'João Pessoa', 'PB', true, 'capital_inicial'),
    ('4106902', 'Curitiba', 'PR', true, 'capital_inicial'),
    ('2611606', 'Recife', 'PE', true, 'capital_inicial'),
    ('2211001', 'Teresina', 'PI', true, 'capital_inicial'),
    ('3304557', 'Rio de Janeiro', 'RJ', true, 'capital_inicial'),
    ('2408102', 'Natal', 'RN', true, 'capital_inicial'),
    ('4314902', 'Porto Alegre', 'RS', true, 'capital_inicial'),
    ('1100205', 'Porto Velho', 'RO', true, 'capital_inicial'),
    ('1400100', 'Boa Vista', 'RR', true, 'capital_inicial'),
    ('4205407', 'Florianópolis', 'SC', true, 'capital_inicial'),
    ('3550308', 'São Paulo', 'SP', true, 'capital_inicial'),
    ('2800308', 'Aracaju', 'SE', true, 'capital_inicial'),
    ('1721000', 'Palmas', 'TO', true, 'capital_inicial')
ON CONFLICT DO NOTHING;
INSERT INTO public.avatares (codigo_avatar, nome_avatar, caminho_imagem) VALUES
    ('toca-discos', 'Toca-discos', '/imagens/avatares/toca-discos.webp'),
    ('fones', 'Fones', '/imagens/avatares/fones.webp'),
    ('player-portatil', 'Player portátil', '/imagens/avatares/player-portatil.webp'),
    ('mesa-de-som', 'Mesa de som', '/imagens/avatares/mesa-de-som.webp'),
    ('notas-musicais', 'Notas musicais', '/imagens/avatares/notas-musicais.webp'),
    ('guitarra', 'Guitarra', '/imagens/avatares/guitarra.webp'),
    ('microfone', 'Microfone', '/imagens/avatares/microfone.webp'),
    ('onda-sonora', 'Onda sonora', '/imagens/avatares/onda-sonora.webp'),
    ('vinil-com-fones', 'Vinil com fones', '/imagens/avatares/vinil-com-fones.webp'),
    ('bateria', 'Bateria', '/imagens/avatares/bateria.webp')
ON CONFLICT (codigo_avatar) DO NOTHING;

COMMIT;


