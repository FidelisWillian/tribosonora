import { musicosSessao, colaboracoes, escolasOnline, instrumentos, musicosHobby, musicosProfissionais } from "./anunciosCategoriasNacionais";

export type FiltroCategoriaNacional = "condicao" | "estilo" | "tipo";

export type AnuncioCategoriaNacional = {
  id: string;
  titulo: string;
  anunciante: string;
  cidade?: string;
  uf?: string;
  formato?: string;
  localizacao?: string;
  descricao: string;
  valor?: string;
  canais: readonly string[];
  tema?: string;
  foto: string;
  detalhes?: readonly string[];
} & Partial<Record<FiltroCategoriaNacional, string>>;

export type DadosCategoriaNacional = {
  atalho: string;
  rota: string;
  titulo: string;
  descricao: string;
  buscaPlaceholder: string;
  vazio: string;
  anuncios: readonly [AnuncioCategoriaNacional, ...AnuncioCategoriaNacional[]];
  destaque: { id: string; alt: string; descricao?: string };
  filtrarLocalizacao?: boolean;
  filtrosExtras?: readonly FiltroCategoriaNacional[];
  rotuloValor?: string;
  avisoNegociacao?: string;
};

const cursos = [
  { id: "guitarra", titulo: "Guitarra na Prática — Curso Online", anunciante: "Guitarra na Prática", cidade: "Curitiba", uf: "PR", formato: "Curso gravado", descricao: "Curso passo a passo de guitarra para iniciantes e intermediários, com exercícios e material complementar.", valor: "R$ 197 — acesso ao curso", canais: ["Site oficial"], tema: "Guitarra", foto: "1510915361894-db8b60106cb1" },
  { id: "producao", titulo: "Produza Sua Música", anunciante: "Produza Sua Música", cidade: "São Paulo", uf: "SP", formato: "Curso de produção musical", descricao: "Aprenda fluxo de produção, arranjos, gravação caseira e organização de um projeto autoral.", valor: "R$ 289 — acesso ao curso", canais: ["YouTube"], tema: "Produção musical", foto: "1598488035139-bdbb2231ce04" },
  { id: "canto", titulo: "Canto Livre — Aulas Online", anunciante: "Canto Livre", cidade: "Florianópolis", uf: "SC", formato: "Aulas ao vivo", descricao: "Aulas individuais por videochamada, técnica vocal, respiração e interpretação para diferentes níveis.", valor: "R$ 90 por aula", canais: ["WhatsApp"], tema: "Canto", foto: "1516280440614-37939bbacd81" },
  { id: "teoria", titulo: "Teoria Musical Descomplicada", anunciante: "Teoria Musical Descomplicada", cidade: "Porto Alegre", uf: "RS", formato: "Curso digital", descricao: "Curso de harmonia, leitura, percepção e composição para quem quer compreender melhor a música.", valor: "R$ 149 — acesso ao curso", canais: ["Site oficial"], tema: "Teoria musical", foto: "1507838153414-b4b713384a76" },
] as const;

export const gravacaoEMixagem = [
  { id: "estudio-frequencia", titulo: "Estúdio Frequência — Gravação", anunciante: "Estúdio Frequência", cidade: "Curitiba", uf: "PR", formato: "Estúdio de gravação", descricao: "Gravação de voz e instrumentos para singles, demos e projetos autorais, com edição e limpeza de áudio. As faixas são organizadas e entregues prontas para a mixagem, com atendimento remoto.", valor: "A partir de R$ 90/h", canais: ["Instagram"], tema: "Gravação", foto: "1598488035139-bdbb2231ce04" },
  { id: "mixlab", titulo: "MixLab — Engenharia de Áudio", anunciante: "MixLab", cidade: "São Paulo", uf: "SP", formato: "Mixagem remota", descricao: "Mixagem de faixas gravadas pelo artista, com revisão e entrega de versões para plataformas digitais.", valor: "A partir de R$ 350 por música", canais: ["Site oficial"], tema: "Mixagem", foto: "1520523839897-bd0b52f945a0" },
  { id: "marcos-vieira", titulo: "Marcos Vieira — Engenheiro de Som", anunciante: "Marcos Vieira", cidade: "Porto Alegre", uf: "RS", formato: "Mixagem e edição", descricao: "Edição vocal, limpeza de áudio, mixagem e preparação de stems para masterização.", valor: "Valor negociável", canais: ["WhatsApp"], tema: "Edição de áudio", foto: "1511379938547-c1f69419868d" },
  { id: "sala-12", titulo: "Sala 12 — Estúdio", anunciante: "Sala 12", cidade: "Florianópolis", uf: "SC", formato: "Gravação presencial", descricao: "Captação de bandas, voz, bateria e instrumentos em sala acusticamente tratada. O estúdio oferece acompanhamento técnico, orientação de microfonação e entrega das faixas prontas para edição e mixagem.", valor: "A partir de R$ 120/h", canais: ["Instagram", "Facebook", "YouTube", "WhatsApp", "Site oficial"], tema: "Gravação ao vivo", foto: "1506157786151-b8491531f063" },
] as const;

export const producaoMusical = [
  { id: "estudio-norte", titulo: "Estúdio Norte — Produção Musical", anunciante: "Estúdio Norte", cidade: "Curitiba", uf: "PR", formato: "Produtor musical", descricao: "Desenvolvimento de repertório, arranjos e direção musical para artistas independentes. O trabalho inclui organizar referências, timbres e a estrutura das faixas para a gravação e o lançamento.", valor: "Produção completa: sob consulta", canais: ["Instagram"], tema: "Rock", foto: "1598488035139-bdbb2231ce04" },
  { id: "ana-ribeiro", titulo: "Ana Ribeiro — Produtora", anunciante: "Ana Ribeiro", cidade: "São Paulo", uf: "SP", formato: "Produtora e arranjadora", descricao: "Desenvolvimento de repertório, arranjos e direção musical para artistas independentes, da concepção das músicas à pré-produção, com orientação artística e preparação das faixas para gravação.", valor: "Projeto ou pacote negociável", canais: ["Instagram", "Facebook", "YouTube", "WhatsApp", "Site oficial"], tema: "MPB", foto: "1524368535928-5b5e00ddc76b" },
  { id: "ponte-sonora", titulo: "Ponte Sonora Produções", anunciante: "Ponte Sonora Produções", cidade: "Florianópolis", uf: "SC", formato: "Produção remota", descricao: "Produção de música autoral à distância, com acompanhamento de demos, referências e organização das etapas.", valor: "Orçamento por projeto", canais: ["YouTube"], tema: "Indie", foto: "1516280440614-37939bbacd81" },
  { id: "lucas-prado", titulo: "Lucas Prado — Produtor", anunciante: "Lucas Prado", cidade: "Porto Alegre", uf: "RS", formato: "Produtor musical", descricao: "Apoio a bandas na definição da identidade sonora, dos arranjos, da pré-produção e do plano de gravação.", valor: "Valor negociável", canais: ["Instagram"], tema: "Rock alternativo", foto: "1511379938547-c1f69419868d" },
] as const;

export const categoriasNacionais: readonly DadosCategoriaNacional[] = [
  {
    atalho: "#courses-online",
    rota: "/cursos-online",
    titulo: "Cursos Online",
    descricao: "Aprenda música de qualquer lugar com cursos e aulas digitais de profissionais.",
    buscaPlaceholder: "Buscar cursos online",
    vazio: "Nenhum curso encontrado com os filtros selecionados.",
    anuncios: cursos,
    destaque: { id: "guitarra", alt: "Pessoa tocando guitarra", descricao: "Curso passo a passo de guitarra para iniciantes e intermediários, com aulas gravadas, exercícios e material complementar. Aprenda no seu ritmo, de qualquer lugar do Brasil." },
  },
  {
    atalho: "#mixing-remote",
    rota: "/gravacao-e-mixagem-remota",
    titulo: "Gravação e Mixagem Remota",
    descricao: "Quer gravar sua música ou dar aquele trato no som? Encontre profissionais que oferecem serviços de gravação e mixagem online e ajude sua música a ganhar vida!",
    buscaPlaceholder: "Buscar serviços de gravação e mixagem",
    vazio: "Nenhum serviço de gravação ou mixagem encontrado com os filtros selecionados.",
    anuncios: gravacaoEMixagem,
    destaque: { id: "sala-12", alt: "Palco iluminado durante uma apresentação musical", descricao: "Captação de bandas, voz, bateria e instrumentos em sala acusticamente tratada, com acompanhamento técnico durante toda a sessão. A equipe orienta a microfonação, organiza as faixas e entrega os arquivos prontos para edição e mixagem." },
  },
  {
    atalho: "#production-remote",
    rota: "/producao-musical-remota",
    titulo: "Produção Musical Remota",
    descricao: "Sua música merece sair do papel! Encontre quem possa somar na produção, nos arranjos e na criação do seu som, de onde estiver!",
    buscaPlaceholder: "Buscar serviços de produção musical",
    vazio: "Nenhum serviço de produção musical encontrado com os filtros selecionados.",
    anuncios: producaoMusical,
    destaque: { id: "ana-ribeiro", alt: "Ambiente de uma apresentação musical", descricao: "Desenvolvimento de repertório, arranjos e direção musical para artistas independentes. Ana acompanha o projeto da concepção das músicas à pré-produção, com orientação artística, identidade sonora e preparação das faixas para gravação." },
  },
  {
    atalho: "#session-online",
    rota: "/musico-de-sessao-online",
    titulo: "Músico de Sessão Online",
    descricao: "Seu som pode ganhar novos talentos! Encontre músicos de diferentes instrumentos e estilos para gravar com você, de qualquer lugar do Brasil!",
    buscaPlaceholder: "Buscar músicos de sessão",
    vazio: "Nenhum músico de sessão encontrado com os filtros selecionados.",
    anuncios: musicosSessao,
    destaque: { id: "bia-santos-voz-de-sessao", alt: "Apresentação musical ao vivo" },
  },
  {
    atalho: "#collaborator-online",
    rota: "/colaboracao-musical-online",
    titulo: "Colaboração Musical Online",
    descricao: "Quer fazer música em parceria? Encontre músicos para trocar ideias, criar composições e desenvolver projetos juntos, mesmo à distância!",
    buscaPlaceholder: "Buscar colaboradores musicais",
    vazio: "Nenhuma colaboração encontrada com os filtros selecionados.",
    anuncios: colaboracoes,
    destaque: { id: "joao-pedro-baixo-para-projeto-autoral", alt: "Músicos em uma apresentação" },
  },
  {
    atalho: "#school-online",
    rota: "/escolas-e-professores-de-musica-online",
    titulo: "Escolas e Professores de Música Online",
    descricao: "Quer aprender música sem sair de casa? Encontre professores e escolas que oferecem aulas online e comece a aprender no seu ritmo!",
    buscaPlaceholder: "Buscar escolas, professores ou instrumentos",
    vazio: "Nenhuma escola ou professor encontrado para essa busca.",
    anuncios: escolasOnline,
    destaque: { id: "escola-harmonia-aberta", alt: "Apresentação musical" },
    filtrarLocalizacao: false,
    rotuloValor: "Modalidade",
  },
  {
    atalho: "#instruments-national",
    rota: "/instrumentos-e-equipamentos",
    titulo: "Instrumentos e Equipamentos",
    descricao: "Instrumentos, equipamentos e novas oportunidades! Confira o que a galera da música está anunciando por aí!",
    buscaPlaceholder: "Buscar instrumentos e equipamentos",
    vazio: "Nenhum instrumento ou equipamento encontrado com os filtros selecionados.",
    anuncios: instrumentos,
    destaque: { id: "guitarra-squier-stratocaster", alt: "Guitarra elétrica" },
    filtrosExtras: ["condicao"],
    avisoNegociacao: "A Tribo Sonora oferece espaço para publicar anúncios. O contato, o pagamento, a entrega e a verificação das condições do produto são de responsabilidade de compradores e vendedores.",
  },
  {
    atalho: "#musicians",
    rota: "/musicos-cantores-e-bandas-hobby",
    titulo: "Músicos, Cantores e Bandas — Hobby",
    descricao: "Tem música boa por aí! Conheça músicos, cantores e bandas que compartilham seu talento, mostre seu apoio e descubra novos sons de todo o Brasil!",
    buscaPlaceholder: "Buscar músicos, cantores e bandas",
    vazio: "Nenhum perfil encontrado com os filtros selecionados.",
    anuncios: musicosHobby,
    destaque: { id: "aurora-de-vidro", alt: "Banda se apresentando em um palco iluminado" },
    filtrosExtras: ["estilo", "tipo"],
  },
  {
    atalho: "#hire",
    rota: "/musicos-cantores-e-bandas-profissional",
    titulo: "Músicos, Cantores e Bandas — Profissional",
    descricao: "Precisa contratar músicos, cantores ou uma banda? Seu próximo parceiro musical pode estar mais próximo do que você imagina!",
    buscaPlaceholder: "Buscar artistas e bandas para contratar",
    vazio: "Nenhum profissional encontrado com os filtros selecionados.",
    anuncios: musicosProfissionais,
    destaque: { id: "aurora-de-vidro", alt: "Banda de rock em apresentação" },
    filtrarLocalizacao: false,
    filtrosExtras: ["estilo"],
    rotuloValor: "Cachê",
  },
];
