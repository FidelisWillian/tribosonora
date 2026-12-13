import { colaboracoes, musicosHobby, musicosProfissionais, musicosSessao } from "./anunciosCategoriasNacionais";
import { gravacaoEMixagem, producaoMusical, type AnuncioCategoriaNacional } from "./categoriasNacionais";

const escolas = [
  { id: "harmonia-viva-escola-de-musica-curitiba", titulo: "Harmonia Viva — Escola de Música", anunciante: "Paula Mendes", cidade: "Curitiba", uf: "PR", descricao: "Cursos de violão, guitarra, piano, teclado, canto e teoria musical para iniciantes e alunos avançados.", canais: ["Instagram", "YouTube", "Site oficial"], foto: "1520523839897-bd0b52f945a0", formato: "Aulas individuais e em grupo", tema: "Violão e guitarra · Piano e teclado · Canto" },
  { id: "compasso-centro-musical-sao-jose-dos-pinhais", titulo: "Compasso Centro Musical", anunciante: "Renato Costa", cidade: "São José dos Pinhais", uf: "PR", descricao: "Aprenda violão, guitarra, baixo e bateria com trilhas adaptadas ao ritmo de cada aluno.", canais: ["Instagram", "Site oficial"], foto: "1510915361894-db8b60106cb1", formato: "Aulas para crianças, jovens e adultos", tema: "Violão e guitarra · Bateria" },
  { id: "atelie-do-som-sao-paulo", titulo: "Ateliê do Som", anunciante: "Bia Fernandes", cidade: "São Paulo", uf: "SP", descricao: "Aulas de piano, canto e percepção musical, com atividades para diferentes idades e níveis.", canais: ["Instagram", "YouTube"], foto: "1507838153414-b4b713384a76", formato: "Formação musical e musicalização infantil", tema: "Piano e teclado · Canto" },
  { id: "ilha-sonora-musica-e-producao-florianopolis", titulo: "Ilha Sonora — Música e Produção", anunciante: "Som de Rua Produções", cidade: "Florianópolis", uf: "SC", descricao: "Cursos de produção musical, gravação, violão e guitarra para quem quer tocar ou produzir suas próprias faixas.", canais: ["Instagram", "Site oficial"], foto: "1598488035139-bdbb2231ce04", formato: "Música e tecnologia", tema: "Produção musical · Violão e guitarra" },
  { id: "voz-tecla-escola-musical-porto-alegre", titulo: "Voz & Tecla Escola Musical", anunciante: "Clube do Vinil", cidade: "Porto Alegre", uf: "RS", descricao: "Desenvolvimento vocal, piano e teclado, com foco em técnica, interpretação e prática musical.", canais: ["Instagram"], foto: "1516280440614-37939bbacd81", formato: "Aulas presenciais", tema: "Canto · Piano e teclado" },
  { id: "ritmo-escola-livre-curitiba", titulo: "Ritmo Escola Livre", anunciante: "Casa Horizonte", cidade: "Curitiba", uf: "PR", descricao: "Bateria, ritmo, percepção e introdução à produção musical, com prática em grupo.", canais: ["YouTube", "Site oficial"], foto: "1519892300165-cb5542fb47c7", formato: "Prática musical e conjunto", tema: "Bateria · Produção musical" },
  { id: "conservatorio-sopro-cordas-sao-paulo", titulo: "Conservatório Sopro & Cordas", anunciante: "Rafael Martins", cidade: "São Paulo", uf: "SP", descricao: "Aulas de flauta, saxofone, piano e teoria musical, com grupos de prática para alunos.", canais: ["Instagram", "YouTube"], foto: "1511379938547-c1f69419868d", formato: "Formação técnica e prática de conjunto", tema: "Instrumentos de sopro · Piano e teclado" },
] as const;

const estudios = [
  { id: "batucada-estudio-curitiba", titulo: "Batucada Estúdio", anunciante: "Marina Lopes", cidade: "Curitiba", uf: "PR", descricao: "Sala tratada acusticamente para ensaios de bandas, com espaço confortável e fácil acesso.", canais: ["Instagram"], foto: "1598488035139-bdbb2231ce04", formato: "Sala para bandas", tema: "bateria completa · amplificadores de guitarra e baixo · PA e microfones" },
  { id: "estacao-sonora-curitiba", titulo: "Estação Sonora", anunciante: "Bruno Almeida", cidade: "Curitiba", uf: "PR", descricao: "Ambiente para ensaios completos, com monitoração e estrutura para bandas de vários estilos.", canais: ["Instagram", "Site oficial"], foto: "1524368535928-5b5e00ddc76b", formato: "Sala ampla", tema: "bateria Yamaha · mesa digital · 4 retornos · microfones e amplificadores" },
  { id: "garagem-12-sala-de-ensaio-sao-jose-dos-pinhais", titulo: "Garagem 12 — Sala de Ensaio", anunciante: "Caio Nunes", cidade: "São José dos Pinhais", uf: "PR", descricao: "Espaço independente para ensaios semanais e preparação para apresentações.", canais: [], foto: "1506157786151-b8491531f063", formato: "Praticidade e custo acessível", tema: "bateria · cubos de guitarra e baixo · PA básico e 3 microfones" },
  { id: "plug-studio-sao-paulo", titulo: "Plug Studio", anunciante: "Fernanda Reis", cidade: "São Paulo", uf: "SP", descricao: "Estrutura para bandas que precisam ensaiar e preparar repertório antes de entrar em estúdio.", canais: ["Instagram", "YouTube"], foto: "1516280440614-37939bbacd81", formato: "Ensaio e pré-produção", tema: "bateria completa · amplificadores valvulados · PA e microfones Shure" },
  { id: "ilha-de-ensaio-florianopolis", titulo: "Ilha de Ensaio", anunciante: "João Pedro", cidade: "Florianópolis", uf: "SC", descricao: "Estúdio para ensaios de bandas e projetos instrumentais, com equipamentos bem cuidados.", canais: ["Site oficial"], foto: "1520523839897-bd0b52f945a0", formato: "Sala climatizada", tema: "bateria · amplificadores · teclado · PA e retornos" },
  { id: "volume-maximo-porto-alegre", titulo: "Volume Máximo", anunciante: "Helena Costa", cidade: "Porto Alegre", uf: "RS", descricao: "Sala preparada para bandas com alto volume e repertório pesado, sem abrir mão da organização acústica.", canais: ["Instagram"], foto: "1501386761578-eac5c94b800a", formato: "Rock e metal", tema: "bateria com pedal duplo · cabeçotes de guitarra · cubo de baixo e PA potente" },
  { id: "take-um-sala-musical-campinas", titulo: "Take Um Sala Musical", anunciante: "Estúdio Aurora", cidade: "Campinas", uf: "SP", descricao: "Espaço versátil para ensaios, preparação de shows e gravações simples de referência.", canais: [], foto: "1593078166038-9a6c9e2c1d90", formato: "Ensaios acústicos e elétricos", tema: "bateria · piano digital · amplificadores · PA e microfones" },
] as const;

const luthiers = [
  { id: "corda-fina-luthieria-curitiba", titulo: "Corda Fina — Luthieria", anunciante: "Camila Souza", cidade: "Curitiba", uf: "PR", descricao: "Manutenção cuidadosa para instrumentos de músicos profissionais e iniciantes.", canais: ["Instagram"], foto: "1510915361894-db8b60106cb1", tema: "regulagem · troca de cordas e trastes · elétrica · instalação de captadores · Guitarras e baixos" },
  { id: "oficina-do-som-sao-jose-dos-pinhais", titulo: "Oficina do Som", anunciante: "Lucas Ferreira", cidade: "São José dos Pinhais", uf: "PR", descricao: "Reparos estruturais e ajustes para melhorar conforto, afinação e tocabilidade.", canais: ["Site oficial"], foto: "1525201548942-d8732f6617a0", tema: "colagem · troca de pestana e rastilho · regulagem e revisão geral · Violões e guitarras" },
  { id: "atelie-das-cordas-sao-paulo", titulo: "Ateliê das Cordas", anunciante: "André Ribeiro", cidade: "São Paulo", uf: "SP", descricao: "Atendimento especializado para músicos de orquestra, estudantes e conservatórios.", canais: ["Instagram"], foto: "1612225330812-01a9c6b355ec", tema: "ajuste de cavalete · revisão · pequenos reparos e restauração sob avaliação · Instrumentos de arco" },
  { id: "madeira-viva-luthieria-florianopolis", titulo: "Madeira Viva Luthieria", anunciante: "Paula Mendes", cidade: "Florianópolis", uf: "SC", descricao: "Serviço artesanal com atenção à sonoridade, acabamento e conservação do instrumento.", canais: ["Instagram"], foto: "1550291652-6ea9114a47b1", tema: "regulagem · blindagem · revisão elétrica · acabamento e manutenção preventiva · Instrumentos elétricos e acústicos" },
  { id: "ritmo-madeira-porto-alegre", titulo: "Ritmo & Madeira", anunciante: "Renato Costa", cidade: "Porto Alegre", uf: "RS", descricao: "Manutenção e recuperação de instrumentos de percussão para estudo e palco.", canais: ["YouTube"], foto: "1519892300165-cb5542fb47c7", tema: "revisão de ferragens · troca de pele · recuperação de casco e regulagem · Percussão e bateria" },
  { id: "pedal-lab-eletronica-musical-curitiba", titulo: "Pedal Lab — Eletrônica Musical", anunciante: "Bia Fernandes", cidade: "Curitiba", uf: "PR", descricao: "Diagnóstico e manutenção de equipamentos eletrônicos usados por músicos.", canais: ["Instagram"], foto: "1593078166038-9a6c9e2c1d90", tema: "reparo de pedais · amplificadores · fontes · cabos e revisão de conexões · Pedais e amplificadores" },
  { id: "som-de-casa-assistencia-musical-campinas", titulo: "Som de Casa — Assistência Musical", anunciante: "Som de Rua Produções", cidade: "Campinas", uf: "SP", descricao: "Atendimento técnico para instrumentos de teclas, com orçamento após avaliação.", canais: ["Site oficial"], foto: "1520523839897-bd0b52f945a0", tema: "diagnóstico · limpeza técnica · manutenção e substituição de componentes · Teclados e pianos digitais" },
] as const;

const locadoras = [
  { id: "backline-curitiba-curitiba", titulo: "Backline Curitiba", anunciante: "Rafael Martins", cidade: "Curitiba", uf: "PR", descricao: "Locação de instrumentos e equipamentos para ensaios, gravações e apresentações. Consulte disponibilidade e montagem.", canais: ["Instagram"], foto: "1524368535928-5b5e00ddc76b", tema: "Locação de instrumentos · Locação de equipamentos" },
  { id: "som-na-medida-curitiba", titulo: "Som na Medida", anunciante: "Camila Rocha", cidade: "Curitiba", uf: "PR", descricao: "Estrutura de sonorização para pequenos e médios eventos, com operação técnica e suporte durante a apresentação.", canais: ["Instagram"], foto: "1506157786151-b8491531f063", tema: "Sonorização · Técnico de som" },
  { id: "palco-estrutura-pr-curitiba", titulo: "Palco & Estrutura PR", anunciante: "Diego Ferreira", cidade: "Curitiba", uf: "PR", descricao: "Montagem e apoio técnico de palco, com possibilidade de locação de estruturas e acessórios conforme a necessidade do evento.", canais: ["Instagram"], foto: "1470229722913-7c0e2dbbafd3", tema: "Técnico de palco · Locação de equipamentos" },
] as const;

const buscaBanda = [
  { id: "rafael-costa-curitiba", titulo: "Rafael Costa", anunciante: "Rafael Costa", cidade: "Curitiba", uf: "PR", descricao: "Disponível para entrar em banda de rock alternativo ou indie. Gosto de compor e busco um projeto autoral com ensaios regulares.", canais: ["Instagram"], foto: "1510915361894-db8b60106cb1", formato: "Guitarrista", tema: "Rock · Indie" },
  { id: "camila-rocha-sao-jose-dos-pinhais", titulo: "Camila Rocha", anunciante: "Camila Rocha", cidade: "São José dos Pinhais", uf: "PR", descricao: "Vocalista procurando músicos para formar uma banda de pop rock com repertório de covers e algumas músicas autorais.", canais: ["YouTube"], foto: "1516280440614-37939bbacd81", formato: "Vocalista", tema: "Pop rock · MPB" },
  { id: "bruno-lima-florianopolis", titulo: "Bruno Lima", anunciante: "Bruno Lima", cidade: "Florianópolis", uf: "SC", descricao: "Baterista com experiência em palco procura baixista, guitarrista e tecladista para projeto de groove e música dançante.", canais: ["Instagram"], foto: "1501386761578-eac5c94b800a", formato: "Baterista", tema: "Funk · Soul · Pop" },
  { id: "juliana-mendes-sao-paulo", titulo: "Juliana Mendes", anunciante: "Juliana Mendes", cidade: "São Paulo", uf: "SP", descricao: "Baixista disponível para integrar banda que já esteja ensaiando e tenha compromisso com shows e repertório.", canais: ["SoundCloud"], foto: "1524368856146-1a5fb7e5b7e8", formato: "Baixista", tema: "Hard rock · Metal" },
  { id: "diego-ferreira-porto-alegre", titulo: "Diego Ferreira", anunciante: "Diego Ferreira", cidade: "Porto Alegre", uf: "RS", descricao: "Quero cantar em banda já formada ou participar de um novo projeto. Tenho experiência com repertório de blues e soul.", canais: ["YouTube"], foto: "1508700115892-45ecd05ae2ad", formato: "Cantor / vocalista", tema: "Blues · Soul · Rock" },
  { id: "fernanda-alves-curitiba", titulo: "Fernanda Alves", anunciante: "Fernanda Alves", cidade: "Curitiba", uf: "PR", descricao: "Procuro pessoas para formar uma banda com sonoridade moderna, sintetizadores e composições próprias.", canais: ["Spotify"], foto: "1520523839897-bd0b52f945a0", formato: "Tecladista", tema: "Indie pop · Eletrônico" },
  { id: "marcos-silva-curitiba", titulo: "Marcos Silva", anunciante: "Marcos Silva", cidade: "Curitiba", uf: "PR", descricao: "Tenho repertório autoral e quero reunir músicos para montar um projeto acústico com possibilidade de apresentações.", canais: ["Instagram"], foto: "1511379938547-c1f69419868d", formato: "Violonista e compositor", tema: "MPB · Folk" },
] as const;

const bares = [
  { id: "porao-cultural-curitiba", titulo: "Porão Cultural", anunciante: "Marcos Vieira", cidade: "Curitiba", uf: "PR", descricao: "Casa intimista para shows independentes, noites temáticas e lançamentos de bandas locais.", canais: ["Instagram"], foto: "1470229722913-7c0e2dbbafd3", tema: "Rock e música autoral" },
  { id: "boteco-da-esquina-curitiba", titulo: "Boteco da Esquina", anunciante: "Renata Oliveira", cidade: "Curitiba", uf: "PR", descricao: "Bar descontraído com música ao vivo, petiscos e espaço para reunir amigos.", canais: ["Instagram"], foto: "1514933651103-005eec06c04b", tema: "Samba, pagode e MPB" },
  { id: "estacao-80-sao-jose-dos-pinhais", titulo: "Estação 80", anunciante: "Felipe Nascimento", cidade: "São José dos Pinhais", uf: "PR", descricao: "Espaço para bandas cover e autorais, com pista de dança e agenda de apresentações.", canais: ["Instagram", "Site oficial"], foto: "1506157786151-b8491531f063", tema: "Rock e pop" },
  { id: "casa-horizonte-sao-paulo", titulo: "Casa Horizonte", anunciante: "Aline Carvalho", cidade: "São Paulo", uf: "SP", descricao: "Palco dedicado à nova música independente, com noites de descoberta e festivais compactos.", canais: ["Instagram"], foto: "1459749411175-04bf5292ceea", tema: "Indie e alternativo" },
  { id: "ilha-acustica-florianopolis", titulo: "Ilha Acústica", anunciante: "Gabriel Martins", cidade: "Florianópolis", uf: "SC", descricao: "Ambiente acolhedor para apresentações acústicas e encontros com artistas da região.", canais: ["Instagram"], foto: "1516280440614-37939bbacd81", tema: "Voz e violão, MPB" },
  { id: "porao-do-blues-porto-alegre", titulo: "Porão do Blues", anunciante: "Eduardo Freitas", cidade: "Porto Alegre", uf: "RS", descricao: "Bar musical com shows de bandas locais e noites dedicadas a improvisação e clássicos.", canais: ["Instagram"], foto: "1516450360452-9312f5e86fc7", tema: "Blues e jazz" },
  { id: "armazem-da-musica-campinas", titulo: "Armazém da Música", anunciante: "Patrícia Lima", cidade: "Campinas", uf: "SP", descricao: "Espaço versátil para shows, festas musicais e eventos de artistas independentes.", canais: ["Instagram", "Site oficial"], foto: "1478737270239-2f02b77fc618", tema: "Pop, rock e eventos" },
] as const;

export const localidadesCidade = [
  { uf: "AC", nome: "Acre", cidades: ["Rio Branco"] },
  { uf: "AL", nome: "Alagoas", cidades: ["Maceió"] },
  { uf: "AP", nome: "Amapá", cidades: ["Macapá"] },
  { uf: "AM", nome: "Amazonas", cidades: ["Manaus"] },
  { uf: "BA", nome: "Bahia", cidades: ["Salvador"] },
  { uf: "CE", nome: "Ceará", cidades: ["Fortaleza"] },
  { uf: "DF", nome: "Distrito Federal", cidades: ["Brasília"] },
  { uf: "ES", nome: "Espírito Santo", cidades: ["Vitória"] },
  { uf: "GO", nome: "Goiás", cidades: ["Goiânia"] },
  { uf: "MA", nome: "Maranhão", cidades: ["São Luís"] },
  { uf: "MT", nome: "Mato Grosso", cidades: ["Cuiabá"] },
  { uf: "MS", nome: "Mato Grosso do Sul", cidades: ["Campo Grande"] },
  { uf: "MG", nome: "Minas Gerais", cidades: ["Belo Horizonte"] },
  { uf: "PA", nome: "Pará", cidades: ["Belém"] },
  { uf: "PB", nome: "Paraíba", cidades: ["João Pessoa"] },
  { uf: "PR", nome: "Paraná", cidades: ["Curitiba", "São José dos Pinhais"] },
  { uf: "PE", nome: "Pernambuco", cidades: ["Recife"] },
  { uf: "PI", nome: "Piauí", cidades: ["Teresina"] },
  { uf: "RJ", nome: "Rio de Janeiro", cidades: ["Rio de Janeiro"] },
  { uf: "RN", nome: "Rio Grande do Norte", cidades: ["Natal"] },
  { uf: "RS", nome: "Rio Grande do Sul", cidades: ["Porto Alegre"] },
  { uf: "RO", nome: "Rondônia", cidades: ["Porto Velho"] },
  { uf: "RR", nome: "Roraima", cidades: ["Boa Vista"] },
  { uf: "SC", nome: "Santa Catarina", cidades: ["Florianópolis"] },
  { uf: "SP", nome: "São Paulo", cidades: ["São Paulo", "Campinas"] },
  { uf: "SE", nome: "Sergipe", cidades: ["Aracaju"] },
  { uf: "TO", nome: "Tocantins", cidades: ["Palmas"] },
] as const;

export const categoriasCidade: readonly { atalho: string; slug: string; titulo: string; descricao: string; anuncios: readonly [AnuncioCategoriaNacional, ...AnuncioCategoriaNacional[]] }[] = [
  { atalho: "#musicians", slug: "musicos-cantores-e-bandas-hobby", titulo: "Músicos, Cantores e Bandas — Hobby", descricao: "A música acontece perto de você! Conheça músicos, cantores e bandas da sua cidade e descubra os talentos que fazem parte da cena musical local!", anuncios: musicosHobby },
  { atalho: "#schools", slug: "escolas-e-professores-de-musica", titulo: "Escolas e Professores de Música", descricao: "Aprender música pode estar mais perto do que você imagina! Encontre escolas e professores de música na sua cidade e descubra novas oportunidades para aprender e evoluir!", anuncios: escolas },
  { atalho: "#studios", slug: "estudios-de-ensaio", titulo: "Estúdios de Ensaio", descricao: "Seu próximo ensaio pode estar pertinho de você! Conheça estúdios da sua cidade, confira as opções disponíveis e encontre o espaço ideal para tocar com sua banda!", anuncios: estudios },
  { atalho: "#luthiers", slug: "luthiers-e-servicos", titulo: "Luthiers e Serviços", descricao: "Descubra luthiers e profissionais da sua cidade que trabalham com instrumentos musicais, desde a construção até a manutenção e personalização!", anuncios: luthiers },
  { atalho: "#rentals", slug: "locacao-de-equipamentos-e-instrumentos", titulo: "Locação de Equipamentos e Instrumentos", descricao: "Precisa de som, backline ou instrumentos só para um ensaio ou show? Encontre locadoras e pessoas da sua cidade que alugam equipamentos e instrumentos musicais!", anuncios: locadoras },
  { atalho: "#bandsearch", slug: "to-sem-banda", titulo: "Tô sem Banda", descricao: "Novos projetos musicais começam com boas conexões! Encontre músicos da sua cidade que procuram formar uma banda, entrar em um grupo ou encontrar parceiros para tocar!", anuncios: buscaBanda },
  { atalho: "#hire", slug: "musicos-cantores-e-bandas-profissional", titulo: "Músicos, Cantores e Bandas — Profissional", descricao: "Precisa contratar músicos, cantores ou uma banda? Seu próximo parceiro musical pode estar mais próximo do que você imagina!", anuncios: musicosProfissionais },
  { atalho: "#production", slug: "producao-musical", titulo: "Produção Musical", descricao: "Seu som merece uma produção de respeito! Conheça produtores musicais da sua cidade e descubra quem pode fazer a diferença no seu projeto!", anuncios: producaoMusical },
  { atalho: "#mixing", slug: "gravacao-e-mixagem", titulo: "Gravação e Mixagem", descricao: "Chegou a hora de tirar suas músicas do ensaio e colocar no mundo! Conheça profissionais e estúdios da sua cidade para gravar, mixar e valorizar o seu som!", anuncios: gravacaoEMixagem },
  { atalho: "#session", slug: "musico-de-sessao", titulo: "Músico de Sessão", descricao: "Uma guitarra, um baixo, uma bateria ou aquela voz que faltava! Encontre músicos de sessão na sua cidade e reúna os talentos certos para o seu som.", anuncios: musicosSessao },
  { atalho: "#collaborators", slug: "colaboracao-musical", titulo: "Colaboração Musical", descricao: "Encontre músicos da sua cidade para trocar ideias, criar composições e desenvolver projetos juntos.", anuncios: colaboracoes },
  { atalho: "#bars", slug: "bares-e-casas-de-show", titulo: "Bares e Casas de Show", descricao: "Do samba ao rock, sempre tem um som rolando por aí! Conheça bares e casas de show da sua cidade e descubra onde curtir música ao vivo.", anuncios: bares },
];
