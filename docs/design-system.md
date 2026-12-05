# Biblioteca visual Musik

Os estilos e componentes compartilhados do frontend ficam em `apps/web/src/shared/design-system`. A biblioteca traduz os padrões do mockup `docs/Mockup/TriboSonora_V8_29.html` para tokens CSS e componentes React reutilizáveis.

## O que está centralizado

- `tokens.css`: cores da marca e do texto, gradientes, tipografia, tamanhos, raios, foco e sombra.
- `base.css`: fonte e cor globais, reset de `box-sizing`, controles nativos, foco de teclado e movimento reduzido.
- `components.css`: marca Musik, botões e campos.
- `panelPrimitives.css`: botão Voltar, item de navegação, ícone e hierarquia do título compartilhados pelos painéis autenticados.
- `MarcaMusik`: única logo e slogan do Musik, com as mesmas proporções em todas as telas e ajuste responsivo compartilhado.
- `CabecalhoMusik`: cabeçalho reutilizável com logo fixa à esquerda e ações configuráveis à direita.
- `MenuPainelMobile`: gaveta móvel compartilhada pelos painéis de usuário e administração, com marca compacta e fechamento por botão ou tecla Escape.
- `Botao`: botão HTML acessível com variantes `primario`, `contorno` e `texto`, além do modo compacto.
- `Campo`: associação visual e semântica do rótulo com o controle.
- `PopupNotificacao`: diálogo visual para erros, sucessos, avisos e informações, com fechamento por botão ou tecla Escape.

`styles.css` reúne os estilos globais e é importado uma vez em `apps/web/src/main.tsx`. Os componentes React podem ser importados do ponto de entrada `apps/web/src/shared/design-system`.

Tokens `--musik-panel-*` centralizam as medidas compartilhadas pelos painéis (cabeçalho, menu, conteúdo, títulos e cartões de indicadores). `ui-painel-*` aplica os padrões comuns de botão Voltar, navegação e títulos. As telas mantêm nos CSS locais somente estrutura e comportamento específicos de cada painel.

## Uso

```tsx
import { Botao, CabecalhoMusik, Campo, PopupNotificacao } from "../../shared/design-system";

<CabecalhoMusik hrefMarca="#inicio">
  <Botao variante="contorno">Entrar</Botao>
</CabecalhoMusik>

<Campo htmlFor="email" rotulo="E-mail">
  <input className="ui-controle" id="email" type="email" />
</Campo>

<Botao variante="primario" type="submit">Salvar</Botao>

<PopupNotificacao
  variante="erro"
  titulo="Não foi possível salvar"
  mensagem="Revise os dados e tente novamente."
  aoFechar={fecharAviso}
/>
```

Para um botão com aparência secundária, use `variante="contorno"`; para uma ação discreta, `variante="texto"`. `Botao` usa `type="button"` por padrão. Declare `type="submit"` quando ele enviar um formulário.

## Regras de extensão

1. Use `--musik-*` em vez de copiar cores, gradientes, fontes e raios da marca para um CSS de tela.
2. Use `ui-controle` em inputs, selects e textareas. Mantenha no CSS da tela somente diferenças necessárias de contexto, como altura ou tamanho de texto.
3. Use `Botao` e `MarcaMusik` em vez de recriar seu HTML e estilo. Classes adicionais podem ajustar disposição ou dimensões específicas da tela.
4. Coloque nesta biblioteca um padrão quando ele for compartilhado por mais de uma tela; mantenha no módulo da tela regras exclusivas de layout e comportamento.
5. Use `:focus-visible` e mantenha os controles operáveis por teclado. O estilo de movimento reduzido já é global.

## Telas migradas

A homepage, o painel administrativo e o painel do usuário reutilizam `CabecalhoMusik`. Login, cadastro, perfil e o menu móvel usam a mesma `MarcaMusik`. O login usa `PopupNotificacao` para apresentar o erro de autenticação; o mesmo componente aceita variantes de sucesso, aviso e informação para as demais telas. Botões e campos compartilhados também já são usados nessas áreas. Os layouts próprios permanecem nos arquivos CSS de cada área; a biblioteca centraliza os elementos comuns sem juntar todos os estilos de página num arquivo único.

Observação de versão do mockup: o arquivo atual se chama TriboSonora_V8_29.html, mas o título interno informa V8.24. Confirme a versão canônica antes de novas revisões pixel a pixel.
