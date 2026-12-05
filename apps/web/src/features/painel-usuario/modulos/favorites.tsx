import { CabecalhoModulo, CartaoModulo } from "./moduleComponents";

export function FavoritosUsuario() {
  return <section className="painel-pagina modulo-pagina" aria-label="Favoritos"><CabecalhoModulo titulo="Favoritos" descricao="Guarde anúncios para consultar depois e encontre rapidamente o que chamou sua atenção."/><CartaoModulo titulo="Meus anúncios favoritos" resumo="0 anúncios" classe="favoritos-vazio"><span className="favoritos-icone" aria-hidden="true">♡</span><p>Seus anúncios favoritos aparecerão aqui quando você clicar no coração de um anúncio.</p></CartaoModulo></section>;
}
