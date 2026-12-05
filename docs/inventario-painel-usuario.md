# Inventário — Painel do usuário logado

Referência: `docs/Mockup/TriboSonora_V8_29.html`, seção `#dashboard-view`, e captura do painel enviada em 09/11/2026.

## Escopo desta tela

Este inventário cobre a página inicial **Painel** dentro da área autenticada. As opções do menu lateral para anúncios, eventos, convites, mensagens, favoritos, fãs, perfil, repertório e configurações são entradas para outras seções do painel e não fazem parte do conteúdo central desta tela.

## Estrutura e conteúdo

1. **Cabeçalho global**
   - Marca Musik com ícone de onda e subtítulo “A comunidade onde sua música tem voz”.
   - Botão contornado “Voltar”, que fecha o painel e retorna à página inicial.

2. **Menu do painel**
   - Menu lateral vertical em telas largas; a entrada “Painel” aparece selecionada.
   - Entradas, na ordem: Painel, Anúncios, Rolê da cidade, Mais Aplaudidos, Convidar, Mensagens, Favoritos, Meus fãs, Sou fã, Meu perfil, Repertório, Configurações e Sair.
   - “Sair” encerra o acesso e retorna à página inicial.

3. **Boas-vindas e ação principal**
   - Saudação dinâmica “Olá, {primeiro nome}!”.
   - Texto: “Aqui está um resumo da sua conta no Musik.”
   - Botão gradiente “Criar novo anúncio”.

4. **Resumo da conta**
   - Nome completo.
   - Nome de usuário com `@`.
   - Código de cadastro em um selo lilás.
   - Botão contornado “Editar perfil”.
   - No projeto, os três valores pessoais vêm do usuário retornado pela API de login; os valores de exemplo do mockup não substituem os dados da conta.

5. **Métricas**
   - Grade de oito cartões, em duas linhas por quatro colunas no desktop:
     - Claves disponíveis — 1.250
     - Anúncios ativos — 3
     - Rolê da cidade — 3
     - Mais Aplaudidos — 1
     - Mensagens não lidas — 2
     - Meus fãs — 128
     - Aplausos recebidos — 347
     - Repertório — 2
   - Estes números são os valores de referência estáticos da captura/mockup. Ainda não são consultas de métricas da conta no banco.

6. **Guias recolhíveis**
   - Quatro acordeões, fechados por padrão, com título em negrito, resumo, chevron à direita e conteúdo expansível:
     - “Bora entender as Claves?” — como ganhar e usar Claves.
     - “Bora entender os anúncios?” — abrangência Brasil e cidade.
     - “Bora entender o Rolê da Cidade?” — divulgação de eventos locais.
     - “Bora entender os Mais Aplaudidos da Semana?” — participação, período de votação e divulgação da música.

## Comportamento e responsividade

- A seção “Painel” é selecionada ao entrar nesta tela.
- “Voltar” e “Sair” retornam à homepage e encerram o estado local de usuário logado.
- Cada acordeão abre e fecha independentemente.
- No desktop, o menu ocupa uma coluna lateral de 220 px e fica separado por uma borda vertical; o conteúdo central usa o limite e o espaçamento do `.dash-main` do mockup.
- Até 1050 px, as métricas passam de quatro para duas colunas.
- Até 800 px, o menu vira uma faixa horizontal rolável; o conteúdo recebe margens menores, o cabeçalho de boas-vindas empilha título e ação, e o resumo do perfil passa a duas colunas. Até 600 px, a faixa lateral desaparece e o menu abre em uma gaveta pelo botão hambúrguer do cabeçalho.
- Até 420 px, o resumo do perfil e as métricas passam a uma coluna. A tipografia segue a escala do mockup: títulos, menu e texto auxiliar em 18 px ou acima, com ajustes específicos nos breakpoints mobile.
- Os cartões usam fundo branco, bordas finas cinza-lilás, ícones lilás em fundos claros, títulos azul-marinho, texto auxiliar azul acinzentado e botão gradiente azul-violeta.

## Estado da implementação

O painel inicial está reproduzido em `apps/web/src/features/painel-usuario/userDashboard.tsx` e `userDashboard.css`. O cabeçalho, resumo, métricas e acordeões estão presentes. Os dados pessoais são ligados à resposta da API; as métricas permanecem estáticas conforme o protótipo. As demais páginas do menu e as ações de criar anúncio/editar perfil ficam para seus respectivos módulos.



