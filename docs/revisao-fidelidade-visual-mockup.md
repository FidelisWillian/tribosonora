# Revisão de fidelidade visual Musik

Data: 16/11/2026
Referência: `docs/Mockup/Musik_V8_24.html`

## Arquivos HTML encontrados

- `docs/Mockup/Musik_V8_24.html`: mockup de referência, com a homepage e telas demonstrativas internas.
- `apps/web/index.html`: shell que inicializa a aplicação React; não contém as telas.
- `apps/web/dist/index.html`: artefato gerado pelo build; não foi editado diretamente.

## Telas React revisadas

- Homepage: cabeçalho e marca, três destaques, vitrine central, filtros, grupos de categorias, seção “O universo da música” e rodapé.
- Login e cadastro: overlay/modal, dimensões, marca, campos, tipografia e comportamento responsivo.
- Painel do usuário: cabeçalho, menu lateral/mobile, resumo, métricas e guias.
- Perfil do usuário: largura, centralização, margens, campos e escalas tipográficas desktop/mobile.
- Painel administrativo: cabeçalho, menu, cartões, ícones e breakpoints; revisado anteriormente.

## Ajustes feitos nesta revisão

- Refinado o cabeçalho mobile da homepage: onda, wordmark e tagline foram redimensionados/alinhados conforme a captura; a marca não colide com a ação de login em telas estreitas.
- Removida a aparência nativa dos filtros da homepage e criado seletor customizado com menu visual, estado selecionado, navegação por teclado e fechamento por clique externo/Escape.
- Ligados estado e cidade: trocar o estado atualiza as cidades disponíveis, como no JavaScript do mockup.
- Ajustadas tipografia, cores, larguras, alturas e espaçamento do painel “Rolê da Cidade” para coincidir com a captura mobile de 490 px.
- Corrigida a altura da vitrine central no desktop e a composição da foto/conteúdo no mobile, evitando o corte do texto.
- Ajustados tamanhos, cores, espaçamentos e breakpoints da homepage; alinhados títulos de categorias, textos expansíveis, cartões inferiores e rodapé.
- Aproximados os modais de login e cadastro do layout central e das dimensões do mockup, sem remover campos necessários para a autenticação real.
- Alinhada a tipografia desktop do painel do usuário e corrigida a faixa mobile do cabeçalho para exibir menu e botão Voltar.
- Centralizado o formulário de perfil no mesmo limite e espaçamento usados pelo conteúdo do mockup.

## Complemento da homepage — 16/11/2026

- Revisão visual manual em 360×740, 390×844, 490×550 e 1280×900. Em 490×550, o cabeçalho e os campos foram ajustados às coordenadas e à escala da imagem enviada; em 360/390 px, a marca e o botão Entrar permanecem sem sobreposição.
- O mockup V8.24 tem regras mobile posteriores que mantêm “Entrar” visível. A captura enviada não mostra esse botão; o React preserva o comportamento do HTML.
- `npm run build --workspace @musik/web` executado com sucesso; `apps/web/dist` foi atualizado pelo Vite.
- Os filtros e o seletor de estado/cidade foram verificados manualmente no navegador. O CTA “Ver eventos” ainda não abre uma tela equivalente: a aplicação React/API não tem a rota/listagem de eventos do mockup.

## Limite de cobertura

O HTML V8.24 também contém páginas demonstrativas para anúncios, eventos, categorias, serviços, concursos e várias áreas administrativas. A aplicação React atual não possui rotas/componentes para todas essas páginas: `application.tsx` oferece homepage, autenticação, painel do usuário, perfil e painel administrativo. Portanto, não há uma tela React correspondente para comparar visualmente nas áreas ainda não implementadas. Essas páginas exigirão seus próprios componentes antes de ser possível reproduzir o mockup nelas.

As alterações se limitaram às telas/componentes React existentes. O HTML contém interações e páginas demonstrativas que ainda não têm correspondência na aplicação; essas partes permanecem pendentes de componentes e APIs próprios. Não foram executados testes automatizados.

Mockup atual localizado: docs/Mockup/TriboSonora_V8_29.html. O título interno permanece V8.24; confirme a versão canônica para futuras comparações.
