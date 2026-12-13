import { useLayoutEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { Botao, CabecalhoMusik } from "../../shared/design-system";
import { CategoriaNacional } from "./categoriaNacional";
import { categoriasCidade, localidadesCidade } from "./categoriasCidade";
import { CartaoCategoria } from "./homepage";
import { categoriasHomepage, idCategoriasCidade } from "./homepageCategories";
import "./categoriasPorCidade.css";

const voltarParaCategorias = `/#${idCategoriasCidade}`;
const destaques: Record<string, string> = {
  Curitiba: "Banda Vértigo",
  "São Paulo": "Aurora de Vidro",
  "Rio de Janeiro": "Maré Elétrica",
  "Belo Horizonte": "Horizonte Sonoro",
  "Porto Alegre": "Porão do Blues",
  Brasília: "Cerrado Elétrico",
  Aracaju: "Maré de Dentro",
  "São José dos Pinhais": "Estação 80",
  Campinas: "Armazém da Música",
};

function obterCidades(uf: string | null): readonly string[] {
  return localidadesCidade.find((estado) => estado.uf === uf)?.cidades ?? [];
}

function EscolherCidade({ titulo, caminho }: { titulo: string; caminho: string }) {
  const { state } = useLocation();
  const navegar = useNavigate();
  const selecaoAnterior = typeof state?.uf === "string" && obterCidades(state.uf).includes(state.cidade);
  const [uf, definirUf] = useState<string>(selecaoAnterior ? state.uf : "PR");
  const [cidade, definirCidade] = useState<string>(selecaoAnterior ? state.cidade : "Curitiba");
  const cidades = obterCidades(uf);

  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);

  return <div className="categoria-nacional-pagina">
    <CabecalhoMusik><Link className="ui-botao ui-botao--contorno" to="/" state={{ voltarAoTopo: true }}>Voltar</Link></CabecalhoMusik>
    <main className="categoria-nacional-conteudo">
      <section className="cidade-escolha" aria-labelledby="cidade-escolha-titulo">
        <Link className="categoria-nacional-voltar" to={voltarParaCategorias}>← Voltar à página inicial</Link>
        <header className="categoria-nacional-cabecalho">
          <div>
            <h1 id="cidade-escolha-titulo">Encontre na<br /><span className="cidade-titulo-destaque">sua cidade</span></h1>
            <p>Você escolheu <strong>{titulo}</strong>. Selecione o estado e a cidade para ver os anúncios dessa categoria.</p>
          </div>
        </header>
        <form className="cidade-escolha-formulario" onSubmit={(evento) => {
          evento.preventDefault();
          if (cidades.includes(cidade)) navegar(`${caminho}?${new URLSearchParams({ uf, cidade })}`);
        }}>
          <label className="cidade-escolha-campo">
            <span aria-hidden="true">⌖</span>
            <select className="ui-controle ui-seletor" aria-label="Estado" value={uf} required onChange={(evento) => { definirUf(evento.target.value); definirCidade(""); }}>
              <option value="">Escolha um estado</option>
              {localidadesCidade.map((estado) => <option key={estado.uf} value={estado.uf}>{estado.nome} ({estado.uf})</option>)}
            </select>
          </label>
          <label className="cidade-escolha-campo">
            <span aria-hidden="true">⌖</span>
            <select className="ui-controle ui-seletor" aria-label="Cidade" value={cidade} disabled={!uf} required onChange={(evento) => definirCidade(evento.target.value)}>
              <option value="">{uf ? "Escolha uma cidade" : "Escolha primeiro um estado"}</option>
              {cidades.map((nome) => <option key={nome}>{nome}</option>)}
            </select>
          </label>
          <Botao type="submit" disabled={!cidade}>Buscar <span aria-hidden="true">→</span></Botao>
        </form>
      </section>
    </main>
  </div>;
}

export function CategoriasPorCidade() {
  const { categoria: slug } = useParams();
  const [parametros] = useSearchParams();
  const categoria = categoriasCidade.find((item) => item.slug === slug);
  if (!categoria) return <Navigate to={voltarParaCategorias} replace />;

  const caminho = `/cidade/${categoria.slug}`;
  const uf = parametros.get("uf");
  const cidade = parametros.get("cidade");
  if (!uf || !cidade || !obterCidades(uf).includes(cidade)) {
    return <EscolherCidade key={caminho} titulo={categoria.titulo} caminho={caminho} />;
  }

  const categoriaDoDestaque = categoriasCidade.find((item) => item.slug === parametros.get("destaque")) ?? categoria;
  const usarDestaqueDaCidade = categoriaDoDestaque.atalho === "#musicians" && uf === "PR" && cidade === "Curitiba";
  const anuncioEmDestaque = usarDestaqueDaCidade
    ? undefined
    : categoriaDoDestaque.anuncios.find((anuncio) => anuncio.uf === uf && anuncio.cidade === cidade);
  const consulta = new URLSearchParams({ uf, cidade, destaque: categoriaDoDestaque.slug }).toString();
  const categorias = (
    <nav className="cidade-categorias home-grade-categorias" aria-label="Categorias disponíveis por cidade">
      {categoriasHomepage.filter((item) => item.grupo === "cidade").map((item) => {
        const local = categoriasCidade.find(({ atalho }) => atalho === item.href);
        return local && <CartaoCategoria key={item.href} nome={item.nome} iconeHtml={item.iconeHtml}
          ativo={local.slug === slug} destino={`/cidade/${local.slug}?${consulta}`} />;
      })}
    </nav>
  );

  return <CategoriaNacional
    key={consulta}
    {...categoria}
    rota={caminho}
    buscaPlaceholder="Buscar nesta categoria"
    vazio={`Nenhum anúncio encontrado em ${cidade}.`}
    destaque={{ id: categoria.anuncios[0].id, alt: "" }}
    filtrarLocalizacao={false}
    contextoCidade={{ cidade, uf, destaque: destaques[cidade] ?? "Destaque musical", anuncioEmDestaque, caminhoEscolha: caminho, categorias }}
  />;
}
