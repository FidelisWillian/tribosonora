# Inventário de tela — Cadastro de usuário

## Referências e prioridade

- Mockup de origem: docs/Mockup/TriboSonora_V8_29.html.
- Regras do produto: docs/Musikcom_Documentacao_Tecnica_V1_00_v2_3.docx, módulo de cadastro de usuário.
- A estrutura e as regras responsivas descritas aqui seguem o HTML e o CSS do V8.24. A captura móvel enviada mostra outra distribuição; conforme decisão do produto, prevalece o CSS do mockup.

## Objetivo e entrada

A tela permite criar uma conta Musik. No V8.24, o cadastro aparece como um modo do modal de autenticação, aberto pela ação “Criar conta”. O cartão traz a marca Musik, botão de fechar, título, texto introdutório, formulário, opção para voltar a “Entrar” e aviso de que o cadastro é demonstrativo.

## Elementos e ordem

1. Marca “Musik” e botão “×” para fechar o modal.
2. Título “Criar sua conta” e texto “Cadastre seus dados e informe sua cidade para fazer parte do Musik.”
3. Nome completo — obrigatório; placeholder “Seu nome completo”.
4. Nome de usuário — obrigatório; placeholder “Como aparecerá no portal”. A regra técnica exige unicidade sem diferenciar maiúsculas e minúsculas.
5. E-mail — obrigatório, tipo e-mail; placeholder “voce@exemplo.com”.
6. Telefone — opcional, tipo telefone; placeholder “(00) 00000-0000”.
7. Seleção obrigatória de avatar musical:
   - Toca-discos, Fones, Player portátil, Mesa de som e Notas musicais;
   - Guitarra, Microfone, Onda sonora, Vinil com fones e Bateria.
   - Onda sonora inicia selecionado. A seleção recebe borda e fundo violeta, além de um selo de confirmação.
8. Seletor recolhido “Escolha sua cidade”. Ao abrir, exibe Estado, Cidade, ação de incluir cidade não listada e texto de ajuda. Cidade fica desabilitada até a escolha de um estado.
9. Senha e Confirmar senha — obrigatórios e mascarados.
10. Código de convite — opcional, até seis caracteres, visualizado em maiúsculas; placeholder “Ex.: KWF234”.
11. Botão primário “Criar conta”.
12. Ação “Já tem conta? Entrar”.
13. Nota “Cadastro demonstrativo — sem gravação em servidor.”

## Comportamentos observados no V8.24

- O modal de autenticação começa no modo de entrada; a ação Criar conta troca para o formulário de cadastro.
- Fechar remove o modal. Entrar retorna ao modo de entrada.
- A grade permite escolher um avatar por vez; Onda sonora é a opção inicial.
- A lista de estados contém as 27 UFs e suas capitais.
- Escolher um estado habilita a lista de cidades e limpa a cidade selecionada anteriormente.
- O painel de cidade permite digitar e incluir uma cidade localmente no estado escolhido. Esse comportamento pertence ao mockup demonstrativo.
- Ao enviar, o mockup compara senha e confirmação e exige estado e cidade. Se a localização estiver ausente, abre o seletor e apresenta orientação. No sucesso, preenche um perfil demonstrativo, fecha o modal e apresenta uma confirmação; não grava no servidor.
- A interface inclui verificação demonstrativa de código de convite. A validação real e o momento de associar eventual benefício dependem do fluxo da API.
- Esta entrega React reproduz a tela e seus estados locais de apresentação. Não cria conta, sessão, envio de e-mail nem grava dados.

## Responsividade fiel ao CSS do V8.24

| Largura | Modal | Campos e avatares |
|---|---|---|
| Até 600 px — celular | Cartão com largura máxima de 440 px, altura máxima de 90 vh, rolagem interna e padding de 24 px vertical por 19 px horizontal. | Campos em uma coluna. Avatar e localização ocupam a largura do formulário. Grade de avatares em duas colunas; cartões com altura mínima de 164 px e imagens de 112 × 112 px. |
| A partir de 601 px — tablet e computador | Cartão com largura máxima de 520 px. O painel acompanha o documento e o cartão cresce sem rolagem interna. | Campos em duas colunas. Avatar e localização ocupam toda a largura. Grade de avatares em cinco colunas; cartões com altura mínima de 102 px e imagens de 66 × 66 px. |

O CSS do formulário tem uma única quebra em 600 px. Tablets acima dela usam as mesmas duas colunas e cinco avatares por linha do computador. Em celulares, as cinco linhas de avatares podem deixar o cartão maior que a tela; a rolagem vertical ocorre dentro do modal. A captura móvel enviada mostra duas linhas com cinco avatares, enquanto o CSS fonte exige duas colunas abaixo de 601 px. Seguiremos o CSS, conforme sua orientação.

## Regras da documentação técnica para a versão integrada

- Nome de usuário único sem distinção entre maiúsculas e minúsculas, verificado no serviço e protegido no banco.
- Avatar musical obrigatório.
- E-mail com confirmação por serviço de envio.
- Senha armazenada somente em formato seguro; a confirmação não é persistida.
- Código individual gerado com três letras e três números, único, permanente e não editável.
- Estados e capitais preparados por carga inicial. Cidades devem ser selecionadas ou validadas pela integração de municípios. Texto digitado livremente não deve ser considerado município validado.
- Código de convite pode associar quem convidou e quem foi convidado. O momento de validação e concessão do benefício precisa ser definido no fluxo.
- O aceite dos termos consta como requisito documental, mas não aparece no formulário V8.24. A decisão deve ser registrada antes de incluir um controle visual novo.

## Critérios de fidelidade e aceite visual

- Preservar textos, ordem, estado inicial, imagens originais dos dez avatares e destaque de seleção.
- Preservar o ponto de quebra em 600 px: campos em duas colunas a partir de 601 px e em uma coluna até 600 px.
- Preservar a grade de cinco avatares por linha a partir de 601 px e de duas colunas até 600 px.
- O cartão, os inputs e os seletores não podem ultrapassar a largura da viewport.
- O cartão móvel deve permitir rolagem vertical para alcançar todos os campos.
- Comportamentos de servidor, confirmação de e-mail, persistência e validações finais devem ser implementados segundo o módulo técnico ao integrar a API.

## Arquivos desta etapa

- apps/web/src/features/cadastro-usuario/userRegistration.tsx
- apps/web/src/features/cadastro-usuario/userRegistration.css
- apps/web/public/imagens/avatares/ — imagens WebP extraídas do mockup.
- Este inventário.
