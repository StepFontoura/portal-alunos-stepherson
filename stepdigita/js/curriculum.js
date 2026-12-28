/**
 * StepDigita — Currículo Oficial Certificado (30 Lições · 15 Linhas por Lição)
 * Padrão Brasileiro ABNT2 (Método dos 10 Dedos) — Portal dos Alunos · Prof. Stepherson Fontoura
 */

export const TOTAL_LESSONS = 30;
export const LINES_PER_LESSON = 15;

export const MODULES = [
  { id: "all", label: "Todas (30 Lições)", range: [1, 30] },
  { id: "Iniciante", label: "Iniciante (1–8)", range: [1, 8] },
  { id: "Intermediário", label: "Intermediário (9–16)", range: [9, 16] },
  { id: "Avançado", label: "Avançado (17–23)", range: [17, 23] },
  { id: "Profissional", label: "Profissional (24–30)", range: [24, 30] }
];

/**
 * Gera exatamente 15 linhas pedagógicas estruturadas para cada lição:
 * - Linhas 01 a 05: Exercício 1 (Fixação mecânica / dedilhado guiado)
 * - Linhas 06 a 10: Exercício 2 (Alternância de mãos e sílabas/palavras)
 * - Linhas 11 a 15: Exercício 3 (Aplicação fluente em palavras ou frases reais)
 */
function build15Lines(part1, part2, part3) {
  const all = [...part1, ...part2, ...part3];
  if (all.length !== 15) {
    throw new Error(`Cada lição deve conter exatamente 15 linhas (encontradas: ${all.length}).`);
  }
  return all;
}

const RAW_LESSONS = [
  // =========================================================================
  // MÓDULO 1 — INICIANTE (LIÇÕES 1 A 8)
  // =========================================================================
  {
    number: 1,
    level: "Iniciante",
    title: "Fileira Guia: Posição Base das Mãos (A S D F · J K L Ç)",
    subtitle: "Apoio tátil nos indicadores F e J e primeiro contato com os 8 dedos base",
    keys: ["a", "s", "d", "f", "j", "k", "l", "ç"],
    targetWpm: 12,
    targetAccuracy: 88,
    isHandGuideFeatured: true,
    techniqueTip:
      "Posicione os indicadores sobre F e J (sinta o relevo tátil). Mantenha os polegares sobre a Barra de Espaço, punhos nivelados e olhar fixo na tela.",
    lines: build15Lines(
      [
        "fff jjj fff jjj fff jjj fjf jfj fjf jfj fff jjj fjf jfj",
        "ddd kkk ddd kkk ddd kkk dkd kdk dkd kdk ddd kkk dkd kdk",
        "sss lll sss lll sss lll sls lsl sls lsl sss lll sls lsl",
        "aaa ççç aaa ççç aaa ççç aça çaç aça çaç aaa ççç aça çaç",
        "asdf jklç asdf jklç asdf jklç fdsa çlkj fdsa çlkj asdf jklç"
      ],
      [
        "fj dk sl aç fj dk sl aç jf kd ls ça jf kd ls ça fj dk sl aç",
        "ff jj dd kk ss ll aa çç fjd ksl aça fjd ksl aça df jk sa lç",
        "as df jk lç sa fd kj çl asdf çlkj fdsa jklç ad sf jl kç",
        "fa da sa la ja ka ça fa da sa la ja ka ça af ad as al aj ak",
        "fala sala fada dada fala sala fada dada faça alça assa salada"
      ],
      [
        "fala sala dada fada faça alça assa falsa salsa salada salas",
        "a fada fala da sala a sala dada a fada fala falsa da sala",
        "dada a fala falsa a sala assa a salsa a fada faça a laçada",
        "salas falas fadas dadas laçadas assadas falsas salsas saladas",
        "asdf jklç fala sala fada dada faça alça fdsa çlkj salsa salada"
      ]
    ),
    testPool: ["asdf", "jklç", "fdsa", "çlkj", "fala", "sala", "fada", "dada", "faça", "alça", "assa", "falsa", "salsa", "salada", "salas", "falas", "fadas"]
  },
  {
    number: 2,
    level: "Iniciante",
    title: "Consolidação e Ritmo na Fileira Guia",
    subtitle: "Cadência uniforme entre mão esquerda e mão direita sem olhar o teclado",
    keys: ["a", "s", "d", "f", "j", "k", "l", "ç"],
    targetWpm: 14,
    targetAccuracy: 89,
    techniqueTip:
      "Evite pressa nos primeiros toques. Bata todas as teclas com a mesma intensidade e intervalo regular de tempo.",
    lines: build15Lines(
      [
        "af sd df fj jk kl lç çl lk kj jf fd ds sa af sd df fj jk lç",
        "fafa jaja dada kaka sasa lala açaç faja daka sala açaç fada",
        "fjf dkd sls aça jfj kdk lsl çaç fjdf jklç asdf çlkj fjd ksl",
        "ad sf df jk kl lç da fs fd kj lk çl asdf jklç fdsa çlkj",
        "aj sk dl fç ja ks ld çf aj sk dl fç fl dk sj ça fl dk sj ça"
      ],
      [
        "fala fala sala sala fada fada dada dada faça faça alça alça",
        "salsa falsa salada assa ala asa laça alçada falada assada",
        "dada a sala fala a fada falsa a salsa assada da sala dada",
        "salada da sala da fada a alça da sala dada faça a salsa falsa",
        "fadas falas das salas dadas salsas assadas alças laçadas"
      ],
      [
        "a sala dada a fada fala a salsa assada da sala falsa da fada",
        "faça a alça da sala dada a salada falsa da salsa assada",
        "salas dadas fadas falsas falas assadas alças laçadas salsas",
        "asdf jklç asdf jklç fada falada alçada salada assada laçada",
        "fdsa çlkj asdf jklç fala sala fada dada faça alça salsa salada"
      ]
    ),
    testPool: ["fala", "sala", "fada", "dada", "faça", "alça", "salsa", "falsa", "salada", "assada", "laçada", "alçada", "falada", "salas", "fadas", "asdf", "jklç"]
  },
  {
    number: 3,
    level: "Iniciante",
    title: "Alcance Central: Teclas G e H",
    subtitle: "Deslocamento lateral dos indicadores com retorno imediato a F e J",
    keys: ["g", "h", "f", "j", "a", "s", "d", "k", "l", "ç"],
    targetWpm: 15,
    targetAccuracy: 90,
    techniqueTip:
      "Somente o indicador esquerdo vai até G (voltando para F) e o indicador direito vai até H (voltando para J). Os outros 6 dedos não saem da base.",
    lines: build15Lines(
      [
        "fgf jhj fgf jhj fgf jhj fgg jhh fgg jhh gfg hjh gfg hjh",
        "fg jh gf hj fg jh gf hj fgh jhg fgh jhg gfh hgf gfh hgf",
        "ag sh dg fg jh kh lh çh ga hs gd gf hj hk hl hç fgf jhj",
        "fag jah dag kah sag lah gag hah fag jah dag kah sag lah",
        "asdfg çlkjh asdfg çlkjh gfdas hjklç gfdas hjklç fgf jhj"
      ],
      [
        "gala gafa gaga haja fala gala galha falha salada saga haga",
        "gas has gaf haj gal hal gad kad gasa hasa gala haja falha",
        "a gala haja fala a galha da sala falha da sala da fada",
        "gafa falsa galha dada falha da fala haja salsa da sala",
        "gala haja fada a falha da alça da sala assada salada"
      ],
      [
        "a gala da sala da fada haja fala da galha da sala dada",
        "a galha da sala dada falha da alça faça a gala da gafa",
        "haja fala da sala da fada a gafa falsa da galha da sala",
        "fgf jhj gala falha galha haja gafa sala fada salada alça",
        "asdfg çlkjh gfdas hjklç fgf jhj gala falha galha haja fada"
      ]
    ),
    testPool: ["fgf", "jhj", "gala", "falha", "galha", "haja", "gafa", "fala", "sala", "fada", "alça", "faça", "salas", "falhas", "salada", "galhas"]
  },
  {
    number: 4,
    level: "Iniciante",
    title: "Fileira Superior (Indicadores): R, U, T e Y",
    subtitle: "Extensão superior dos indicadores esquerdo (R, T) e direito (U, Y)",
    keys: ["r", "u", "t", "y", "f", "j", "g", "h"],
    targetWpm: 17,
    targetAccuracy: 90,
    techniqueTip:
      "O indicador esquerdo controla F, G, R e T. O indicador direito controla J, H, U e Y. Retorne sempre para F e J após o toque.",
    lines: build15Lines(
      [
        "frf juj frf juj ftf jyj ftf jyj frtf juyj frtf juyj",
        "rf uj tf yj rf uj tf yj rfr uju tft yjy frf juj ftf jyj",
        "fgrt jhuy fgrt jhuy trgf yuhj trgf yuhj rt yu tr uy",
        "far jur fat jut fur tur rat rut tar yar rufa tufa juta",
        "rata lata data gata mata fura jura dura tura altura rua"
      ],
      [
        "trata frata grata chata jura dura fura tura ruta luta",
        "artur laura aura rafa tara sara clara jarda farda tarda",
        "tatu ralu falu gala gruta fruta trufa surfa turma turno",
        "rua lua sua tua fua rua alta lua clara fruta madura",
        "furar jurar durar tratar gratar faltar saltar guardar"
      ],
      [
        "a fruta madura dura na sala a rua alta guarda a gruta",
        "artur trata a tarefa com calma laura estuda a futura aula",
        "falta uma data clara para a turma usar a sala de estudo",
        "a altura da gruta assusta a gata que salta na rua calma",
        "frf juj ftf jyj rata fruta gruta rua lua turma data luta"
      ]
    ),
    testPool: ["frf", "juj", "ftf", "jyj", "fruta", "gruta", "turma", "data", "rua", "lua", "trata", "fura", "jura", "dura", "altura", "falta", "guarda"]
  },
  {
    number: 5,
    level: "Iniciante",
    title: "Fileira Superior (Médios e Anelares): E, I, W e O",
    subtitle: "Entrada das vogais E, I, O e coordenação dos dedos médios e anelares",
    keys: ["e", "i", "w", "o", "d", "k", "s", "l"],
    targetWpm: 18,
    targetAccuracy: 90,
    techniqueTip:
      "Dedo médio esquerdo sobe de D para E; médio direito de K para I; anelar esquerdo de S para W; anelar direito de L para O.",
    lines: build15Lines(
      [
        "ded kik ded kik sws lol sws lol ded kik sws lol ed ik wo",
        "de ki sw lo ed ik ws ol dfe kji sfw ljo ded kik sws lol",
        "ei oi eu ou ia io ue uo ei oi eu ou ia io ue uo de ki lo",
        "dedo seda rede sede lede lido sido fido rido tido todo",
        "sol gol rol dor cor flor calor valor rigor teor foco"
      ],
      [
        "fogo logo jogo sogo rodo modo todo lodo solo bolo rolo",
        "ideia areia teia meia leia feira beira cadeira madeira",
        "escola estudo estilo escrito direto direito efeito jeito",
        "web wifi show kiwi watt slow flow web show wifi kiwi",
        "olho folha tolha escolhe recolhe acolhe detalhe telha"
      ],
      [
        "o dedo medio digita as letras e e i com foco e rigor",
        "a escola oferece estudo serio e direto para todo aluno",
        "o sol de hoje ilumina a rua e deixa o dia claro e alegre",
        "leia a folha toda antes de iniciar o exercicio de hoje",
        "ded kik sws lol foco estudo escola dedo rede ideia valor"
      ]
    ),
    testPool: ["ded", "kik", "sws", "lol", "dedo", "rede", "escola", "estudo", "foco", "sol", "flor", "ideia", "folha", "estilo", "direto", "valor", "wifi"]
  },
  {
    number: 6,
    level: "Iniciante",
    title: "Fileira Superior Completa: Q e P",
    subtitle: "Treinamento dos mindinhos na fileira superior e vocabulário rico",
    keys: ["q", "p", "a", "ç", "w", "e", "r", "t", "y", "u", "i", "o"],
    targetWpm: 19,
    targetAccuracy: 91,
    techniqueTip:
      "Mindinho esquerdo sobe de A para Q; mindinho direito sobe de Ç para P. Mantenha os cotovelos próximos ao corpo sem abrir os braços.",
    lines: build15Lines(
      [
        "aqa çpç aqa çpç aqa çpç qaq pçp qaq pçp qa pç aq çp",
        "qwer uiop qwer uiop rewq poiu rewq poiu qwert yuiop",
        "qua que qui quo pa pe pi po pu par per pir por pur",
        "papel parede passo pasta prato porta parte porto peso",
        "quadro quarto queijo queda quase quente quieto querer"
      ],
      [
        "poder pedir pegar pagar passar pousar pulsar preparar",
        "equipe pequeno pesquisa proposta projeto proprio puro",
        "roupa sopa tropa copa popa mapa capa tapa lapa rampa",
        "qualidade quantidade igualdade equilibrio sequencia",
        "professor proposta postura pratica progresso paralelo"
      ],
      [
        "o professor preparou um projeto de qualidade para o curso",
        "quero praticar todos os dias para adquirir postura e ritmo",
        "o papel sobre a mesa guarda a pesquisa da equipe de aula",
        "cada pequeno passo repetido gera progresso real e seguro",
        "aqa çpç qwer uiop papel quadro projeto equipe postura"
      ]
    ),
    testPool: ["aqa", "çpç", "qwer", "uiop", "papel", "quadro", "quarto", "queijo", "querer", "poder", "pedir", "projeto", "equipe", "postura", "pratica", "progresso"]
  },
  {
    number: 7,
    level: "Iniciante",
    title: "Revisão Integrada: Fileira Guia + Fileira Superior",
    subtitle: "Fluência contínua usando todas as 20 teclas das duas fileiras superiores",
    keys: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "a", "s", "d", "f", "g", "h", "j", "k", "l", "ç"],
    targetWpm: 20,
    targetAccuracy: 91,
    techniqueTip:
      "Leia a palavra inteira antes de digitá-la para que seus dedos fluam em sequência contínua sem pausas entre sílabas.",
    lines: build15Lines(
      [
        "qwer asdf uiop jklç qwer asdf uiop jklç rtyu fghj",
        "falar estudar digitar ler ouvir olhar preparar testar",
        "teatro retrato prato quarto sorte forte porte corte",
        "alegria euforia historia teoria gloria vitoria guia",
        "seguro futuro escuro maduro puro duro juro muro ouro"
      ],
      [
        "a postura correta evita fadiga e melhora a agilidade",
        "olhar para a tela ajuda o cerebro a gravar cada tecla",
        "a pratica diaria traz resultado real para todo estudante",
        "o curso guia o aluno passo a passo com rigor e clareza",
        "toda tarefa feita com foco gera habilidade duradoura"
      ],
      [
        "preparar o dedo para o toque certo vale mais que pressa",
        "o estudante dedicado repete o exercicio ate ficar fluente",
        "a equipe de professores valoriza a precisao e o estilo",
        "qualquer pessoa pode atingir alta fluidez no teclado",
        "fileira guia e superior dominadas com ritmo e seguranca"
      ]
    ),
    testPool: ["postura", "correta", "estudar", "digitar", "pratica", "diaria", "resultado", "estudante", "tarefa", "teatro", "retrato", "alegria", "historia", "fluidez"]
  },
  {
    number: 8,
    level: "Iniciante",
    title: "Avaliação do Módulo Iniciante",
    subtitle: "Consolidação de velocidade e precisão antes de iniciar a fileira inferior",
    keys: ["Fileira Guia", "Fileira Superior", "Ritmo"],
    targetWpm: 22,
    targetAccuracy: 91,
    techniqueTip:
      "Mantenha respiração calma e cadência estável. Esta avaliação encerra o Módulo Iniciante e abre a Fileira Inferior.",
    lines: build15Lines(
      [
        "ritmo firme foco total postura reta dedos leves na base",
        "a qualidade da escrita cresce quando o erro desaparece",
        "falar e digitar ao toque dependem de treino frequente",
        "o indicador volta para f e j apos cada salto superior",
        "a tela mostra o texto enquanto as maos trabalham livres"
      ],
      [
        "pedro e laura estudam juntos todas as tardes na escola",
        "o projeto de leitura despertou interesse na sala inteira",
        "quase todos os alunos superaram a meta de hoje cedo",
        "a regra do curso pede precisao alta antes da rapidez",
        "guardar a posicao base garante seguranca o tempo todo"
      ],
      [
        "quando a mao relaxa o toque fica mais rapido e suave",
        "estudar pouco por dia traz progresso muito mais forte",
        "o portal dos alunos organiza todas as tarefas do curso",
        "pratique este exercicio de quinze linhas sem olhar abaixo",
        "parabens por chegar ao fim do modulo iniciante do curso"
      ]
    ),
    testPool: ["ritmo", "postura", "qualidade", "escrita", "treino", "indicador", "escola", "projeto", "leitura", "precisao", "seguranca", "progresso", "portal", "curso"]
  },

  // =========================================================================
  // MÓDULO 2 — INTERMEDIÁRIO (LIÇÕES 9 A 16)
  // =========================================================================
  {
    number: 9,
    level: "Intermediário",
    title: "Fileira Inferior (Indicadores): V, B, N e M",
    subtitle: "Descida controlada dos indicadores esquerdo (V, B) e direito (N, M)",
    keys: ["v", "b", "n", "m", "f", "j"],
    targetWpm: 23,
    targetAccuracy: 91,
    techniqueTip:
      "Desça o indicador esquerdo de F para V e B; desça o indicador direito de J para N e M. Não gire o punho ao descer.",
    lines: build15Lines(
      [
        "fvf fbf jnj jmj fvf fbf jnj jmj fvfb jnjm fvfb jnjm",
        "vf bf nj mj vf bf nj mj vfv bfb njn mjm fvf fbf jnj jmj",
        "va ve vi vo vu ba be bi bo bu na ne ni no nu ma me mi mo",
        "vida vila vela vale bola bala bela bota nota nata nova",
        "mesa meta moto mato mundo mente monte fonte ponte vento"
      ],
      [
        "banco barco braço breve brilho nuvem nivel nome numero",
        "venda vento verde verao viagem valor vigor livro livre",
        "menino menina manha movimento memoria momento modelo",
        "brasil bairro bonito bem bom bastante trabalho tambem",
        "navio nevoa norte noite novo normal natural nacional"
      ],
      [
        "o vento forte movimenta as nuvens sobre o bairro novo",
        "bruno e marina leem um bom livro de memoria na varanda",
        "o trabalho bem feito traz bons frutos em breve momento",
        "manter a mao firme evita erros ao buscar v b n e m",
        "fvf fbf jnj jmj brasil banco livro nuvem vento memoria"
      ]
    ),
    testPool: ["fvf", "fbf", "jnj", "jmj", "brasil", "banco", "livro", "nuvem", "vento", "memoria", "trabalho", "mundo", "viagem", "modelo", "momento", "barco"]
  },
  {
    number: 10,
    level: "Intermediário",
    title: "Fileira Inferior (Médios e Anelares): C, X, Vírgula e Ponto",
    subtitle: "Expansão dos dedos médios e anelares na fileira inferior com pontuação básica",
    keys: ["c", "x", ",", ".", "d", "s", "k", "l"],
    targetWpm: 24,
    targetAccuracy: 92,
    techniqueTip:
      "Médio esquerdo: D→C; anelar esquerdo: S→X; médio direito: K→vírgula (,); anelar direito: L→ponto (.). Sempre dê espaço após vírgula e ponto.",
    lines: build15Lines(
      [
        "dcd sxs k,k l.l dcd sxs k,k l.l dc sx k, l. cd xs ,k .l",
        "ca ce ci co cu xa xe xi xo xu c, x. c, x. dcd sxs k,k l.l",
        "casa, caso, coisa, curso, conta, carta, campo, centro.",
        "caixa, texto, sexto, exame, exemplo, sucesso, proximo.",
        "cidade, escola, ciencia, tecnica, pratica, disciplina."
      ],
      [
        "calma, foco, ritmo e postura formam a base do curso.",
        "carlos comprou caderno, caneta, livro e calculadora.",
        "o texto claro, direto e limpo facilita a leitura.",
        "cada exercicio, quando bem feito, acelera o aprendizado.",
        "xale, xadrez, xarope, eixo, luxo, fluxo, fixo, anexo."
      ],
      [
        "no curso de digitacao, cada detalhe conta para o exame.",
        "pratique com calma, observe o ritmo, evite erros bobos.",
        "a caixa de texto mostra seu progresso, velocidade e foco.",
        "em cima, no centro, em baixo, todos os dedos colaboram.",
        "dcd sxs k,k l.l casa, curso, texto, exame, exemplo, foco."
      ]
    ),
    testPool: ["casa,", "curso,", "texto,", "exame,", "exemplo.", "cidade,", "escola.", "calma,", "foco,", "ritmo.", "caixa,", "sucesso.", "caderno,", "caneta."]
  },
  {
    number: 11,
    level: "Intermediário",
    title: "Fileira Inferior Completa: Z e Ponto e Vírgula (;)",
    subtitle: "Conclusão de todas as 26 letras do alfabeto brasileiro ao toque",
    keys: ["z", ";", "a", "ç", "x", "c", "v", "b", "n", "m", ",", "."],
    targetWpm: 25,
    targetAccuracy: 92,
    techniqueTip:
      "Mindinho esquerdo desce de A para Z; mindinho direito desce de Ç para ponto e vírgula (;). Você agora domina o alfabeto completo!",
    lines: build15Lines(
      [
        "aza ç;ç aza ç;ç aza ç;ç zaz ;ç; zaz ;ç; zxcvb nm,.;",
        "za ze zi zo zu az ez iz oz uz; paz; luz; voz; vez; dez;",
        "azul, zebra, zero, zona, zelo, prazo, razao, lazer, fazer.",
        "feliz; capaz; eficaz; veloz; rapaz; raiz; juiz; nariz.",
        "zxcvb nm,.; bvcxz ;.,mn zxcvb nm,.; aza sxs dcd fvf"
      ],
      [
        "fazer o dever com zelo; cumprir o prazo; manter a paz.",
        "o ceu azul traz luz; a brisa leve traz calma e lazer.",
        "dez alunos fizeram o exame; todos obtiveram nota boa.",
        "quem estuda com metodo fica veloz, preciso e eficaz.",
        "organizar a mesa; ajustar a cadeira; iniciar a pratica."
      ],
      [
        "agora voce utiliza todas as letras do alfabeto completo.",
        "a zebra corre veloz na zona verde; a cena parece filme.",
        "com zelo e disciplina, o zero vira cem em pouco tempo.",
        "o aprendizado eficaz exige pausa, revisao e persistencia.",
        "aza ç;ç zxcvb nm,.; paz; luz; azul; prazo; eficaz; veloz."
      ]
    ),
    testPool: ["aza", "ç;ç", "azul,", "zero,", "prazo,", "fazer;", "feliz;", "capaz;", "eficaz;", "veloz;", "paz;", "luz;", "zebra,", "zelo,", "alfabeto."]
  },
  {
    number: 12,
    level: "Intermediário",
    title: "Fluência nas Três Fileiras de Letras",
    subtitle: "Integração de todo o alfabeto com vocabulário amplo do cotidiano brasileiro",
    keys: ["Alfabeto Completo", ",", ".", ";"],
    targetWpm: 26,
    targetAccuracy: 92,
    techniqueTip:
      "Não olhe para baixo mesmo quando errar uma letra. Use o Backspace com o mindinho direito e continue o fluxo.",
    lines: build15Lines(
      [
        "o caminho do aprendizado exige constancia, foco e calma.",
        "cada semana de treino aumenta sua confianca no teclado.",
        "digitar sem olhar permite pensar livremente no conteudo.",
        "o teclado brasileiro foi feito para a escrita em portugues.",
        "escola, trabalho, faculdade e projetos ganham agilidade."
      ],
      [
        "o jovem programador escreve linhas limpas com rapidez.",
        "na sala de informatica, o silencio ajuda a concentracao.",
        "bons habitos de postura protegem a coluna e os punhos.",
        "revisar exercicios anteriores reforca a memoria muscular.",
        "quem domina a tecnica escreve mais com muito menos cansaco."
      ],
      [
        "a velocidade verdadeira nasce da ausencia de hesitacao.",
        "mantenha os ombros soltos, os pes apoiados e o olhar alto.",
        "palavras longas ficam faceis quando os dedos trabalham juntos.",
        "o avanco constante transforma iniciantes em profissionais.",
        "continue firme; cada linha concluida fortalece seu dominio."
      ]
    ),
    testPool: ["caminho", "constancia,", "confianca", "conteudo.", "trabalho,", "agilidade.", "informatica,", "postura", "memoria", "velocidade", "profissionais."]
  },
  {
    number: 13,
    level: "Intermediário",
    title: "Técnica do Shift Esquerdo (Maiúsculas da Mão Direita)",
    subtitle: "Segurar Shift Esquerdo com mindinho esquerdo ao digitar letras da mão direita",
    keys: ["Shift Esquerdo", "Y", "U", "I", "O", "P", "H", "J", "K", "L", "N", "M"],
    targetWpm: 27,
    targetAccuracy: 92,
    techniqueTip:
      "Regra oficial: para letras maiúsculas da MÃO DIREITA (Y U I O P H J K L N M), pressione e segure o Shift Esquerdo com o mindinho esquerdo.",
    lines: build15Lines(
      [
        "Ju Jo Ja Ki Ko Ka Lu Lo La Mu Mo Ma Nu No Na Pu Po Pa",
        "Helena Igor Joao Julio Lucas Marcos Nadia Olivia Paulo",
        "Yuri Hugo Karina Larissa Mariana Natalia Otavio Pedro",
        "Manaus Maceio Natal Niteroi Olinda Palmas Porto Pelotas",
        "Janeiro Junho Julho Maio Marco Novembro Outubro Hoje"
      ],
      [
        "Maria mora em Manaus; Joao trabalha em Niteroi hoje.",
        "Lucas, Pedro e Nadia apresentaram o projeto na escola.",
        "O Instituto de Pesquisa publicou o manual em Outubro.",
        "Juliana e Marcos viajaram para Maceio e Olinda juntos.",
        "No Portal dos Alunos, Paulo acompanha todas as notas."
      ],
      [
        "Nunca use Caps Lock para uma unica letra maiuscula.",
        "Mantenha o Shift Esquerdo firme enquanto toca a letra.",
        "Helena organizou o Mapa de Jogos em Maio e Junho.",
        "Natalia, Otavio e Yuri estudam Informatica no Brasil.",
        "Pratique Shift Esquerdo com calma: Joao, Maria, Pedro."
      ]
    ),
    testPool: ["Joao", "Maria", "Lucas", "Pedro", "Helena", "Marcos", "Nadia", "Olivia", "Paulo", "Manaus", "Natal", "Olinda", "Janeiro", "Maio", "Outubro"]
  },
  {
    number: 14,
    level: "Intermediário",
    title: "Técnica do Shift Direito (Maiúsculas da Mão Esquerda)",
    subtitle: "Segurar Shift Direito com mindinho direito ao digitar letras da mão esquerda",
    keys: ["Shift Direito", "Q", "W", "E", "R", "T", "A", "S", "D", "F", "G", "Z", "X", "C", "V", "B"],
    targetWpm: 28,
    targetAccuracy: 93,
    techniqueTip:
      "Para letras maiúsculas da MÃO ESQUERDA (A-G, Q-T, Z-B), segure o Shift Direito com o mindinho direito. Nunca aperte Shift e a letra com a mesma mão!",
    lines: build15Lines(
      [
        "Aa Ss Dd Ff Gg Qq Ww Ee Rr Tt Zz Xx Cc Vv Bb Aa Ss Dd",
        "Ana Beatriz Bruno Carlos Camila Daniela Eduardo Felipe",
        "Gabriel Gustavo Rafael Renata Rodrigo Sandra Thiago Vitor",
        "Brasil Bahia Ceara Goias Recife Salvador Santos Sergipe",
        "Fevereiro Abril Agosto Setembro Dezembro Sabado Terca"
      ],
      [
        "Ana, Bruno e Carlos estudam em Salvador e Recife.",
        "Daniela e Eduardo criaram o Sistema Escolar em Abril.",
        "Felipe, Gabriel e Renata representam a turma do Ceara.",
        "Brasil, Goias, Sergipe e Bahia possuem escolas tecnicas.",
        "Sandra e Thiago revisaram o Trabalho Final no Sabado."
      ],
      [
        "Alterne os dois Shifts conforme a mao de cada letra:",
        "Ana e Lucas, Bruno e Maria, Carlos e Nadia, Felipe e Joao.",
        "Curitiba, Fortaleza, Belem, Goiania, Campo Grande e Santos.",
        "StepDigita ensina a tecnica correta de Shift Oposto.",
        "Domine ambos os lados: Brasil, Escola, Curso, Certificado."
      ]
    ),
    testPool: ["Ana", "Bruno", "Carlos", "Daniela", "Eduardo", "Felipe", "Gabriel", "Renata", "Brasil", "Bahia", "Ceara", "Recife", "Salvador", "StepDigita"]
  },
  {
    number: 15,
    level: "Intermediário",
    title: "Pontuação Expressiva e Sinais Comuns",
    subtitle: "Interrogação (?), Exclamação (!), Dois-Pontos (:), Hífen (-) e Aspas",
    keys: ["?", "!", ":", "-", '"', "(", ")"],
    targetWpm: 29,
    targetAccuracy: 93,
    techniqueTip:
      "Atenção ao espaçamento da língua portuguesa: não há espaço antes de vírgula, ponto, dois-pontos, interrogação ou exclamação — apenas depois.",
    lines: build15Lines(
      [
        "sim! nao! ola! foco! ritmo! certo! bravo! vamos! agora!",
        "quem? onde? como? quando? qual? por que? tudo bem?",
        "nota: dez; turma: manha; turno: tarde; status: aprovado.",
        "dia-a-dia, bem-vindo, guarda-chuva, segunda-feira, quinta.",
        "(iniciante) (intermediario) (avancado) (profissional)"
      ],
      [
        "Voce sabia? Praticar 15 minutos por dia faz diferenca!",
        "Atencao: mantenha os olhos na tela e os punhos livres.",
        "Bem-vindo ao StepDigita! Vamos iniciar o treino de hoje?",
        "Ele disse: \"A precisao sempre vem antes da velocidade!\"",
        "Etapas do metodo: (1) postura, (2) ritmo, (3) velocidade."
      ],
      [
        "Qual o segredo dos campeoes? Disciplina diaria, simples assim!",
        "Segunda-feira, terca-feira e quarta-feira: dias de pratica.",
        "Parabens! Voce concluiu mais uma etapa importante do curso.",
        "Dica de ouro: revise os erros (sem pressa) antes do teste.",
        "Pronto para o desafio? Respire fundo, foque e avance!"
      ]
    ),
    testPool: ["Voce", "sabia?", "Parabens!", "Atencao:", "Bem-vindo", "segunda-feira,", "(curso)", "ritmo!", "como?", "precisao:", "StepDigita!", "vamos?"]
  },
  {
    number: 16,
    level: "Intermediário",
    title: "Avaliação do Módulo Intermediário",
    subtitle: "Diálogos, nomes próprios e pontuação completa sem acentos complexos",
    keys: ["Shift Oposto", "Pontuação", "Alfabeto Completo"],
    targetWpm: 32,
    targetAccuracy: 93,
    techniqueTip:
      "Mostre controle total de maiúsculas, pontuação e alfabeto completo. A aprovação aqui libera o Módulo Avançado (Acentuação ABNT2 e Números)!",
    lines: build15Lines(
      [
        "Bom dia, turma! Hoje vamos concluir o Modulo Intermediario.",
        "Professor Stepherson explicou: \"Foco e tecnica trazem resultado.\"",
        "Ana, Lucas, Mariana e Rafael praticam no laboratorio escolar.",
        "Em Campo Grande, Curitiba e Recife, novos alunos se destacam.",
        "Voce ja consegue digitar frases inteiras sem olhar o teclado?"
      ],
      [
        "Sim! Com memoria muscular firme, cada dedo sabe seu caminho.",
        "Lembre-se: Shift Esquerdo para mao direita; Direito para esquerda.",
        "Errou uma letra? Use Backspace com calma e retome a cadencia.",
        "O treino de quinze linhas desenvolve resistencia e regularidade.",
        "Textos claros, bem pontuados e sem falhas valorizam seu perfil."
      ],
      [
        "Na proxima fase, entraremos na acentuacao oficial do Brasil!",
        "Prepare-se para dominar agudo, til, circunflexo, crase e numeros.",
        "Organizacao, disciplina e metodo: tres pilares do sucesso.",
        "Confira sua postura agora: coluna reta, ombros relaxados!",
        "Excelente trabalho! Avance para o Teste de Aprovacao da Licao 16."
      ]
    ),
    testPool: ["Professor", "Stepherson", "StepDigita!", "Turma:", "Campo", "Grande,", "Curitiba,", "Recife.", "Voce", "consegue?", "Shift", "Oposto:", "sucesso!"]
  },

  // =========================================================================
  // MÓDULO 3 — AVANÇADO (LIÇÕES 17 A 23)
  // =========================================================================
  {
    number: 17,
    level: "Avançado",
    title: "Acentuação ABNT2: Acento Agudo (á é í ó ú)",
    subtitle: "Tecla morta ´ com o mindinho direito seguida da vogal correspondente",
    keys: ["´", "á", "é", "í", "ó", "ú"],
    targetWpm: 33,
    targetAccuracy: 93,
    techniqueTip:
      "No teclado ABNT2, pressione primeiro a tecla ´ (mindinho direito) e solte; em seguida pressione a vogal (a, e, i, o ou u).",
    lines: build15Lines(
      [
        "áá éé íí óó úú áé íó úá já pé pó nó lá cá só há dá fé",
        "fácil hábil útil ágil rápido prático técnico público",
        "código módulo método título página música número último",
        "café maré boné jacaré estágio horário salário cenário",
        "saída caída país raiz baú saúde graúdo conteúdo miúdo"
      ],
      [
        "o método técnico é prático, rápido e muito fácil de usar.",
        "o módulo público traz código, título e índice completo.",
        "a música clássica ajuda o cérebro no estudo diário.",
        "o horário da próxima aula já está disponível na página.",
        "o médico e o técnico revisaram o último relatório hoje."
      ],
      [
        "A prática diária é o único caminho sólido para a fluência.",
        "Cada sílaba tônica pede atenção ao acento agudo no ABNT2.",
        "O aluno ágil digita café, fácil, público e código sem pausa.",
        "No próximo sábado haverá simulado prático no laboratório.",
        "Domine a tecla morta: á, é, í, ó, ú com ritmo impecável."
      ]
    ),
    testPool: ["fácil", "rápido", "prático", "técnico", "público", "código", "módulo", "método", "título", "página", "música", "último", "café", "saúde", "diário"]
  },
  {
    number: 18,
    level: "Avançado",
    title: "Acentuação ABNT2: Til (ã õ) e Cedilha (ç)",
    subtitle: "Combinações típicas do português brasileiro (-ção, -ções, -ão, -ães)",
    keys: ["~", "ã", "õ", "ç"],
    targetWpm: 34,
    targetAccuracy: 93,
    techniqueTip:
      "A tecla do til (~) fica logo à direita do Ç, acionada pelo mindinho direito. Pressione ~ e depois a vogal a ou o.",
    lines: build15Lines(
      [
        "ãã õõ ãõ õã ão ões ães mão pão cão são não tão vão",
        "ação lição nação noção opção razão visão união edição",
        "digitação atenção educação formação avaliação certificação",
        "ações lições nações opções razões visões informações",
        "coração campeão cidadão capitão irmão manhã maçã irmã"
      ],
      [
        "a digitação exige atenção, dedicação e boa coordenação.",
        "as informações da avaliação já estão na seção do aluno.",
        "a educação profissional abre portas para a formação real.",
        "as lições de certificação trazem evolução a cada sessão.",
        "pão, maçã e café pela manhã dão disposição para a aula."
      ],
      [
        "A participação dos alunos na demonstração foi excelente.",
        "Com organização e precisão, todas as ações geram solução.",
        "Nossa instituição valoriza a inovação e a qualificação.",
        "Treine bem as terminações em -ção e -ções do português!",
        "digitação, atenção, coração, informações, ações, lições."
      ]
    ),
    testPool: ["digitação", "atenção", "educação", "formação", "avaliação", "ações", "lições", "informações", "coração", "manhã", "não", "são", "solução", "inovação"]
  },
  {
    number: 19,
    level: "Avançado",
    title: "Acentuação ABNT2: Circunflexo (â ê ô) e Crase (à)",
    subtitle: "Combinação Shift Esquerdo + tecla morta (^ e `) + vogal",
    keys: ["^", "`", "â", "ê", "ô", "à"],
    targetWpm: 35,
    targetAccuracy: 94,
    techniqueTip:
      "Para circunflexo (^) segure Shift Esquerdo + tecla ~ e depois a vogal. Para crase (`) segure Shift Esquerdo + tecla ´ e depois a letra a.",
    lines: build15Lines(
      [
        "ââ êê ôô àà âê ôà você mês três vê lê dê pôr pôde avô",
        "português inglês francês japonês cortês freguês burguês",
        "acadêmico dinâmico econômico mecânico eletrônico técnico",
        "ônibus estômago fenômeno quilômetro lâmpada câmara âmbito",
        "à noite, à tarde, à vista, às vezes, à medida, à frente"
      ],
      [
        "Você já domina o português eletrônico com ritmo dinâmico?",
        "À noite, três alunos revisaram o conteúdo acadêmico juntos.",
        "O ônibus chegou às oito horas em frente à escola técnica.",
        "A lâmpada acesa ilumina a câmara de treino à tarde toda.",
        "À medida que você pratica, o ganho de fluência é visível."
      ],
      [
        "O curso econômico e dinâmico prepara você para o mercado.",
        "Mês a mês, o estudante lê, vê e escreve com mais ciência.",
        "Às vezes basta ajustar o ritmo para vencer o desafio final.",
        "O fenômeno da memória muscular funciona à perfeição aqui.",
        "você, português, ônibus, acadêmico, dinâmico, à noite, às vezes."
      ]
    ),
    testPool: ["você", "português", "três", "mês", "acadêmico", "dinâmico", "econômico", "ônibus", "lâmpada", "fenômeno", "à", "às", "tarde", "noite", "vezes"]
  },
  {
    number: 20,
    level: "Avançado",
    title: "Domínio Completo da Acentuação Brasileira",
    subtitle: "Frases reais integrando agudo, til, circunflexo, crase, cedilha e pontuação",
    keys: ["á", "é", "í", "ó", "ú", "ã", "õ", "â", "ê", "ô", "à", "ç"],
    targetWpm: 36,
    targetAccuracy: 94,
    techniqueTip:
      "Agora toda a ortografia do português do Brasil está nas pontas dos seus dedos. Mantenha precisão acima de 94%.",
    lines: build15Lines(
      [
        "A língua portuguesa é rica em acentos, sons e expressões.",
        "Educação, ciência e tecnologia transformam a história do país.",
        "Você está evoluindo com método, disciplina e dedicação real.",
        "Às vezes, um minuto de atenção evita vários erros de digitação.",
        "O laboratório de informática oferece prática técnica contínua."
      ],
      [
        "A avaliação periódica mede velocidade, precisão e constância.",
        "Ninguém nasce sabendo; a excelência é construída lição a lição.",
        "O estudante atento lê o parágrafo inteiro e digita com fluidez.",
        "Informações claras, títulos objetivos e boa ortografia destacam.",
        "À frente de qualquer desafio, mantenha calma e foco total."
      ],
      [
        "O certificado comprova sua competência no padrão ABNT2.",
        "Público, privado ou acadêmico: todo setor valoriza agilidade.",
        "Parabéns pela perseverança até a vigésima lição do StepDigita!",
        "Continue praticando até que cada acento saia de forma automática.",
        "Precisão ortográfica e velocidade caminham juntas no profissional."
      ]
    ),
    testPool: ["língua", "portuguesa", "ciência", "tecnologia", "história", "país", "atenção", "digitação", "informática", "avaliação", "excelência", "competência", "à"]
  },
  {
    number: 21,
    level: "Avançado",
    title: "Fileira Numérica Completa (0 a 9)",
    subtitle: "Mapeamento dos 8 dedos até a fileira superior de números",
    keys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    targetWpm: 37,
    targetAccuracy: 94,
    techniqueTip:
      "Associação oficial: 1(L5) 2(L4) 3(L3) 4-5(L2) | 6-7(R2) 8(R3) 9(R4) 0(R5). Volte sempre à fileira guia após digitar o número.",
    lines: build15Lines(
      [
        "111 222 333 444 555 666 777 888 999 000 12345 67890",
        "10 20 30 40 50 60 70 80 90 100 200 300 400 500 1000",
        "a1 s2 d3 f4 f5 j6 j7 k8 l9 ç0 a1 s2 d3 f4 f5 j6 k8 l9",
        "2024 2025 2026 1998 1985 2001 2010 2030 1500 1822 1889",
        "147 258 369 159 357 246 802 913 468 579 012 345 678 901"
      ],
      [
        "Turma 01, Sala 12, Bloco 03, Andar 04, Vagas 40, Nota 10.",
        "Lição 21 de 30: faltam apenas 9 lições para o certificado.",
        "O curso oferece 30 módulos e 450 linhas práticas ao todo.",
        "Horário: das 08h00 às 12h00 e das 13h30 às 17h30 na sala 05.",
        "Código 4829, Lote 107, Série 350, Registro 90841, Item 06."
      ],
      [
        "Em 2026, mais de 350 alunos concluíram o treino de digitação.",
        "A meta desta etapa é atingir 37 PPM com 94 de precisão.",
        "Digite os números 1234567890 sem tirar os olhos da tela.",
        "Telefone escolar: 67 3321 4500 ou ramal 204 e 208.",
        "Números bem digitados evitam retrabalho em planilhas e notas."
      ]
    ),
    testPool: ["1234", "5678", "9012", "2026", "100", "350", "450", "08h00", "17h30", "Sala", "12,", "Turma", "01,", "Nota", "10.", "Código", "4829"]
  },
  {
    number: 22,
    level: "Avançado",
    title: "Símbolos Comerciais e Financeiros (R$, %, /, @, +, =)",
    subtitle: "Caracteres indispensáveis para rotinas administrativas, vendas e TI",
    keys: ["R$", "%", "/", "@", "+", "=", "-", "(", ")"],
    targetWpm: 39,
    targetAccuracy: 94,
    techniqueTip:
      "Use o Shift oposto para acionar $, %, @, +, ( e ). Mantenha precisão máxima nos símbolos porque um caractere errado altera o valor.",
    lines: build15Lines(
      [
        "10% 25% 50% 75% 90% 95% 100% 15% 33% 48% 60% 85% 99%",
        "R$ 10,00 R$ 45,50 R$ 120,00 R$ 350,90 R$ 1.250,00",
        "aluno@escola.com.br suporte@stepdigita.com.br contato@br",
        "10 + 20 = 30 | 50 - 15 = 35 | 100 / 4 = 25 | 8 * 5 = 40",
        "01/02/2026 15/03/2026 20/07/2026 31/12/2026 07/09/2026"
      ],
      [
        "Desconto de 15% sobre R$ 400,00 gera economia de R$ 60,00.",
        "Envie o comprovante para secretaria@portal.com.br até 18h.",
        "A taxa de aprovação subiu de 82% para 96% neste semestre!",
        "Pedido #1045: 3 unidades x R$ 89,90 = R$ 269,70 (à vista).",
        "Relatório financeiro (Jan/2026 a Jun/2026): saldo +12,5%."
      ],
      [
        "O orçamento total foi aprovado em R$ 4.850,00 sem juros.",
        "Confira o e-mail: professor@stepfontoura.com.br (oficial).",
        "Meta comercial: elevar produtividade em 30% até 30/11/2026.",
        "Cálculo rápido: (120 + 80) / 2 = 100 pontos de média final.",
        "Domínio de R$, %, @, / e = diferencia você no escritório!"
      ]
    ),
    testPool: ["R$", "1.250,00", "95%", "100%", "15/03/2026", "aluno@escola.com.br", "(à", "vista).", "10", "+", "20", "=", "30", "Desconto", "15%"]
  },
  {
    number: 23,
    level: "Avançado",
    title: "Dados Administrativos, Protocolos e Cadastros",
    subtitle: "Digitação mista de alto rigor com datas, códigos, telefones e endereços",
    keys: ["Números", "Símbolos", "Acentuação", "Pontuação"],
    targetWpm: 41,
    targetAccuracy: 95,
    techniqueTip:
      "Em cadastros reais, a exatidão é prioridade absoluta. Mantenha um ritmo constante ao alternar entre letras, pontos, barras e dígitos.",
    lines: build15Lines(
      [
        "Protocolo: 2026/00482-BR | Data: 18/05/2026 | Status: OK",
        "CEP: 79002-100 | Av. Afonso Pena, nº 1.420 - Centro / MS",
        "Telefone: (67) 99812-3456 | E-mail: cadastro@senai.br",
        "Matrícula: SD-2026-0194 | Turma: Noturno (19h às 22h)",
        "Nota Fiscal nº 000.482.910 | Valor: R$ 2.340,80 (Pago)"
      ],
      [
        "Cliente: Beatriz Nogueira | Código: 8421 | Limite: R$ 5.000",
        "Contrato nº 45/2026 assinado em 02/04/2026 com vigência 12m.",
        "Inventário Lab 03: 28 computadores, 28 teclados ABNT2, 1 TV.",
        "Ordem de Serviço #789-A: manutenção concluída em 45 minutos.",
        "Planilha de Frequência: 98% de presença em 20 dias letivos."
      ],
      [
        "Solicitação 9012/2026 encaminhada ao setor de certificação.",
        "Conferência de caixa: entradas R$ 8.920,00; saídas R$ 3.410.",
        "Cadastro atualizado com sucesso às 14h25 de 27/12/2026.",
        "Atenção aos detalhes: hífen, barra, ponto e vírgula decimal.",
        "Você concluiu o Módulo Avançado! Prepare-se para o Profissional."
      ]
    ),
    testPool: ["Protocolo:", "2026/00482-BR", "CEP:", "79002-100", "(67)", "99812-3456", "R$", "2.340,80", "98%", "ABNT2,", "Matrícula:", "18/05/2026"]
  },

  // =========================================================================
  // MÓDULO 4 — PROFISSIONAL (LIÇÕES 24 A 30)
  // =========================================================================
  {
    number: 24,
    level: "Profissional",
    title: "Redação Corporativa e E-mails Profissionais",
    subtitle: "Comunicação empresarial ágil, cordial e sem erros de digitação",
    keys: ["Texto Corporativo", "ABNT2 Completo"],
    targetWpm: 42,
    targetAccuracy: 95,
    techniqueTip:
      "No nível profissional, antecipe visualmente 2 a 3 palavras à frente do cursor para manter fluxo contínuo sem micro-pausas.",
    lines: build15Lines(
      [
        "Prezados colaboradores, bom dia! Segue o resumo semanal.",
        "Informamos que a reunião de alinhamento será às 14h30.",
        "Solicitamos o envio dos relatórios até sexta-feira, às 17h.",
        "Agradecemos o empenho de toda a equipe neste projeto-chave.",
        "Caso haja dúvidas, responda a este e-mail ou ligue no ramal."
      ],
      [
        "Conforme combinado em ata, o cronograma foi atualizado hoje.",
        "Os indicadores de desempenho cresceram 24% no trimestre.",
        "Encaminhamos em anexo a proposta comercial revisada (v2.1).",
        "Ficamos à disposição para agendar uma demonstração prática.",
        "Parabéns à equipe de suporte pelo atendimento com 99% nota!"
      ],
      [
        "Atenciosamente, Coordenação de Projetos e Inovação Digital.",
        "Uma comunicação clara, rápida e sem erros fortalece sua marca.",
        "Redigir e-mails em metade do tempo libera horas na semana.",
        "Revise sempre nomes próprios, datas, valores e acentuação.",
        "Você está pronto para a comunicação corporativa de alto nível."
      ]
    ),
    testSentences: [
      "Prezados colaboradores, informamos que a atualização do portal acadêmico será concluída nesta sexta-feira, às 18h, com acompanhamento em tempo real.",
      "Conforme alinhado em reunião, os indicadores de produtividade cresceram 24% neste trimestre graças à organização da equipe e ao novo fluxo digital.",
      "Encaminhamos em anexo a proposta revisada no valor de R$ 3.450,00 e ficamos à disposição para esclarecimentos adicionais pelo e-mail oficial."
    ]
  },
  {
    number: 25,
    level: "Profissional",
    title: "Textos de Informática, Lógica e Tecnologia (SENAI)",
    subtitle: "Vocabulário técnico de desenvolvimento, redes, nuvem e educação profissional",
    keys: ["Tecnologia", "Termos Técnicos", "ABNT2"],
    targetWpm: 44,
    targetAccuracy: 95,
    techniqueTip:
      "Textos de tecnologia alternam palavras em português, siglas em maiúsculas (HTML, CSS, SQL, API) e números. Mantenha o ritmo constante!",
    lines: build15Lines(
      [
        "A lógica de programação organiza soluções em passos claros.",
        "Sistemas modernos integram HTML5, CSS3, JavaScript e Firebase.",
        "O banco de dados Cloud Firestore salva registros em tempo real.",
        "Segurança da informação exige senhas fortes e regras rígidas.",
        "Na educação profissional SENAI, teoria e prática andam juntas."
      ],
      [
        "Um algoritmo eficiente resolve problemas com menor consumo.",
        "Versionar código no GitHub facilita o trabalho colaborativo.",
        "Interfaces responsivas funcionam bem em notebooks e tablets.",
        "Testar cada funcionalidade no navegador evita falhas em produção.",
        "A computação em nuvem permite escalar aplicações com rapidez."
      ],
      [
        "Profissionais de TI que digitam ao toque programam com fluidez.",
        "Documentar APIs, variáveis e rotas torna a equipe mais produtiva.",
        "Aprender continuamente novas tecnologias é hábito indispensável.",
        "O Portal dos Alunos conecta estudantes a cursos gratuitos de ponta.",
        "Tecnologia bem aplicada transforma carreiras e gera oportunidades."
      ]
    ),
    testSentences: [
      "Na educação profissional SENAI, o domínio da lógica de programação, bancos de dados em nuvem e digitação técnica acelera a entrada no mercado de tecnologia.",
      "Aplicações web modernas combinam HTML5, CSS3, JavaScript modular e Cloud Firestore com regras de segurança rigorosas para proteger os dados dos alunos.",
      "Desenvolvedores que dominam o teclado ABNT2 sem olhar para as teclas mantêm foco total na arquitetura do código e reduzem erros de sintaxe."
    ]
  },
  {
    number: 26,
    level: "Profissional",
    title: "Redação Oficial e Textos para Concursos Públicos",
    subtitle: "Norma culta, impessoalidade, crase, legislação e vocabulário formal",
    keys: ["Norma Culta", "Crase", "Pontuação Formal"],
    targetWpm: 46,
    targetAccuracy: 95,
    techniqueTip:
      "Provas práticas de digitação em concursos descontam pontos severos por erros de acento e pontuação. Priorize 96%+ de precisão.",
    lines: build15Lines(
      [
        "A administração pública obedece aos princípios constitucionais.",
        "Legalidade, impessoalidade, moralidade, publicidade e eficiência.",
        "O edital nº 12/2026 estabelece critérios objetivos de avaliação.",
        "Compete ao servidor zelar pela transparência dos atos oficiais.",
        "Os documentos deverão ser protocolados à vista do interessado."
      ],
      [
        "A redação oficial caracteriza-se pela clareza, concisão e rigor.",
        "É vedada qualquer distinção que contrarie o interesse público.",
        "O prazo recursal inicia-se às 08h do primeiro dia útil seguinte.",
        "As certidões emitidas eletronicamente possuem validade jurídica.",
        "Cumpre ressaltar que a assiduidade é requisito indispensável."
      ],
      [
        "O candidato aprovado na prova prática demonstra pleno preparo.",
        "A leitura atenta do enunciado evita omissões e trocas de palavras.",
        "Em exames cronometrados, manter a serenidade vale pontos preciosos.",
        "Cada parágrafo transcrito com exatidão aproxima você da vaga.",
        "Disciplina nos treinos diários é a chave para superar a banca."
      ]
    ),
    testSentences: [
      "A administração pública pauta-se pelos princípios da legalidade, impessoalidade, moralidade, publicidade e eficiência, assegurando transparência ao cidadão.",
      "Nos termos do edital nº 12/2026, a prova prática de digitação avalia a transcrição fiel de textos oficiais com rigor gramatical, pontuação correta e agilidade.",
      "A clareza, a concisão e a observância à norma culta da língua portuguesa constituem requisitos essenciais na elaboração de ofícios, atas e pareceres."
    ]
  },
  {
    number: 27,
    level: "Profissional",
    title: "Velocidade Sustentada e Leitura Antecipada",
    subtitle: "Aumento progressivo de PPM mantendo conforto ergonômico em textos longos",
    keys: ["Velocidade", "Cadência", "Resistência"],
    targetWpm: 47,
    targetAccuracy: 95,
    techniqueTip:
      "Solte os ombros e evite tensionar os dedos. Velocidade alta não vem de bater forte nas teclas, mas de movimentos curtos e econômicos.",
    lines: build15Lines(
      [
        "Movimentos curtos e econômicos elevam a velocidade sem cansaço.",
        "Enquanto seus dedos concluem uma palavra, seus olhos leem a próxima.",
        "Manter cadência uniforme é mais veloz do que dar picos e parar.",
        "A respiração tranquila estabiliza a coordenação motora fina.",
        "Treinar em blocos de quinze linhas cria resistência profissional."
      ],
      [
        "Grandes digitadores raramente levantam os dedos longe das teclas.",
        "O retorno automático à fileira guia elimina erros em cascata.",
        "Se tropeçar em uma sílaba, respire, corrija e retome o compasso.",
        "A constância supera o talento isolado em qualquer habilidade.",
        "Medir seu PPM semanalmente torna o progresso visível e real."
      ],
      [
        "Acima de quarenta e cinco palavras por minuto, escrever flui livre.",
        "Suas ideias passam da mente para a tela quase na velocidade da fala.",
        "O esforço investido nas primeiras lições agora rende frutos diários.",
        "Mantenha o foco na tela e deixe a memória muscular guiar as mãos.",
        "Mais três lições e você alcançará a certificação máxima StepDigita!"
      ]
    ),
    testSentences: [
      "A leitura antecipada de duas ou três palavras à frente do cursor elimina travamentos, mantém a cadência estável e eleva o PPM líquido de forma natural.",
      "Movimentos curtos e econômicos preservam a saúde dos punhos, reduzem o cansaço muscular e permitem digitar documentos extensos com alta consistência.",
      "Quando a memória muscular assume o controle do teclado ABNT2, o pensamento flui diretamente para a tela com rapidez, leveza e clareza."
    ]
  },
  {
    number: 28,
    level: "Profissional",
    title: "Alta Precisão sob Pressão — Textos Técnicos Mistos",
    subtitle: "Combinação intensiva de letras, acentos, cifras, siglas e pontuação complexa",
    keys: ["Alta Precisão", "Texto Misto", "ABNT2"],
    targetWpm: 49,
    targetAccuracy: 96,
    techniqueTip:
      "Aqui exigimos 96% de precisão! Não sacrifique a exatidão por 2 ou 3 PPM extras — cada erro custa tempo e reduz sua nota final.",
    lines: build15Lines(
      [
        "Relatório Técnico #2026-08: índice de qualidade atingiu 97,4%.",
        "O investimento inicial (R$ 12.500,00) gerou retorno de 38% ao ano.",
        "A equipe utilizou Python 3.12, SQL e APIs REST em ambiente seguro.",
        "Às 09h15, todos os 42 terminais ABNT2 passaram na inspeção final.",
        "Atenção: verifique o código SD-9048 antes de liberar o certificado!"
      ],
      [
        "Segundo dados de 14/08/2026, 94% dos formandos atuam na área.",
        "Os módulos 01 a 30 somam 450 linhas práticas e 30 testes oficiais.",
        "O custo médio caiu de R$ 180,50 para R$ 112,00 (-37,9% no mês).",
        "Dúvidas técnicas? Envie e-mail para suporte@stepdigita.com.br.",
        "\"Qualidade não é acaso; é resultado de esforço inteligente.\""
      ],
      [
        "Em sistemas críticos, 99% de precisão ainda exige revisão cuidadosa.",
        "Alternar entre números, crase, cedilha e siglas testa seu domínio.",
        "Mantenha a calma mesmo diante de sequências densas e variadas.",
        "Você já domina completamente o teclado brasileiro profissional.",
        "Falta apenas o simulado pré-exame e o Exame Final da Lição 30!"
      ]
    ),
    testSentences: [
      "No Relatório Técnico #2026-08, os 42 terminais ABNT2 registraram 97,4% de precisão média e aumento de 38% na produtividade administrativa.",
      "O investimento de R$ 12.500,00 em educação profissional qualificou turmas inteiras em lógica, planilhas, atendimento digital e digitação certificada.",
      "Alternar com serenidade entre acentuação oficial, siglas técnicas (HTML, CSS, SQL), datas como 14/08/2026 e valores financeiros comprova domínio pleno."
    ]
  },
  {
    number: 29,
    level: "Profissional",
    title: "Simulado Pré-Certificação Profissional ABNT2",
    subtitle: "Ensaio completo no padrão do exame oficial antes da avaliação final",
    keys: ["Simulado Oficial", "Ritmo Profissional"],
    targetWpm: 50,
    targetAccuracy: 96,
    techniqueTip:
      "Encare esta lição como o ensaio geral oficial: postura impecável, zero olhadas para o teclado e precisão mínima de 96%.",
    lines: build15Lines(
      [
        "Bem-vindo ao Simulado Pré-Certificação do sistema StepDigita.",
        "Ao longo de 29 lições, você construiu uma habilidade para toda a vida.",
        "Da fileira guia A S D F e J K L Ç até relatórios profissionais reais.",
        "Cada linha treinada fortaleceu sua coordenação, ritmo e precisão.",
        "Hoje você já supera com folga a média nacional de velocidade no teclado."
      ],
      [
        "O mercado de trabalho brasileiro valoriza profissionais completos.",
        "Digitar com agilidade melhora redações, códigos, planilhas e provas.",
        "A ergonomia correta protege sua saúde durante anos de carreira.",
        "No Portal dos Alunos, seu histórico fica registrado com transparência.",
        "Revisar suas teclas mais difíceis antes do exame garante nota máxima."
      ],
      [
        "Mantenha cadência firme de 50 PPM ou mais com 96% de precisão.",
        "Respire fundo ao final de cada frase e conserve os punhos leves.",
        "Evite correria nas últimas linhas: termine com a mesma elegância.",
        "Ao passar no teste desta lição, o Exame Final (Lição 30) será aberto!",
        "Excelente preparação! Você está a um passo do seu Certificado Oficial."
      ]
    ),
    testSentences: [
      "O Simulado Pré-Certificação do StepDigita valida sua evolução ao longo de 29 módulos completos no padrão brasileiro ABNT2, unindo velocidade, ergonomia e rigor ortográfico.",
      "Profissionais que ultrapassam 50 PPM com 96% de precisão produzem documentos, relatórios e códigos com naturalidade, economizando horas valiosas toda semana.",
      "Concluída esta etapa com aprovação, o aluno desbloqueia o Exame Final da Lição 30 para conquistar o Certificado Digital Oficial do Portal dos Alunos."
    ]
  },
  {
    number: 30,
    level: "Profissional",
    title: "Exame Final Oficial de Certificação StepDigita",
    subtitle: "Avaliação final padrão escola de digitação — desbloqueia o Certificado Digital",
    keys: ["Exame Final", "Certificação Oficial", "ABNT2 Completo"],
    targetWpm: 52,
    targetAccuracy: 96,
    techniqueTip:
      "Última etapa do curso! Mantenha postura ereta, olhar fixo na tela e foco total na precisão (≥ 96%) e velocidade (≥ 52 PPM) para liberar seu Certificado.",
    lines: build15Lines(
      [
        "A certificação profissional em digitação comprova domínio real.",
        "Você percorreu todas as 30 lições e 450 linhas práticas do curso.",
        "O método dos dez dedos no padrão ABNT2 agora é parte da sua rotina.",
        "Acentuação brasileira, pontuação formal, números e símbolos dominados.",
        "Com postura ergonômica, sua escrita ganha conforto, ritmo e qualidade."
      ],
      [
        "Em 2026, a fluência digital é um diferencial competitivo imediato.",
        "No ambiente acadêmico, corporativo ou técnico, o tempo é precioso.",
        "Redigir ofícios, códigos, relatórios e projetos sem olhar o teclado",
        "permite concentrar 100% da sua energia na criatividade e nas decisões.",
        "O Portal dos Alunos do Prof. Stepherson Fontoura celebra sua conquista."
      ],
      [
        "Mantenha serenidade e exatidão em cada palavra desta preparação final.",
        "Lembre-se: precisão acima de 96% é a marca dos melhores profissionais.",
        "Cada conquista sólida nasce da soma de pequenos hábitos diários.",
        "Você provou disciplina, evolução mensurável e compromisso com o estudo.",
        "Siga agora para o Exame Final Oficial e emita seu Certificado StepDigita!"
      ]
    ),
    testSentences: [
      "A certificação oficial StepDigita comprova que o aluno completou com êxito as 30 lições do Método Brasileiro ABNT2, demonstrando posicionamento ergonômico dos dez dedos, acentuação impecável e fluência profissional.",
      "Durante o Exame Final de 2026 no Portal dos Alunos, exige-se ritmo contínuo igual ou superior a 52 PPM e precisão mínima de 96% na transcrição de textos técnicos, comerciais e administrativos.",
      "Ao ser aprovado nesta avaliação, o estudante conquista autonomia completa para produzir documentos extensos, códigos e relatórios sem olhar para o teclado, recebendo seu Certificado Digital Oficial."
    ]
  }
];

/**
 * Monta o currículo exportado com 3 exercícios de 5 linhas (= 15 linhas por lição)
 * + visão unificada de todas as 15 linhas.
 */
export const CURRICULUM = RAW_LESSONS.map((lesson) => ({
  ...lesson,
  id: `lesson_${lesson.number}`,
  exercises: [
    {
      index: 1,
      title: "Exercício 1 (Linhas 01 a 05)",
      shortLabel: "Ex. 1 (L 1–5)",
      startLine: 1,
      instruction: "Fixação técnica e dedilhado guiado. Pressione Enter ou Espaço ao final de cada linha para avançar.",
      lines: lesson.lines.slice(0, 5),
      text: lesson.lines.slice(0, 5).join("\n")
    },
    {
      index: 2,
      title: "Exercício 2 (Linhas 06 a 10)",
      shortLabel: "Ex. 2 (L 6–10)",
      startLine: 6,
      instruction: "Coordenação entre as mãos, ritmo estável e ampliação de combinações. Mantenha os olhos na tela.",
      lines: lesson.lines.slice(5, 10),
      text: lesson.lines.slice(5, 10).join("\n")
    },
    {
      index: 3,
      title: "Exercício 3 (Linhas 11 a 15)",
      shortLabel: "Ex. 3 (L 11–15)",
      startLine: 11,
      instruction: "Aplicação fluente em palavras e frases reais em Português do Brasil antes do Teste de Aprovação.",
      lines: lesson.lines.slice(10, 15),
      text: lesson.lines.slice(10, 15).join("\n")
    },
    {
      index: 4,
      title: "Prática Completa (Todas as 15 Linhas)",
      shortLabel: "15 Linhas",
      startLine: 1,
      instruction: "Folha completa da lição com todas as 15 linhas numeradas em sequência (padrão escola de digitação).",
      lines: lesson.lines.slice(0, 15),
      text: lesson.lines.slice(0, 15).join("\n")
    }
  ]
}));

/**
 * Bancos calibrados para o Gerador de Teste de Velocidade Proporcional ao Nível
 */
const SPEED_TEST_BANKS = {
  Iniciante: {
    targetWpm: 20,
    targetAccuracy: 90,
    description: "Palavras frequentes e frases curtas focadas na fileira guia e superior, sem acentuação complexa.",
    items: [
      "a sala de aula ajuda cada aluno a falar e digitar com calma",
      "o foco na postura deixa as maos leves sobre o teclado",
      "cada dedo tem seu lugar certo na fileira guia do curso",
      "praticar todos os dias traz ritmo seguro e boa leitura",
      "olhar para a tela evita erros e melhora a memoria dos dedos",
      "a pessoa que treina pouco por dia evolui sem cansar a mao",
      "falar estudar digitar e revisar formam uma base forte",
      "o curso stepdigita guia o aluno passo a passo ate ganhar firmeza"
    ]
  },
  "Intermediário": {
    targetWpm: 30,
    targetAccuracy: 92,
    description: "Alfabeto completo, maiúsculas com Shift oposto, vírgulas e frases cotidianas em português.",
    items: [
      "O Brasil possui escolas de digitacao que ensinam o metodo dos dez dedos com disciplina e ergonomia.",
      "Lucas, Ana e Mariana praticam quinze minutos por manha para melhorar o desempenho no trabalho.",
      "Quando voce mantem os dedos sobre a fileira guia, cada movimento fica mais curto e natural.",
      "No Portal dos Alunos, estudantes usam a pratica diaria para ganhar agilidade nas provas e projetos.",
      "Antes de buscar velocidade maxima, garanta precisao acima de noventa por cento em cada exercicio.",
      "A memoria muscular se consolida com repeticao consciente, ritmo constante e pausas equilibradas."
    ]
  },
  "Avançado": {
    targetWpm: 40,
    targetAccuracy: 94,
    description: "Acentuação completa do português do Brasil (ABNT2), números, datas e expressões comerciais.",
    items: [
      "A digitação técnica no padrão ABNT2 exige domínio completo de acentos agudos, circunflexos, til e cedilha.",
      "No relatório de 15/03/2026, a equipe atingiu 96% de precisão e reduziu em 35% o tempo gasto na redação.",
      "Competências digitais como organização, leitura dinâmica e digitação rápida destacam alunos na educação profissional.",
      "O orçamento aprovado totalizou R$ 2.480,00, contemplando atualização dos laboratórios e certificação de 40 alunos.",
      "À medida que o estudante evita olhar para o teclado, sua atenção concentra-se inteiramente na clareza do texto."
    ]
  },
  Profissional: {
    targetWpm: 52,
    targetAccuracy: 96,
    description: "Textos editoriais, oficiais e técnicos de alta densidade com pontuação avançada, cifras e ritmo profissional.",
    items: [
      "A proficiência em digitação ao toque representa um diferencial estratégico em carreiras industriais, administrativas e de tecnologia da informação.",
      "Segundo diretrizes ergonômicas vigentes em 2026, manter punhos neutros, coluna apoiada e cadência estável previne lesões por esforço repetitivo.",
      "Na redação oficial brasileira, a exatidão ortográfica, o emprego rigoroso da crase e a pontuação adequada são indispensáveis para a credibilidade institucional.",
      "Profissionais que ultrapassam 52 PPM com 96% de precisão concluem relatórios complexos em metade do tempo, preservando foco analítico durante toda a jornada.",
      "A avaliação contínua no StepDigita por métricas de PPM líquido, CPM e mapa de erros por tecla permite evoluir de maneira mensurável e certificável."
    ]
  }
};

export function getLessonByNumber(num) {
  return CURRICULUM.find((l) => l.number === Number(num)) || CURRICULUM[0];
}

export function getLevelFromLesson(unlockedLesson) {
  const n = Number(unlockedLesson) || 1;
  if (n <= 8) return "Iniciante";
  if (n <= 16) return "Intermediário";
  if (n <= 23) return "Avançado";
  return "Profissional";
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Gera texto dinâmico para o Teste de Aprovação da Lição atual (1..30),
 * proporcional ao nível da lição e reforçando teclas com mais erros do aluno.
 */
export function generateLessonTestText(lessonNumber, keyErrors = {}) {
  const lesson = getLessonByNumber(lessonNumber);

  if (lesson.testSentences) {
    const shuffled = shuffleArray(lesson.testSentences);
    return shuffled.slice(0, lessonNumber >= 29 ? 3 : 2).join(" ");
  }

  const weakChars = Object.entries(keyErrors || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([ch]) => ch.toLowerCase());

  const pool = [...(lesson.testPool || [])];
  const prioritized = pool.filter((word) =>
    weakChars.some((ch) => word.toLowerCase().includes(ch))
  );

  // Quantidade proporcional de palavras ao avanço da lição (18 a 38 palavras)
  const wordCount = Math.min(38, 18 + Math.floor(lesson.number * 0.8));
  const words = [];
  const shuffledPool = shuffleArray(pool);
  const shuffledPriority = shuffleArray(prioritized);

  let pIdx = 0;
  let bIdx = 0;
  for (let i = 0; i < wordCount; i++) {
    if (shuffledPriority.length > 0 && i % 3 === 1) {
      words.push(shuffledPriority[pIdx % shuffledPriority.length]);
      pIdx++;
    } else {
      words.push(shuffledPool[bIdx % shuffledPool.length]);
      bIdx++;
    }
  }
  return words.join(" ");
}

/**
 * Gera um Teste de Velocidade Proporcional ao Nível do Aluno
 */
export function generateProportionalSpeedTest({
  unlockedLesson = 1,
  avgWpm = 0,
  durationSeconds = 60,
  keyErrors = {}
}) {
  const level = getLevelFromLesson(unlockedLesson);
  const bank = SPEED_TEST_BANKS[level] || SPEED_TEST_BANKS.Iniciante;

  const personalStretch = avgWpm > 0 ? Math.min(95, Math.round(avgWpm * 1.1)) : bank.targetWpm;
  const proportionalTargetWpm = Math.max(bank.targetWpm, Math.min(bank.targetWpm + 18, personalStretch));

  const weakChars = Object.entries(keyErrors || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([ch]) => ch.toLowerCase());

  const scored = bank.items.map((sentence) => {
    const lower = sentence.toLowerCase();
    const hits = weakChars.reduce((acc, ch) => acc + (lower.includes(ch) ? 1 : 0), 0);
    return { sentence, score: hits + Math.random() * 1.5 };
  });
  scored.sort((a, b) => b.score - a.score);

  const minCharsNeeded = Math.max(420, Math.round((Math.max(55, proportionalTargetWpm) * 5.8 * durationSeconds) / 60) + 180);
  const selected = [];
  let totalChars = 0;
  let idx = 0;
  while (totalChars < minCharsNeeded && idx < 24) {
    const s = scored[idx % scored.length].sentence;
    selected.push(s);
    totalChars += s.length + 1;
    idx++;
  }

  return {
    level,
    durationSeconds,
    targetWpm: proportionalTargetWpm,
    targetAccuracy: bank.targetAccuracy,
    description: bank.description,
    reinforcedKeys: weakChars,
    text: selected.join(" ")
  };
}
