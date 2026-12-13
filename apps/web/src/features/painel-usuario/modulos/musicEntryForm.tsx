import { useEffect, useRef, useState, type FormEvent } from "react";
import { Botao } from "../../../shared/design-system";
import "./musicEntryForm.css";

const estilos = ["MPB", "Pop", "Rock", "Sertanejo", "Samba/Pagode", "Forró", "Blues", "Eletrônica", "Gospel", "Reggae", "Jazz", "Outro"];
const plataformas = ["Spotify", "YouTube", "SoundCloud", "Deezer", "YouTube Music", "Bandcamp", "Apple Music", "Amazon Music", "TIDAL", "Outra plataforma"];
const redes = ["WhatsApp", "Instagram", "YouTube", "TikTok", "Facebook", "SoundCloud", "Spotify", "Bandcamp", "X (Twitter)", "Outro"];
const confirmacoes = [
  { nome: "autoral", texto: "Confirmo que a música inscrita é autoral e inédita, sem ser um cover." },
  { nome: "divulgacao", texto: "Autorizo a divulgação da foto, do nome artístico, da apresentação e do link na página inicial durante o destaque, caso a música seja vencedora." },
  { nome: "aplausos", texto: "Estou ciente de que cada usuário pode aplaudir várias músicas, uma vez por música em cada edição semanal." },
];

type DadosIniciais = { musica: string; estilo: string; detalhes?: FormData };

export function FormularioInscricaoMusica({ inicial, novaInscricao = !inicial, aoSalvar, aoFechar }: {
  inicial?: DadosIniciais;
  novaInscricao?: boolean;
  aoSalvar: (dados: FormData) => void;
  aoFechar: () => void;
}) {
  const anterior = (nome: string) => String(inicial?.detalhes?.get(nome) ?? "");
  const [estilosSelecionados, definirEstilos] = useState(() => inicial?.detalhes?.getAll("estilos").map(String) ?? (inicial?.estilo && estilos.includes(inicial.estilo) ? [inicial.estilo] : []));
  const [plataforma, definirPlataforma] = useState(anterior("plataforma"));
  const [foto, definirFoto] = useState<File | null>(() => {
    const arquivo = inicial?.detalhes?.get("foto");
    return arquivo instanceof File ? arquivo : null;
  });
  const [canais, definirCanais] = useState(() => (inicial?.detalhes?.getAll("rede") ?? []).map((rede, indice) => ({
    rede: String(rede), endereco: String(inicial?.detalhes?.getAll("enderecoRede")[indice] ?? ""),
  })));
  const [incluirCanal, definirIncluirCanal] = useState(false);
  const [rede, definirRede] = useState(redes[0]);
  const [endereco, definirEndereco] = useState("");
  const [aviso, definirAviso] = useState("");
  const fotoRef = useRef<HTMLInputElement>(null);
  const secoesObrigatorias = novaInscricao || Boolean(anterior("artista"));

  useEffect(() => {
    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") aoFechar();
    }
    window.addEventListener("keydown", fecharComEscape);
    return () => window.removeEventListener("keydown", fecharComEscape);
  }, [aoFechar]);

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (secoesObrigatorias && (!estilosSelecionados.length || !foto)) {
      definirAviso("Selecione pelo menos um estilo musical e adicione uma foto de divulgação.");
      return;
    }
    const dados = new FormData(evento.currentTarget);
    if (foto) dados.set("foto", foto);
    for (const canal of canais) {
      dados.append("rede", canal.rede);
      dados.append("enderecoRede", canal.endereco);
    }
    aoSalvar(dados);
  }

  return <div className="ui-formulario-modal-fundo" data-bloqueia-rolagem onMouseDown={(evento) => { if (evento.target === evento.currentTarget) aoFechar(); }}>
    <section className="inscricao-musica-modal" role="dialog" aria-modal="true" aria-labelledby="inscricao-musica-titulo">
      <header className="ui-formulario-modal-cabecalho">
        <div><h2 id="inscricao-musica-titulo">{novaInscricao ? "Inscrever música" : "Editar participação"}</h2><p>Tribo Sonora · Mais Aplaudidos da Semana</p></div>
        <button type="button" className="ui-formulario-modal-fechar" aria-label="Fechar formulário de inscrição" onClick={aoFechar} autoFocus>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </header>
      <form className="inscricao-musica-formulario" onSubmit={salvar}>
        <label>Nome artístico ou da banda *<input name="artista" maxLength={100} required={secoesObrigatorias} defaultValue={anterior("artista")} placeholder="Digite o nome artístico ou da banda" /></label>
        <label>Título da música *<input name="musica" maxLength={160} required defaultValue={inicial?.musica} placeholder="Digite o título da música" /></label>
        <section className="inscricao-musica-secao" aria-label="Estilo musical">
          <strong>Estilo musical *</strong>
          <details className="inscricao-musica-estilos">
            <summary className="ui-formulario-modal-seletor">{estilosSelecionados.join(", ") || "Selecione os estilos musicais"}</summary>
            <div className="inscricao-musica-opcoes">{estilos.map((estilo) => <label key={estilo}><input type="checkbox" name="estilos" value={estilo} checked={estilosSelecionados.includes(estilo)} onChange={(evento) => definirEstilos(evento.target.checked ? [...estilosSelecionados, estilo] : estilosSelecionados.filter((item) => item !== estilo))} />{estilo}</label>)}</div>
          </details>
        </section>
        <label>Plataforma da música *<select name="plataforma" value={plataforma} required={secoesObrigatorias} onChange={(evento) => definirPlataforma(evento.target.value)}>
          <option value="">Selecione a plataforma</option>{plataformas.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        {plataforma === "Outra plataforma" && <label>Nome da plataforma *<input name="outraPlataforma" required maxLength={100} defaultValue={anterior("outraPlataforma")} /></label>}
        <label>Link para ouvir a música *<input name="link" type="url" required={secoesObrigatorias} defaultValue={anterior("link")} placeholder="https://" /><small>Informe um único link direto para a música.</small></label>
        <label>Breve apresentação do artista ou da banda *<textarea name="apresentacao" required={secoesObrigatorias} defaultValue={anterior("apresentacao")} /><small>Essa apresentação poderá acompanhar o destaque da música vencedora.</small></label>
        <section className="inscricao-musica-secao" aria-label="Foto de divulgação">
          <strong>Foto de divulgação *</strong><small>A mesma foto será usada no concurso e na página inicial se a música for vencedora.</small>
          <div className="inscricao-musica-foto">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></svg>
            <strong>{foto?.name ?? "Adicione uma foto"}</strong>
            <input type="file" ref={fotoRef} accept="image/*" hidden onChange={(evento) => definirFoto(evento.target.files?.[0] ?? null)} />
            <div className="inscricao-musica-botoes"><Botao variante="contorno" onClick={() => fotoRef.current?.click()}>Selecionar foto</Botao>{foto && <Botao variante="texto" onClick={() => { definirFoto(null); if (fotoRef.current) fotoRef.current.value = ""; }}>Remover foto</Botao>}</div>
          </div>
        </section>
        <section className="inscricao-musica-secao" aria-label="Redes sociais e plataformas musicais">
          <strong>Redes sociais e plataformas musicais</strong><small>Opcional. Inclua links para seus perfis, um canal por vez.</small>
          {canais.map((canal, indice) => <div className="inscricao-musica-canal" key={`${canal.rede}-${canal.endereco}-${indice}`}><span>{canal.rede} · {canal.endereco}</span><Botao variante="texto" onClick={() => definirCanais(canais.filter((_, atual) => atual !== indice))}>Remover</Botao></div>)}
          {incluirCanal ? <div className="painel-cidade">
            <label>Plataforma<select value={rede} onChange={(evento) => definirRede(evento.target.value)}>{redes.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Endereço do perfil ou telefone<input value={endereco} onChange={(evento) => definirEndereco(evento.target.value)} /></label>
            <div className="inscricao-musica-botoes"><Botao variante="contorno" disabled={!endereco.trim()} onClick={() => { definirCanais([...canais, { rede, endereco: endereco.trim() }]); definirEndereco(""); definirIncluirCanal(false); }}>Adicionar</Botao><Botao variante="texto" onClick={() => { definirEndereco(""); definirIncluirCanal(false); }}>Cancelar</Botao></div>
          </div> : <Botao variante="contorno" onClick={() => definirIncluirCanal(true)}>＋ Incluir outro canal</Botao>}
        </section>
        <fieldset className="inscricao-musica-confirmacoes">
          <legend>Confirmações para participar</legend>
          <small>Leia e confirme as condições da inscrição.</small>
          {confirmacoes.map(({ nome, texto }) => <label key={nome}><input type="checkbox" name={nome} required={secoesObrigatorias} defaultChecked={!novaInscricao && Boolean(anterior(nome))} />{texto}</label>)}
          <div><strong>Critérios de desempate</strong><ol><li>Maior saldo de Claves do artista ou da banda.</li><li>Persistindo o empate, maior número de indicações válidas.</li></ol></div>
        </fieldset>
        {aviso && <p className="inscricao-musica-aviso" role="alert">{aviso}</p>}
        <small>Os dados são salvos nesta sessão.</small>
        <div className="ui-formulario-modal-acoes"><Botao variante="contorno" onClick={aoFechar}>Cancelar</Botao><Botao variante="primario" type="submit">{novaInscricao ? "Salvar rascunho" : "Salvar alterações"}</Botao></div>
      </form>
    </section>
  </div>;
}
