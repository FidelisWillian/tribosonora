import { useEffect, useRef, useState, type FormEvent } from "react";
import { Botao } from "../../shared/design-system";
import { listarCidadesCadastradas, listarEstadosDisponiveis, type CidadeDisponivel, type EstadoDisponivel } from "../cadastro-usuario/userRegistrationService";

const tipos = ["Show", "Festival", "Jam session", "Roda de samba", "Open mic", "Batalha musical", "Encontro musical", "Outro"];
const estilos = ["MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Forró", "Blues", "Eletrônica", "Gospel", "Reggae", "Jazz", "Outro"];
const entradas = ["Gratuita", "Paga", "Contribuição voluntária"];
const plataformas = ["WhatsApp", "Instagram", "YouTube", "TikTok", "Facebook", "SoundCloud", "Spotify", "Bandcamp", "X (Twitter)", "Link de ingressos", "Outro"];

export type DadosEventoFormulario = {
  titulo: string; local: string; cidade: string; uf: string; inicio: string; termino: string;
  detalhes?: FormData;
};

export function FormularioEvento({ inicial, aoSalvar, aoFechar }: {
  inicial?: DadosEventoFormulario;
  aoSalvar: (dados: DadosEventoFormulario) => void;
  aoFechar: () => void;
}) {
  const texto = (campo: string) => String(inicial?.detalhes?.get(campo) ?? "");
  const [estado, definirEstado] = useState(inicial?.uf ?? "");
  const [cidade, definirCidade] = useState(inicial?.cidade ?? "");
  const [estados, definirEstados] = useState<EstadoDisponivel[]>([]);
  const [cidades, definirCidades] = useState<CidadeDisponivel[]>([]);
  const [carregando, definirCarregando] = useState(false);
  const [aviso, definirAviso] = useState("");
  const [cidadeAlternativa, definirCidadeAlternativa] = useState("");
  const [entrada, definirEntrada] = useState(texto("entrada") || "Gratuita");
  const [estilosSelecionados, definirEstilos] = useState(() => inicial?.detalhes?.getAll("estilos").map(String) ?? []);
  const [imagem, definirImagem] = useState<File | null>(() => {
    const arquivo = inicial?.detalhes?.get("imagem");
    return arquivo instanceof File ? arquivo : null;
  });
  const [canais, definirCanais] = useState(() => (inicial?.detalhes?.getAll("plataforma") ?? []).map((plataforma, indice) => ({
    plataforma: String(plataforma), endereco: String(inicial?.detalhes?.getAll("enderecoCanal")[indice] ?? ""),
  })));
  const [canalAberto, definirCanalAberto] = useState(false);
  const [plataforma, definirPlataforma] = useState(plataformas[0]);
  const [endereco, definirEndereco] = useState("");
  const arquivoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let ativo = true;
    listarEstadosDisponiveis().then((lista) => { if (ativo) definirEstados(lista); }).catch(() => {
      if (ativo) definirAviso("Não foi possível carregar os estados.");
    });
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    if (!estado) return;
    const controle = new AbortController();
    definirCarregando(true);
    listarCidadesCadastradas(estado, controle.signal)
      .then((lista) => { if (!controle.signal.aborted) definirCidades(lista); })
      .catch(() => { if (!controle.signal.aborted) definirAviso("Não foi possível carregar as cidades deste estado."); })
      .finally(() => { if (!controle.signal.aborted) definirCarregando(false); });
    return () => controle.abort();
  }, [estado]);

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!estado || !cidade || (!inicial && !estilosSelecionados.length)) {
      definirAviso("Selecione o estado, a cidade e pelo menos um estilo musical.");
      return;
    }
    const dados = new FormData(evento.currentTarget);
    for (const canal of canais) {
      dados.append("plataforma", canal.plataforma);
      dados.append("enderecoCanal", canal.endereco);
    }
    if (imagem) dados.set("imagem", imagem);
    aoSalvar({ titulo: String(dados.get("titulo")).trim(), local: String(dados.get("local")).trim(), cidade, uf: estado, inicio: String(dados.get("inicio")), termino: String(dados.get("termino")), detalhes: dados });
  }

  return <form className="eventos-formulario" onSubmit={salvar} onInvalid={(evento) => {
    const grupo = (evento.target as HTMLElement).closest("details");
    if (grupo) grupo.open = true;
  }}>
    <details className="eventos-formulario-secao" open={!inicial}>
      <summary className="botao-detalhes-cidade">Cidade do evento{cidade && ` · ${cidade} - ${estado}`}</summary>
      <div className="painel-cidade">
        <label className="eventos-rotulo-localizacao">Estado
          <select value={estado} onChange={(evento) => {
            definirEstado(evento.target.value); definirCidade(""); definirCidades([]); definirCidadeAlternativa(""); definirCarregando(false); definirAviso("");
          }}>
            <option value="">Selecione um estado</option>
            {estado && !estados.some((item) => item.siglaUf === estado) && <option value={estado}>{estado}</option>}
            {estados.map((item) => <option key={item.siglaUf} value={item.siglaUf}>{item.nomeUf}</option>)}
          </select>
        </label>
        <label className="eventos-rotulo-localizacao">Cidade
          <select value={cidade} disabled={!estado || carregando} onChange={(evento) => { definirCidade(evento.target.value); definirAviso(""); }}>
            <option value="">{carregando ? "Carregando cidades..." : estado ? "Selecione uma cidade" : "Selecione primeiro um estado"}</option>
            {cidade && !cidades.some((item) => item.nomeCidade === cidade) && <option value={cidade}>{cidade}</option>}
            {cidades.map((item) => <option key={item.codigoIbge} value={item.nomeCidade}>{item.nomeCidade}</option>)}
          </select>
        </label>
        <details className="eventos-formulario-secao" open={!inicial}>
          <summary className="botao-detalhes-cidade botao-incluir-cidade">Sua cidade não está listada? Incluir cidade</summary>
          <div className="painel-cidade-alternativa">
            <label>Nome da cidade<input disabled={!estado} maxLength={80} value={cidadeAlternativa} onChange={(evento) => definirCidadeAlternativa(evento.target.value)} /></label>
            <button type="button" className="botao-incluir" disabled={!estado || !cidadeAlternativa.trim()} onClick={() => { definirCidade(cidadeAlternativa.trim()); definirAviso(""); }}>Incluir cidade</button>
          </div>
        </details>
      </div>
    </details>

    <details className="eventos-formulario-secao" open>
      <summary className="botao-detalhes-cidade">Endereço e horário do evento</summary>
      <div className="painel-cidade">
        <p>{cidade ? `${cidade} - ${estado}` : "Cidade selecionada no campo anterior."}</p>
        <label>Bairro<input name="bairro" defaultValue={texto("bairro")} maxLength={100} /></label>
        <div className="eventos-endereco-linha"><label>Rua ou avenida<input name="rua" defaultValue={texto("rua")} maxLength={120} /></label><label>Número<input name="numero" defaultValue={texto("numero")} maxLength={20} /></label></div>
        <label>Data do evento *<input name="data" type="date" required={!inicial || Boolean(texto("data"))} defaultValue={texto("data")} /></label>
        <div className="eventos-horarios"><label>Horário de início *<input name="inicio" required type="time" defaultValue={inicial?.inicio ?? "19:00"} /></label><label>Horário de fim *<input name="termino" required type="time" defaultValue={inicial?.termino ?? "23:00"} /></label></div>
      </div>
    </details>

    <label>Tipo de evento *<select name="tipo" required={!inicial || Boolean(texto("tipo"))} defaultValue={texto("tipo")}><option value="">Selecione o tipo de evento</option>{tipos.map((tipo) => <option key={tipo}>{tipo}</option>)}</select><small>Escolha a opção que melhor representa o evento.</small></label>
    <div className="eventos-formulario-secao"><strong>Estilo musical *</strong>
      <details className="eventos-estilos"><summary className="ui-formulario-modal-seletor">{estilosSelecionados.join(", ") || "Selecione os estilos musicais"}</summary>
        <div className="eventos-opcoes">{estilos.map((estilo) => <label key={estilo}><input type="checkbox" name="estilos" value={estilo} checked={estilosSelecionados.includes(estilo)} onChange={(evento) => definirEstilos(evento.target.checked ? [...estilosSelecionados, estilo] : estilosSelecionados.filter((item) => item !== estilo))} />{estilo}</label>)}</div>
      </details><small>Você pode selecionar mais de um estilo.</small>
    </div>
    <label>Título do evento *<input name="titulo" required maxLength={100} defaultValue={inicial?.titulo} /></label>
    <label>Descrição do evento *<textarea name="descricao" required={!inicial || Boolean(texto("descricao"))} defaultValue={texto("descricao")} /></label>
    <label>Atrações<input name="atracoes" defaultValue={texto("atracoes")} /><small>Se houver várias atrações, separe os nomes por vírgula.</small></label>
    <label>Nome do local *<input name="local" required maxLength={100} defaultValue={inicial?.local} /></label>
    <fieldset><legend>Entrada *</legend><div className="eventos-opcoes">{entradas.map((opcao) => <label key={opcao}><input type="radio" name="entrada" value={opcao} checked={entrada === opcao} onChange={() => definirEntrada(opcao)} />{opcao}</label>)}</div></fieldset>
    {entrada === "Paga" && <label>Preço inicial (R$)<input name="preco" type="number" min="0" step="0.01" defaultValue={texto("preco")} /></label>}

    <section className="eventos-formulario-secao" aria-label="Imagem ou cartaz do evento">
      <strong>Imagem ou cartaz do evento</strong><small>Opcional. Escolha um cartaz ou uma imagem que represente o evento.</small>
      <div className="eventos-cartaz">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8" cy="9" r="1.5" /><path d="m4 17 5-5 3 3 3-4 5 6" /></svg>
        <strong>{imagem?.name ?? "Adicione uma imagem"}</strong>
        <input ref={arquivoRef} type="file" accept="image/*" hidden onChange={(evento) => definirImagem(evento.target.files?.[0] ?? null)} />
        <div className="eventos-opcoes"><Botao variante="contorno" onClick={() => arquivoRef.current?.click()}>Selecionar imagem</Botao>
          {imagem && <Botao variante="texto" onClick={() => { definirImagem(null); if (arquivoRef.current) arquivoRef.current.value = ""; }}>Remover imagem</Botao>}
        </div>
      </div>
    </section>
    <section className="eventos-formulario-secao" aria-label="Redes sociais e plataformas musicais">
      <strong>Redes sociais e plataformas musicais</strong><small>Opcional. Adicione links para os perfis do evento ou do organizador.</small>
      {canais.map((canal, indice) => <div className="eventos-canal" key={`${canal.plataforma}-${canal.endereco}-${indice}`}><span>{canal.plataforma} · {canal.endereco}</span><Botao variante="texto" onClick={() => definirCanais(canais.filter((_, atual) => atual !== indice))}>Remover</Botao></div>)}
      {canalAberto ? <div className="painel-cidade">
        <label>Plataforma<select value={plataforma} onChange={(evento) => definirPlataforma(evento.target.value)}>{plataformas.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Endereço do perfil ou telefone<input value={endereco} onChange={(evento) => definirEndereco(evento.target.value)} /></label>
        <div className="eventos-opcoes"><Botao variante="contorno" disabled={!endereco.trim()} onClick={() => { definirCanais([...canais, { plataforma, endereco: endereco.trim() }]); definirEndereco(""); definirCanalAberto(false); }}>Adicionar</Botao><Botao variante="texto" onClick={() => { definirEndereco(""); definirCanalAberto(false); }}>Cancelar</Botao></div>
      </div> : <Botao variante="contorno" onClick={() => definirCanalAberto(true)}>＋ Incluir outro canal</Botao>}
    </section>

    <div className="eventos-formulario-termo"><label><input type="checkbox" name="avisarFas" defaultChecked={Boolean(texto("avisarFas"))} />Enviar este evento para minha lista de fãs</label><small>Marque esta opção somente se você for se apresentar neste evento. O envio ainda não está disponível.</small></div>
    <div className="eventos-formulario-termo"><p>Quem publica é responsável pela veracidade e atualização das informações do evento e pela autorização para divulgar contatos e materiais de terceiros.</p><label><input type="checkbox" name="responsabilidade" required defaultChecked={Boolean(texto("responsabilidade"))} />Li e estou ciente de que sou responsável pelas informações e pelos materiais que divulgo.</label></div>
    {aviso && <p className="eventos-formulario-aviso" role="alert">{aviso}</p>}
    <small>Os dados são salvos nesta sessão.</small>
    <div className="ui-formulario-modal-acoes"><Botao variante="contorno" onClick={aoFechar}>Cancelar</Botao><Botao variante="primario" type="submit">{inicial ? "Salvar alterações" : "Salvar rascunho"}</Botao></div>
  </form>;
}
