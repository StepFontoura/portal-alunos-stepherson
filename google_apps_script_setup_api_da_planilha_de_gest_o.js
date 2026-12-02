/**
 * ============================================================================
 * PORTAL DOS ALUNOS — PROF. STEPHERSON FONTOURA (PADRÃO SENAI)
 * Script de Criação Automática da Base (5 abas + sessões) + API Web App (LGPD)
 * ============================================================================
 *
 * COMO USAR (planilha já criada):
 * 1. Crie uma Google Planilha em branco no seu Google Drive (deixe-a PRIVADA).
 * 2. Vá em: Extensões > Apps Script.
 * 3. Apague o código inicial, cole TODO este arquivo e salve (Ctrl + S).
 *
 * COMO USAR (sem criar planilha à mão):
 * 1. Abra script.google.com > Novo projeto e cole TODO este arquivo.
 * 2. Rode a função `criarPlanilhaDoPortal` e copie a URL exibida em Execução > Registros.
 *    Ela cria a planilha no seu Drive, com todas as abas e o catálogo de cursos, e
 *    guarda o vínculo nas propriedades do script (a API passa a encontrá-la sozinha).
 * Para ter o menu "Portal SENAI" dentro da planilha, cole o arquivo também em
 * Extensões > Apps Script da planilha criada.
 *
 * 4. No topo do editor, selecione a função "setupPortalSENAI" e clique em "Executar".
 *    (Na primeira vez, clique em Revisar Permissões > Avançado > Acessar projeto).
 *    Pode executar quantas vezes precisar: em planilha que já tem dados, as abas
 *    existentes são preservadas (só o cabeçalho é conferido) e nenhum registro é apagado.
 * 5. Depois, clique em: Implantar > Nova implantação > App da Web
 *    - Executar como: Eu
 *    - Quem pode acessar: Qualquer pessoa
 * 6. Copie a URL gerada e cole em APP_CONFIG.APPS_SCRIPT_URL no seu index.html.
 * 7. Opcional: a aba `Cursos` já vem com o catálogo completo de cursos do docente e é a única que
 *    pode ser publicada (Arquivo > Compartilhar > Publicar na Web > CSV) para
 *    alimentar a vitrine do portal em APP_CONFIG.PORTAL_SHEET_CSV_URL.
 *    Para incluir cursos novos, edite CATALOGO_CURSOS e use o menu
 *    "Portal SENAI > 2. Inserir Catálogo de Cursos".
 *
 * SEGURANÇA (LGPD):
 * - A aba `Usuarios` NUNCA deve ser publicada como CSV público. Ela só é lida
 *   por este script, que roda com a sua conta e devolve apenas os dados do
 *   próprio usuário autenticado.
 * - Toda gravação de nota exige um token de sessão emitido no login e só é
 *   aceita para a própria conta do aluno (ou por um perfil professor).
 * - Login com limite de tentativas: após LOGIN_MAX_ATTEMPTS falhas para o mesmo
 *   e-mail, novas tentativas são bloqueadas por LOGIN_BLOCK_SECONDS.
 */

// Cores Institucionais SENAI para formatação das abas
const SENAI_HEADER_BG = '#004587';
const SENAI_HEADER_FG = '#FFFFFF';
const SENAI_ZEBRA_BG  = '#F1F5F9';

// Parâmetros de segurança da API
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // Token válido por 8 horas
const LOGIN_MAX_ATTEMPTS = 5;              // Falhas permitidas por e-mail...
const LOGIN_BLOCK_SECONDS = 15 * 60;       // ...dentro desta janela (15 minutos)
const MAX_SESSION_ROWS = 500;              // Limpeza automática da aba Sessoes

/**
 * Catálogo de cursos do Prof. Stepherson (pastas "01 - CURSOS" do Drive).
 * Popula a aba `Cursos`, que é a vitrine pública lida pelo portal. Para incluir
 * ou renomear cursos, basta editar esta lista e rodar o item 2 do menu.
 */
const CATALOGO_CURSOS = [
  { id: '01',  nome: 'Fundamentos da Oratória',                                        area: 'Comunicação' },
  { id: '02',  nome: 'Técnicas de Oratória e Linguagem Corporal',                      area: 'Comunicação' },
  { id: '03',  nome: 'Fundamentos em Primeiros Socorros',                              area: 'Saúde e Segurança' },
  { id: '04',  nome: 'Workshop Finanças Pessoais',                                     area: 'Finanças' },
  { id: '05',  nome: 'Fundamentos de Segurança no Trabalho',                           area: 'Segurança do Trabalho' },
  { id: '06',  nome: 'Gestão e Liderança em Segurança do Trabalho',                    area: 'Segurança do Trabalho' },
  { id: '07',  nome: 'Fundamentos Básicos do Pacote Office - Word - Excel - PowerPoint', area: 'Informática' },
  { id: '08',  nome: 'Informática Básica',                                             area: 'Informática' },
  { id: '09',  nome: 'Qualidade de Vida no Trabalho',                                  area: 'Desenvolvimento Pessoal' },
  { id: '10',  nome: 'Planejamento e Organização do Trabalho',                         area: 'Gestão' },
  { id: '11',  nome: 'Mercado de Trabalho e Empreendedorismo',                         area: 'Empreendedorismo' },
  { id: '12',  nome: 'Percepção de Riscos',                                            area: 'Segurança do Trabalho' },
  { id: '13',  nome: 'Logística - Fundamentos, Conceitos e Aplicações',                area: 'Logística' },
  { id: '14',  nome: 'Postura Profissional nas Redes Sociais',                         area: 'Comunicação' },
  { id: '15',  nome: 'Excel Avançado',                                                 area: 'Informática' },
  { id: '15A', nome: 'Excel Básico',                                                   area: 'Informática' },
  { id: '15B', nome: 'Excel Intermediário',                                            area: 'Informática' },
  { id: '16',  nome: 'NR 06 - 11 - 12 - 35',                                           area: 'Segurança do Trabalho' },
  { id: '17',  nome: '5S - Qualidade e Produtividade',                                 area: 'Gestão' },
  { id: '18',  nome: 'Desenvolvimento Motivacional e Trabalho em Equipe',              area: 'Desenvolvimento Pessoal' },
  { id: '19',  nome: 'Relacionamento Interpessoal e Ética no Trabalho',                area: 'Desenvolvimento Pessoal' },
  { id: '20',  nome: 'Inteligência Emocional',                                         area: 'Desenvolvimento Pessoal' },
  { id: '21',  nome: 'Gestão de Projetos',                                             area: 'Gestão' },
  { id: '22',  nome: 'Auxiliar Administrativo',                                        area: 'Administração' },
  { id: '23',  nome: 'Comunicação Oral e Escrita',                                     area: 'Comunicação' },
  { id: '24',  nome: 'Noções de Administração de Conflito',                            area: 'Gestão' },
  { id: '25',  nome: 'Criatividade e Inovação',                                        area: 'Inovação' },
  { id: '26',  nome: 'Gestão do Tempo',                                                area: 'Gestão' },
  { id: '27',  nome: 'Curso Domínio de Aplicativos para Celular',                      area: 'Informática' },
  { id: '28',  nome: 'Curso de Digitação',                                             area: 'Informática' },
  { id: '29',  nome: 'Inteligência Artificial',                                        area: 'Transformação Digital' },
  { id: '30',  nome: 'Assistente de Logística',                                        area: 'Logística' },
  { id: '31',  nome: 'Almoxarifado',                                                   area: 'Logística' },
  { id: '32',  nome: 'Lógica e Programação',                                           area: 'Tecnologia da Informação' }
];

// Cabeçalho da aba pública `Cursos` (deve casar com a leitura do index.html).
const CURSOS_HEADERS = [
  'ID', 'Curso', 'Carga_Horaria', 'Inicio', 'Termino', 'Turno', 'Vagas', 'Preenchidas', 'Status'
];

/**
 * Monta as linhas da aba `Cursos` a partir do catálogo. Os campos de agenda
 * ficam como "A definir" e são preenchidos pelo docente conforme cada turma.
 */
function catalogoCursosVitrineRows_() {
  return CATALOGO_CURSOS.map(curso => [
    curso.id, curso.nome, 'A definir', 'A definir', 'A definir', 'A definir', 30, 0, 'Ativo'
  ]);
}

/**
 * Adiciona um menu personalizado na Google Planilha ao abri-la
 */
// ID opcional: use apenas se rodar o script fora da planilha (projeto autônomo sem
// propriedades salvas). Criar a planilha com criarPlanilhaDoPortal() já preenche isso.
const PORTAL_SPREADSHEET_ID = '';

/**
 * Resolve a planilha do portal em qualquer contexto:
 * 1) planilha onde o script está vinculado (Extensões > Apps Script);
 * 2) ID salvo nas propriedades pelo criarPlanilhaDoPortal();
 * 3) constante PORTAL_SPREADSHEET_ID acima.
 */
function getPortalSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const id = PORTAL_SPREADSHEET_ID ||
    PropertiesService.getScriptProperties().getProperty('PORTAL_SPREADSHEET_ID');

  if (!id) {
    throw new Error(
      'Nenhuma planilha vinculada. Rode criarPlanilhaDoPortal() ou cole este script ' +
      'em Extensões > Apps Script dentro da planilha do portal.'
    );
  }
  return SpreadsheetApp.openById(id);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Portal SENAI')
    .addItem('1. Criar / Atualizar Abas do Portal', 'setupPortalSENAI')
    .addItem('2. Inserir Catálogo de Cursos (' + CATALOGO_CURSOS.length + ')', 'inserirCatalogoCursos')
    .addToUi();
}

/**
 * FUNÇÃO DE 1 CLIQUE: Cria as abas que faltam, formata cabeçalhos e protege CPF
 * como texto. É NÃO DESTRUTIVA: abas que já existem mantêm os dados, e os dados
 * de exemplo entram apenas em abas novas ou totalmente vazias.
 */
function setupPortalSENAI() {
  const ss = getPortalSpreadsheet_();
  const prepared = [];
  const preserved = [];

  // Definição estruturada das abas da Planilha 2 (Privada)
  const schemas = [
    {
      // Aba pública que alimenta a vitrine "Cursos disponíveis" do portal.
      // É a única aba que pode ser publicada como CSV (não tem dado pessoal).
      name: 'Cursos',
      headers: CURSOS_HEADERS,
      rows: catalogoCursosVitrineRows_(),
      textColumns: [1]
    },
    {
      name: 'Cursos_Aulas',
      headers: [
        'Curso_ID', 'Nome_Curso', 'Area', 'Carga_Horaria', 'Nr_Aula',
        'Titulo_Aula', 'Link_Slides', 'Link_Video', 'Link_Audio', 'Link_PDF', 'Link_Forms', 'Quiz_JSON'
      ],
      rows: [
        [
          'logistica', 'Gestão de Logística & WMS', 'Logística & Operações', '60h', 'AULA 01',
          'Recebimento, Conferência Cega e WMS', '', '', '', '', '', ''
        ],
        [
          'logistica', 'Gestão de Logística & WMS', 'Logística & Operações', '60h', 'AULA 02',
          'Curva ABC e Inventário Cíclico', '', '', '', '', '', ''
        ],
        [
          'logica', 'Lógica de Programação e Algoritmos', 'Tecnologia da Informação', '60h', 'AULA 01',
          'Pensamento Computacional e Variáveis', '', '', '', '', '', ''
        ],
        [
          'ia', 'IA Aplicada ao Trabalho & NotebookLM', 'Transformação Digital', '40h', 'AULA 01',
          'Engenharia de Prompts e Fontes Fechadas', '', '', '', '', '', ''
        ],
        [
          'sst', 'Segurança do Trabalho - SST e NRs', 'Saúde e Segurança', '30h', 'AULA 01',
          'Hierarquia de Riscos e NR-06', '', '', '', '', '', ''
        ]
      ],
      textColumns: []
    },
    {
      // Disciplinas do CURSO (grade curricular). A disciplina NÃO pertence a uma
      // turma: turma é uma instância do curso e cada nova turma do mesmo curso
      // herda automaticamente esta grade. Assim, quando o curso se repete no ano
      // letivo com outro código de turma, nada precisa ser recadastrado.
      // A coluna M de `Cursos_Aulas` aponta para o `ID` daqui.
      name: 'Disciplinas',
      headers: ['ID', 'Curso_ID', 'Nome_Curso', 'Disciplina', 'Carga_Horaria', 'Ordem'],
      rows: [
        ['d_log_1', 'logistica', 'Gestão de Logística & WMS', 'Fundamentos da Logística e Cadeia de Suprimentos', '20h', 1],
        ['d_log_2', 'logistica', 'Gestão de Logística & WMS', 'Recebimento, Armazenagem e WMS', '20h', 2],
        ['d_log_3', 'logistica', 'Gestão de Logística & WMS', 'Gestão de Estoques e Indicadores', '20h', 3],
        ['d_logica_1', 'logica', 'Lógica de Programação e Algoritmos', 'Pensamento Computacional e Algoritmos', '30h', 1],
        ['d_logica_2', 'logica', 'Lógica de Programação e Algoritmos', 'Estruturas de Controle e Repetição', '30h', 2],
        ['d_ia_1', 'ia', 'IA Aplicada ao Trabalho & NotebookLM', 'Fundamentos da IA Generativa', '20h', 1],
        ['d_ia_2', 'ia', 'IA Aplicada ao Trabalho & NotebookLM', 'NotebookLM Aplicado ao Trabalho', '20h', 2],
        ['d_sst_1', 'sst', 'Segurança do Trabalho - SST e NRs', 'Normas Regulamentadoras e Riscos', '15h', 1],
        ['d_sst_2', 'sst', 'Segurança do Trabalho - SST e NRs', 'EPI, EPC e Cultura de Prevenção', '15h', 2]
      ],
      textColumns: [3]
    },
    {
      name: 'Usuarios',
      // Coluna G (`Cursos_Pendentes`) nasce vazia: é preenchida no auto-cadastro e
      // limpa quando o professor libera os cursos no CMS.
      headers: ['Email', 'CPF_ou_Senha', 'Nome_Completo', 'Perfil', 'Turma', 'Cursos_Liberados', 'Cursos_Pendentes'],
      // ATENÇÃO: credenciais FICTÍCIAS, apenas para o primeiro teste.
      // Troque por alunos reais e por uma senha docente forte antes de divulgar o portal.
      rows: [
        ['lucas.mendes@aluno.senai.br', '00000000000', 'Lucas Mendes', 'aluno', 'LOG-2026-N', 'logistica,logica', ''],
        ['ana.carolina@aluno.senai.br', '11111111111', 'Ana Carolina', 'aluno', 'INF-2026-M', 'logica,ia,sst', ''],
        ['stepherson@senai.br', 'altere-esta-senha', 'Prof. Stepherson Fontoura', 'professor', 'DOCENTE', 'TODOS', '']
      ],
      // Coluna B (índice 2) formatada como Texto Simples para nunca perder zero à esquerda no CPF
      textColumns: [2]
    },
    {
      name: 'Links_Uteis',
      headers: ['ID', 'Titulo', 'Categoria', 'Descricao', 'URL'],
      rows: [
        ['l1', 'Portugol Web Studio', 'Programação', 'Ambiente online gratuito para praticar algoritmos em Portugol.', 'https://portugol.dev'],
        ['l2', 'NotebookLM (Google)', 'Inteligência Artificial', 'Ferramenta para gerar resumos em áudio, vídeo e guias de estudo.', 'https://notebooklm.google.com'],
        ['l3', 'Portal da Indústria — SENAI', 'Institucional', 'Notícias, cursos nacionais e biblioteca técnica da rede SENAI.', 'https://www.portaldaindustria.com.br/senai/'],
        ['l4', 'Consulta CA de EPIs', 'Segurança (SST)', 'Base pública para consultar a validade do CA de EPIs.', 'https://consultaca.com']
      ],
      textColumns: []
    },
    {
      name: 'Galeria_Fotos',
      headers: ['ID', 'Autor', 'Perfil', 'DataHora', 'Turma', 'Curso_ID', 'Nome_Curso', 'Observacao', 'URL_Imagem'],
      rows: [
        [
          'ph1', 'Prof. Stepherson Fontoura', 'professor', '28/11/2026 20:15', 'LOG-2026-N',
          'logistica', 'Gestão de Logística & WMS',
          'Prática de conferência cega e endereçamento no laboratório.',
          'https://placehold.co/800x500/004587/FFFFFF?text=Pratica+WMS+SENAI'
        ]
      ],
      textColumns: [4]
    },
    {
      name: 'Presencas',
      headers: PRESENCAS_HEADERS,
      rows: [
        [
          'pr_exemplo_1', '28/11/2026 19:12', '28/11/2026', '19:12',
          'lucas.mendes@aluno.senai.br', 'Lucas Mendes', 'LOG-2026-N', 'logistica',
          'Gestão de Logística & WMS', 'AULA 01 - Recebimento, Conferência Cega e WMS'
        ],
        [
          'pr_exemplo_2', '02/12/2026 19:07', '02/12/2026', '19:07',
          'lucas.mendes@aluno.senai.br', 'Lucas Mendes', 'LOG-2026-N', 'logistica',
          'Gestão de Logística & WMS', 'AULA 02 - Curva ABC e Inventário Cíclico'
        ]
      ],
      textColumns: [1, 2, 3, 5, 7, 8]
    },
    {
      name: 'Notas',
      headers: ['Email_Aluno', 'CPF', 'Curso_ID', 'Nome_Curso', 'Aula', 'Data', 'Nota'],
      rows: [
        ['lucas.mendes@aluno.senai.br', '00000000000', 'logistica', 'Gestão de Logística & WMS', 'AULA 01 - Recebimento, Conferência Cega e WMS', '28/11/2026', 9.0],
        ['ana.carolina@aluno.senai.br', '11111111111', 'logica', 'Lógica de Programação e Algoritmos', 'AULA 01 - Pensamento Computacional e Variáveis', '27/11/2026', 10.0]
      ],
      textColumns: [2, 6]
    },
    {
      // Aba interna de controle de sessões — não é exposta ao portal.
      name: 'Sessoes',
      headers: ['Token_Hash', 'Email', 'Perfil', 'CriadoEm_ms', 'ExpiraEm_ms'],
      rows: [],
      textColumns: [1, 2, 3]
    }
  ];

  // Cria ou atualiza cada aba SEM apagar dados existentes.
  schemas.forEach(schema => {
    let sheet = ss.getSheetByName(schema.name);
    const isNewSheet = !sheet;
    if (isNewSheet) sheet = ss.insertSheet(schema.name);

    // Aba `Disciplinas` no layout antigo (com a coluna `Turma`): migra para o
    // modelo por curso antes de conferir o cabeçalho e os dados.
    if (schema.name === 'Disciplinas') ensureDisciplinasLayout_(sheet);

    const lastColumn = Math.max(sheet.getLastColumn(), 1);
    const currentHeaders = sheet.getLastRow() > 0
      ? sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0].map(h => String(h).trim())
      : [];
    const headerIsEmpty = currentHeaders.every(h => h === '');
    const headersMatch = schema.headers.every((h, i) => currentHeaders[i] === h);
    // Planilha em uso antes da coluna `Cursos_Pendentes`: o cabeçalho sem a coluna G
    // continua sendo reconhecido como padrão (a coluna é acrescentada logo abaixo).
    const headersMatchSemPendentes = schema.headers
      .filter(h => h !== 'Cursos_Pendentes')
      .every((h, i) => currentHeaders[i] === h);
    const seedSamples = isNewSheet || sheet.getLastRow() === 0;

    if (seedSamples || headerIsEmpty) {
      // Aba nova ou vazia: grava cabeçalho, formatação e (só aqui) dados de exemplo.
      schema.textColumns.forEach(colIndex => {
        sheet.getRange(1, colIndex, 1000, 1).setNumberFormat('@');
      });

      const headerRange = sheet.getRange(1, 1, 1, schema.headers.length);
      headerRange.setValues([schema.headers]);
      headerRange
        .setBackground(SENAI_HEADER_BG)
        .setFontColor(SENAI_HEADER_FG)
        .setFontWeight('bold')
        .setHorizontalAlignment('left')
        .setVerticalAlignment('middle');
      sheet.setRowHeight(1, 32);
      sheet.setFrozenRows(1);

      // Dados de exemplo SOMENTE na criação: nunca misturam com registros reais.
      if (seedSamples && schema.rows.length > 0) {
        const dataRange = sheet.getRange(2, 1, schema.rows.length, schema.headers.length);
        dataRange.setValues(schema.rows);
        dataRange.setVerticalAlignment('middle');

        // Zebrado suave para facilitar leitura
        for (let r = 0; r < schema.rows.length; r++) {
          if (r % 2 === 1) {
            sheet.getRange(r + 2, 1, 1, schema.headers.length).setBackground(SENAI_ZEBRA_BG);
          }
        }
      }
      prepared.push(schema.name);
    } else if (headersMatch || headersMatchSemPendentes) {
      // Aba em uso com o cabeçalho esperado: só reaplica o visual, sem tocar nos dados.
      const headerRange = sheet.getRange(1, 1, 1, schema.headers.length);
      headerRange
        .setBackground(SENAI_HEADER_BG)
        .setFontColor(SENAI_HEADER_FG)
        .setFontWeight('bold')
        .setHorizontalAlignment('left')
        .setVerticalAlignment('middle');
      sheet.setRowHeight(1, 32);
      sheet.setFrozenRows(1);
      preserved.push(schema.name + ' (' + Math.max(sheet.getLastRow() - 1, 0) + ' linha(s))');
    } else {
      // Cabeçalho diferente do padrão: preserva a aba inteira e apenas avisa.
      preserved.push(schema.name + ' (cabeçalho diferente — não alterada)');
    }

    // Garante a coluna G em planilhas antigas, sem tocar nas linhas existentes.
    if (schema.name === 'Usuarios') ensurePendingColumn_(sheet);

    // Garante a coluna M (`Disciplina_ID`) em planilhas criadas antes das disciplinas.
    if (schema.name === 'Cursos_Aulas') ensureLessonDisciplineColumn_(sheet);
    if (schema.name === 'Cursos_Aulas') ensureLessonExtraVideosColumn_(sheet);

    // Ajusta largura automática das colunas com pequena folga
    for (let c = 1; c <= Math.max(schema.headers.length, lastColumn); c++) {
      sheet.autoResizeColumn(c);
      const w = sheet.getColumnWidth(c);
      sheet.setColumnWidth(c, Math.min(Math.max(w + 24, 110), 380));
    }
  });

  // Remove a aba padrão "Página1"/"Sheet1" apenas se ela estiver realmente vazia
  ['Página1', 'Sheet1'].forEach(defaultName => {
    const defaultSheet = ss.getSheetByName(defaultName);
    const isEmpty = defaultSheet && defaultSheet.getLastRow() === 0 && defaultSheet.getLastColumn() === 0;
    if (isEmpty && ss.getSheets().length > 1) {
      ss.deleteSheet(defaultSheet);
    }
  });

  // Posiciona na aba Usuarios (ignorado quando a planilha não está aberta na tela)
  try {
    ss.setActiveSheet(ss.getSheetByName('Usuarios'));
  } catch (e) {
    // Execução em projeto autônomo: não há planilha aberta para ativar.
  }

  const summary = [
    prepared.length ? 'Abas criadas/formatadas: ' + prepared.join(', ') : '',
    preserved.length ? 'Abas preservadas: ' + preserved.join(', ') : ''
  ].filter(Boolean).join('\n');

  try {
    SpreadsheetApp.getUi().alert(
      'Portal SENAI configurado!\n\n' +
      summary + '\n\n' +
      'Nenhum dado existente foi apagado: abas que já tinham registros foram mantidas.\n' +
      'Os dados de exemplo entram apenas em abas novas ou vazias — troque-os pelas\n' +
      'credenciais reais antes de divulgar o portal.\n\n' +
      'A aba Cursos já nasce com o catálogo de ' + CATALOGO_CURSOS.length + ' cursos.\n\n' +
      'Agora clique em: Implantar > Nova implantação > App da Web.'
    );
  } catch (e) {
    // Execução direta via editor Apps Script sem UI ativa
    Logger.log('Setup concluído. ' + summary);
  }
}

/**
 * CRIA A PLANILHA DO PORTAL no seu Drive, sem precisar criar uma planilha em branco.
 * Feita para rodar em projeto Apps Script AUTÔNOMO (script.google.com): cria a
 * planilha, guarda o ID nas propriedades do script (a API passa a encontrá-la sozinha)
 * e monta todas as abas com o catálogo de cursos.
 * Rode uma vez e copie a URL exibida em Execução > Registros.
 */
function criarPlanilhaDoPortal() {
  const ss = SpreadsheetApp.create('Portal dos Alunos — Gestão (Prof. Stepherson Fontoura)');

  PropertiesService.getScriptProperties().setProperty('PORTAL_SPREADSHEET_ID', ss.getId());
  PropertiesService.getScriptProperties().setProperty('PORTAL_SPREADSHEET_URL', ss.getUrl());

  setupPortalSENAI();

  const aviso =
    'Planilha criada no seu Drive!\n\n' +
    'URL: ' + ss.getUrl() + '\n\n' +
    'Ela já está vinculada a este projeto de script: a API (doPost) encontra a planilha\n' +
    'sem configuração extra. Agora publique em Implantar > Nova implantação > App da Web\n' +
    '(Executar como: Eu / Quem pode acessar: Qualquer pessoa) e cole a URL /exec em\n' +
    'APP_CONFIG.APPS_SCRIPT_URL no index.html.\n\n' +
    'Para ter o menu "Portal SENAI" dentro da planilha, cole este mesmo arquivo em\n' +
    'Extensões > Apps Script dela.\n\n' +
    'Gere os dados de acesso reais na aba Usuarios (os de exemplo são fictícios).';

  Logger.log(aviso);
  console.log(aviso);
  try {
    SpreadsheetApp.getUi().alert(aviso);
  } catch (e) {
    // Projeto autônomo não tem interface: a URL fica no registro de execução.
  }
}

/**
 * MENU 2: insere na aba `Cursos` os cursos do CATALOGO_CURSOS que ainda não
 * existem. É NÃO DESTRUTIVA: compara pelo ID e nunca altera nem apaga linhas
 * já cadastradas (inclusive as que o docente editou à mão).
 */
function inserirCatalogoCursos() {
  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Cursos');

  if (!sheet) {
    const msg = 'A aba "Cursos" ainda não existe.\n\n' +
      'Rode primeiro a função setupPortalSENAI (menu Portal SENAI > 1).';
    try {
      SpreadsheetApp.getUi().alert(msg);
    } catch (e) {
      Logger.log(msg);
    }
    return;
  }

  const lastRow = sheet.getLastRow();
  const idsExistentes = lastRow > 1
    ? sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues()
        .map(row => String(row[0] || '').trim().toLowerCase())
        .filter(Boolean)
    : [];

  const faltantes = catalogoCursosVitrineRows_().filter(
    linha => idsExistentes.indexOf(String(linha[0]).toLowerCase()) === -1
  );

  if (faltantes.length === 0) {
    try {
      SpreadsheetApp.getUi().alert('Catálogo já completo: os ' + CATALOGO_CURSOS.length + ' cursos estão na aba Cursos.');
    } catch (e) {
      Logger.log('Catálogo já completo.');
    }
    return;
  }

  const startRow = Math.max(lastRow + 1, 2);
  sheet.getRange(startRow, 1, faltantes.length, 1).setNumberFormat('@');
  sheet.getRange(startRow, 1, faltantes.length, CURSOS_HEADERS.length).setValues(faltantes);
  sheet.getRange(startRow, 1, faltantes.length, CURSOS_HEADERS.length).setVerticalAlignment('middle');

  const resumo = faltantes.length + ' curso(s) adicionados na aba Cursos (total ' +
    (idsExistentes.length + faltantes.length) + ' de ' + CATALOGO_CURSOS.length + ').';

  try {
    SpreadsheetApp.getUi().alert(
      'Catálogo atualizado!\n\n' + resumo + '\n\n' +
      'Ajuste Carga_Horaria, Inicio, Termino, Turno e Vagas de cada turma.\n' +
      'A vitrine do portal lê esta aba pelo Web App (ação listarCursos),\n' +
      'que já é publicado junto com a API — a planilha continua privada.\n' +
      'Se a implantação ainda não foi publicada, use: Implantar > Nova\n' +
      'implantação > App da Web e cole a URL /exec em\n' +
      'APP_CONFIG.APPS_SCRIPT_URL no index.html.'
    );
  } catch (e) {
    Logger.log('Catálogo atualizado. ' + resumo);
  }
}

/**
 * ============================================================================
 * API WEB APP (LGPD) — CONEXÃO DIRETA COM O index.html
 * ============================================================================
 */

/**
 * Endpoint GET simples para testar no navegador se a API está online.
 * Com ?action=cursos devolve a vitrine (mesma resposta do POST listarCursos),
 * o que permite conferir a leitura da aba `Cursos` sem sair do navegador.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'cursos') {
    return handleListCoursesAction_();
  }

  if (e && e.parameter && e.parameter.action === 'links') {
    return handleListLinksAction_();
  }

  if (e && e.parameter && e.parameter.action === 'galeria') {
    return handleListGalleryAction_();
  }

  return jsonResponse({
    ok: true,
    service: 'API Portal dos Alunos — Prof. Stepherson Fontoura (SENAI)',
    status: 'Online',
    timestamp: new Date().toISOString()
  });
}

/**
 * Endpoint POST principal.
 * Ações aceitas: `login`, `minhasNotas` (exige token), `listarNotas` (exige token docente),
 * `saveGrade` (exige token), `createGrade`, `updateGrade`, `deleteGrade` (exigem token docente),
 * `registrarPresenca` / `minhasPresencas` (exigem token do aluno) e `listarPresencas`
 * (exige token docente),
 * `logout`, `listarCursos`,
 * `listarLinks`, `listarGaleria`, `listAulas` (exige token), `addLesson` /
 * `listUsuarios` / `addUser` / `updateUser` / `deleteUser` /
 * `addLink` / `removeLink` /
 * `removerFoto` (exigem token docente), `publicarFoto` (exige token de aluno ou
 * professor) e `register` (auto-cadastro público do aluno).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Requisição vazia.' });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || 'login';

    if (action === 'login') {
      return handleLoginAction(payload);
    }

    if (action === 'saveGrade') {
      return handleSaveGradeAction(payload);
    }

    if (action === 'minhasNotas') {
      return handleMyGradesAction_(payload);
    }

    if (action === 'registrarPresenca') {
      return handleRegisterAttendanceAction_(payload);
    }

    if (action === 'minhasPresencas') {
      return handleMyAttendancesAction_(payload);
    }

    if (action === 'listarPresencas') {
      return handleListAttendancesAction_(payload);
    }

    if (action === 'listarNotas') {
      return handleListGradesAction_(payload);
    }

    if (action === 'createGrade') {
      return handleCreateGradeAction_(payload);
    }

    if (action === 'updateGrade') {
      return handleUpdateGradeAction_(payload);
    }

    if (action === 'deleteGrade') {
      return handleDeleteGradeAction_(payload);
    }

    if (action === 'logout') {
      return handleLogoutAction(payload);
    }

    if (action === 'listarCursos') {
      return handleListCoursesAction_();
    }

    if (action === 'listAulas') {
      return handleListLessonsAction_(payload);
    }

    if (action === 'addLesson') {
      return handleAddLessonAction_(payload);
    }

    if (action === 'updateLesson') {
      return handleUpdateLessonAction_(payload);
    }

    if (action === 'listarDisciplinas') {
      return handleListDisciplinasAction_(payload);
    }

    if (action === 'addDisciplina') {
      return handleAddDisciplinaAction_(payload);
    }

    if (action === 'updateDisciplina') {
      return handleUpdateDisciplinaAction_(payload);
    }

    if (action === 'deleteDisciplina') {
      return handleDeleteDisciplinaAction_(payload);
    }

    if (action === 'listUsuarios') {
      return handleListUsersAction_(payload);
    }

    if (action === 'addUser') {
      return handleAddUserAction_(payload);
    }

    if (action === 'register') {
      return handleRegisterAction_(payload);
    }

    if (action === 'updateUser') {
      return handleUpdateUserAction_(payload);
    }

    if (action === 'deleteUser') {
      return handleDeleteUserAction_(payload);
    }

    if (action === 'listarLinks') {
      return handleListLinksAction_();
    }

    if (action === 'addLink') {
      return handleAddLinkAction_(payload);
    }

    if (action === 'removeLink') {
      return handleRemoveLinkAction_(payload);
    }

    if (action === 'listarGaleria') {
      return handleListGalleryAction_();
    }

    if (action === 'publicarFoto') {
      return handlePublishPhotoAction_(payload);
    }

    if (action === 'removerFoto') {
      return handleRemovePhotoAction_(payload);
    }

    return jsonResponse({ ok: false, error: 'Ação não reconhecida: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Erro interno: ' + err.message });
  }
}

/**
 * Vitrine pública: devolve somente os cursos com Status = Ativo da aba `Cursos`.
 * A planilha continua privada — o Web App roda como o dono e expõe apenas as
 * colunas da vitrine, sem tocar em `Usuarios`, `Notas` ou `Sessoes`.
 */
function handleListCoursesAction_() {
  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Cursos');
  if (!sheet) {
    return jsonResponse({ ok: false, error: 'Aba Cursos não encontrada. Execute setupPortalSENAI().' });
  }

  const rows = sheet.getDataRange().getDisplayValues();
  if (rows.length < 2) return jsonResponse({ ok: true, cursos: [], total: 0 });

  const headers = rows[0].map(function (h) {
    return String(h || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_');
  });
  const col = function (keys) {
    return headers.findIndex(function (h) { return keys.some(function (k) { return h.indexOf(k) !== -1; }); });
  };

  const idx = {
    id: col(['id']),
    nome: col(['curso', 'nome', 'titulo']),
    carga: col(['carga']),
    inicio: col(['inicio']),
    termino: col(['termino', 'fim']),
    turno: col(['turno', 'horario']),
    vagas: col(['vagas']),
    preenchidas: col(['preench', 'inscrit']),
    status: col(['status', 'situacao'])
  };

  const texto = function (linha, posicao, padrao) {
    if (posicao < 0) return padrao;
    const valor = String(linha[posicao] == null ? '' : linha[posicao]).trim();
    return valor || padrao;
  };
  const numero = function (linha, posicao, padrao) {
    if (posicao < 0) return padrao;
    const valor = parseInt(String(linha[posicao] || '').replace(/\D/g, ''), 10);
    return isNaN(valor) ? padrao : valor;
  };

  const cursos = [];
  for (let i = 1; i < rows.length; i++) {
    const linha = rows[i];
    const status = texto(linha, idx.status, 'Ativo').toLowerCase();
    if (status !== 'ativo') continue;

    const nome = texto(linha, idx.nome, '');
    if (!nome) continue;

    cursos.push({
      id: texto(linha, idx.id, String(i)),
      nome: nome,
      carga: texto(linha, idx.carga, 'A definir'),
      inicio: texto(linha, idx.inicio, 'A definir'),
      termino: texto(linha, idx.termino, 'A definir'),
      turno: texto(linha, idx.turno, 'A definir'),
      vagas: numero(linha, idx.vagas, 30),
      preenchidas: numero(linha, idx.preenchidas, 0)
    });
  }

  return jsonResponse({ ok: true, cursos: cursos, total: cursos.length });
}

/**
 * Aba `Cursos_Aulas` — aulas cadastradas pelo docente, com os links das 5 seções
 * da sala de aula (slides, videoaula, áudio, apostila e Google Forms).
 * Exige sessão válida: o material da sala de aula não é público.
 */
function handleListLessonsAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }

  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Cursos_Aulas');
  if (!sheet) {
    return jsonResponse({ ok: false, error: 'Aba Cursos_Aulas não encontrada. Execute setupPortalSENAI().' });
  }

  // O aluno só recebe as aulas dos cursos liberados no cadastro; o professor
  // continua vendo a grade completa, que é a base do CMS.
  const isProfessor = session.role === 'professor';
  const acesso = isProfessor ? { todos: true, ids: [] } : studentCourseAccess_(ss, session.email);

  const rows = sheet.getDataRange().getDisplayValues();
  const aulas = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const cursoId = String(r[0] || '').trim();
    const titulo = String(r[5] || '').trim();
    if (!cursoId || !titulo) continue;
    if (!courseAllowedFor_(acesso, cursoId)) continue;

    const quiz = parseQuizColumn_(r[11]);
    aulas.push({
      cursoId: cursoId,
      curso: String(r[1] || '').trim(),
      area: String(r[2] || '').trim(),
      carga: String(r[3] || '').trim(),
      nrAula: String(r[4] || '').trim(),
      titulo: titulo,
      slides: String(r[6] || '').trim(),
      video: String(r[7] || '').trim(),
      audio: String(r[8] || '').trim(),
      pdf: String(r[9] || '').trim(),
      forms: String(r[10] || '').trim(),
      disciplinaId: String(r[12] || '').trim(),
      videosExtra: splitExtraVideos_(r[13]),
      quiz: isProfessor ? quiz : quizParaAluno_(quiz)
    });
  }

  return jsonResponse({ ok: true, aulas: aulas, total: aulas.length });
}

/**
 * Valida e normaliza um link recebido do CMS.
 */
function normalizeLink_(value, fieldLabel) {
  const link = String(value || '').trim();
  if (!link) return '';
  if (!/^https?:\/\//i.test(link)) {
    throw new Error('O link de ' + fieldLabel + ' precisa começar com http:// ou https://.');
  }
  return link;
}

/**
 * Cadastra uma aula na aba `Cursos_Aulas`, numerando automaticamente a próxima
 * aula do curso escolhido.
 */
function handleAddLessonAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode cadastrar aulas.'
    });
  }

  try {
    // Mantém o ID exatamente como está na aba `Cursos` (ex.: 15A) para a planilha
    // continuar consistente; a comparação com as linhas existentes é que ignora caixa.
    const cursoId = String(payload.cursoId || '').trim();
    const cursoIdKey = cursoId.toLowerCase();
    const titulo = String(payload.titulo || '').trim();
    if (!cursoIdKey || !titulo) {
      return jsonResponse({ ok: false, error: 'Informe o curso e o título da aula.' });
    }

    const links = {
      slides: normalizeLink_(payload.slides, 'slides'),
      video: normalizeLink_(payload.video, 'videoaula'),
      audio: normalizeLink_(payload.audio, 'áudio/podcast'),
      pdf: normalizeLink_(payload.pdf, 'apostila'),
      forms: normalizeLink_(payload.forms, 'Google Forms')
    };

    const quizJson = normalizeQuizForSheet_(payload.quiz);

    const ss = getPortalSpreadsheet_();
    let sheet = ss.getSheetByName('Cursos_Aulas');
    if (!sheet) {
      sheet = ss.insertSheet('Cursos_Aulas');
      sheet.appendRow([
        'Curso_ID', 'Nome_Curso', 'Area', 'Carga_Horaria', 'Nr_Aula',
        'Titulo_Aula', 'Link_Slides', 'Link_Video', 'Link_Audio', 'Link_PDF', 'Link_Forms', 'Quiz_JSON'
      ]);
    }

    // Garante a coluna Quiz_JSON também em planilhas criadas antes do quiz nativo.
    if (sheet.getMaxColumns() < 12) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), 12 - sheet.getMaxColumns());
    }
    if (!String(sheet.getRange(1, 12).getValue()).trim()) {
      sheet.getRange(1, 12).setValue('Quiz_JSON');
    }
    // Coluna M = disciplina da aula (aba `Disciplinas`).
    ensureLessonDisciplineColumn_(sheet);
    // Coluna N = vídeos complementares: a aula pode ter mais de um vídeo.
    ensureLessonExtraVideosColumn_(sheet);

    // A disciplina informada precisa existir e ser do curso da aula.
    const disciplinaId = resolveLessonDisciplineId_(ss, cursoIdKey, payload.disciplinaId);

    // Vídeos complementares (opcionais): vão para a célula N, um por linha.
    const videosExtra = normalizeExtraVideos_(payload.videosExtra);

    // Próximo número da aula dentro do curso (AULA 01, AULA 02, ...).
    const rows = sheet.getDataRange().getDisplayValues();
    let ultimoNumero = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toLowerCase() !== cursoIdKey) continue;
      const match = String(rows[i][4] || '').match(/(\d+)/);
      if (match) ultimoNumero = Math.max(ultimoNumero, parseInt(match[1], 10));
    }
    const nrAula = 'AULA ' + String(ultimoNumero + 1).padStart(2, '0');

    const aula = {
      cursoId: cursoId,
      curso: String(payload.curso || '').trim() || cursoId,
      area: String(payload.area || '').trim(),
      carga: String(payload.carga || '').trim(),
      nrAula: nrAula,
      titulo: titulo,
      slides: links.slides,
      video: links.video,
      audio: links.audio,
      pdf: links.pdf,
      forms: links.forms,
      disciplinaId: disciplinaId,
      videosExtra: videosExtra,
      quiz: parseQuizColumn_(quizJson)
    };

    sheet.appendRow([
      aula.cursoId, aula.curso, aula.area, aula.carga, aula.nrAula,
      aula.titulo, aula.slides, aula.video, aula.audio, aula.pdf, aula.forms, quizJson,
      aula.disciplinaId, aula.videosExtra.join('\n')
    ]);

    return jsonResponse({ ok: true, aula: aula });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Edita uma aula já cadastrada (somente professor) sem recriar a linha: serve
 * para acrescentar ou trocar os vídeos complementares, ajustar os links e a
 * disciplina de uma aula que o aluno já está vendo. O quiz só é regravado
 * quando o CMS manda questões novas; sem isso, o que está na planilha fica.
 */
function handleUpdateLessonAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode editar aulas.'
    });
  }

  try {
    const cursoId = String(payload.cursoId || '').trim();
    const cursoIdKey = cursoId.toLowerCase();
    // A aula é identificada pelo curso + número (AULA 02), que não muda na edição.
    const nrAula = String(payload.nrAula || '').trim();
    if (!cursoIdKey || !nrAula) {
      return jsonResponse({ ok: false, error: 'Informe o curso e a aula a editar.' });
    }

    const ss = getPortalSpreadsheet_();
    const sheet = ss.getSheetByName('Cursos_Aulas');
    if (!sheet || sheet.getLastRow() < 2) {
      return jsonResponse({ ok: false, error: 'Nenhuma aula cadastrada na planilha.' });
    }
    ensureLessonDisciplineColumn_(sheet);
    ensureLessonExtraVideosColumn_(sheet);

    const rows = sheet.getDataRange().getDisplayValues();
    let linha = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toLowerCase() !== cursoIdKey) continue;
      if (String(rows[i][4] || '').trim() !== nrAula) continue;
      linha = i + 1;
      break;
    }
    if (!linha) {
      return jsonResponse({ ok: false, error: 'Aula não encontrada na planilha. Atualize a lista de aulas.' });
    }

    const titulo = String(payload.titulo || '').trim();
    if (!titulo) {
      return jsonResponse({ ok: false, error: 'Informe o título da aula.' });
    }

    const links = {
      slides: normalizeLink_(payload.slides, 'slides'),
      video: normalizeLink_(payload.video, 'videoaula'),
      audio: normalizeLink_(payload.audio, 'áudio/podcast'),
      pdf: normalizeLink_(payload.pdf, 'apostila'),
      forms: normalizeLink_(payload.forms, 'Google Forms')
    };

    const disciplinaId = resolveLessonDisciplineId_(ss, cursoIdKey, payload.disciplinaId);

    // Vídeos complementares: a lista nova substitui a anterior (inclui esvaziar).
    const videosExtra = normalizeExtraVideos_(payload.videosExtra);

    const temQuizNovo = payload.quiz !== undefined && payload.quiz !== null;
    const quizJson = temQuizNovo ? normalizeQuizForSheet_(payload.quiz) : String(rows[linha - 1][11] || '');

    // F..N: título, links, quiz, disciplina e vídeos complementares.
    sheet.getRange(linha, 6, 1, 9).setValues([[
      titulo, links.slides, links.video, links.audio, links.pdf, links.forms,
      quizJson, disciplinaId, videosExtra.join('\n')
    ]]);

    return jsonResponse({
      ok: true,
      aula: {
        cursoId: String(rows[linha - 1][0] || '').trim() || cursoId,
        curso: String(rows[linha - 1][1] || '').trim(),
        area: String(rows[linha - 1][2] || '').trim(),
        carga: String(rows[linha - 1][3] || '').trim(),
        nrAula: nrAula,
        titulo: titulo,
        slides: links.slides,
        video: links.video,
        audio: links.audio,
        pdf: links.pdf,
        forms: links.forms,
        disciplinaId: disciplinaId,
        videosExtra: videosExtra,
        quiz: parseQuizColumn_(quizJson)
      }
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}
/**
 * ============================================================================
 * DISCIPLINAS (aba `Disciplinas`)
 * ============================================================================
 * Modelo: curso → disciplinas → aulas. A disciplina pertence ao CURSO, nunca a
 * uma turma: turma é uma instância do curso, então toda nova turma do mesmo
 * curso herda a grade já cadastrada. Quando o curso se repete no ano letivo com
 * outro código de turma, nada precisa ser recadastrado.
 * Cada aula aponta para uma disciplina pela coluna M de `Cursos_Aulas`, e é
 * esse vínculo que a sala de aula do aluno mostra como “disciplina em curso”.
 */
const DISCIPLINAS_HEADERS = ['ID', 'Curso_ID', 'Nome_Curso', 'Disciplina', 'Carga_Horaria', 'Ordem'];

/**
 * Migração do layout antigo da aba `Disciplinas`, que tinha a coluna `Turma` (D):
 * a disciplina pertence ao CURSO, não à turma, então a coluna é removida para que
 * nenhum vínculo antigo continue prendendo a disciplina a uma turma que já passou.
 * Roda sozinha na primeira leitura da aba (inclusive pela API publicada).
 */
function ensureDisciplinasLayout_(sheet) {
  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  if (lastColumn < 4) return sheet;
  const headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0]
    .map(function (h) { return String(h).trim(); });
  if (headers[3] !== 'Turma') return sheet;
  sheet.deleteColumn(4);
  return sheet;
}

/**
 * Devolve a aba `Disciplinas`, criando-a (com cabeçalho) quando ainda não existe.
 * Assim a API funciona mesmo antes de rodar setupPortalSENAI() de novo.
 */
function getDisciplinasSheet_(ss) {
  let sheet = ss.getSheetByName('Disciplinas');
  if (sheet) return ensureDisciplinasLayout_(sheet);

  sheet = ss.insertSheet('Disciplinas');
  const headerRange = sheet.getRange(1, 1, 1, DISCIPLINAS_HEADERS.length);
  headerRange.setValues([DISCIPLINAS_HEADERS]);
  headerRange
    .setBackground(SENAI_HEADER_BG)
    .setFontColor(SENAI_HEADER_FG)
    .setFontWeight('bold')
    .setHorizontalAlignment('left');
  sheet.setFrozenRows(1);
  return sheet;
}

/**
 * Coluna M da aba `Cursos_Aulas` (`Disciplina_ID`): criada sem tocar nas aulas
 * que já existem, que ficam sem disciplina até serem vinculadas no CMS.
 */
function ensureLessonDisciplineColumn_(sheet) {
  const coluna = 13;
  if (sheet.getMaxColumns() < coluna) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), coluna - sheet.getMaxColumns());
  }
  const cell = sheet.getRange(1, coluna);
  if (String(cell.getValue()).trim() !== 'Disciplina_ID') {
    cell.setValue('Disciplina_ID');
    cell.setFontWeight('bold');
  }
}

/**
 * Coluna N da aba `Cursos_Aulas` (`Videos_Extra`): uma aula pode ter mais de um
 * vídeo, então os complementares ficam ao lado da videoaula principal — um link
 * por linha dentro da célula — e a sala do aluno os mostra como 02.1, 02.2...
 */
function ensureLessonExtraVideosColumn_(sheet) {
  const coluna = 14;
  if (sheet.getMaxColumns() < coluna) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), coluna - sheet.getMaxColumns());
  }
  const cell = sheet.getRange(1, coluna);
  if (String(cell.getValue()).trim() !== 'Videos_Extra') {
    cell.setValue('Videos_Extra');
    cell.setFontWeight('bold');
  }
}

const MAX_EXTRA_VIDEOS = 6;

/**
 * Lê os vídeos complementares enviados pelo CMS (lista ou texto com um link por
 * linha) e devolve só links válidos, sem repetição e no máximo 6 por aula.
 */
function normalizeExtraVideos_(value) {
  let lista = [];
  if (Array.isArray(value)) {
    lista = value;
  } else if (value != null && String(value).trim()) {
    lista = String(value).split(/[\r\n,;]+/);
  }

  const vistos = {};
  const links = [];
  for (let i = 0; i < lista.length; i++) {
    if (links.length >= MAX_EXTRA_VIDEOS) break;
    const link = normalizeLink_(lista[i], 'vídeo complementar');
    const chave = link.toLowerCase();
    if (!link || vistos[chave]) continue;
    vistos[chave] = true;
    links.push(link);
  }
  return links;
}

/** Célula `Videos_Extra` → lista de links (ignora linhas em branco e lixo). */
function splitExtraVideos_(value) {
  return String(value || '')
    .split(/[\r\n,;]+/)
    .map(function (link) { return String(link || '').trim(); })
    .filter(function (link) { return /^https?:\/\//i.test(link); });
}
/**
 * Valida a disciplina escolhida para uma aula: precisa existir na aba
 * `Disciplinas` e pertencer ao curso da aula. Vazio é aceito (aula sem
 * disciplina), mas um ID desconhecido não entra na planilha.
 */
function resolveLessonDisciplineId_(ss, cursoIdKey, value) {
  const id = String(value || '').trim();
  if (!id) return '';

  const sheet = getDisciplinasSheet_(ss);
  const rows = sheet.getDataRange().getDisplayValues();
  for (let i = 1; i < rows.length; i++) {
    const rowId = String(rows[i][0] || '').trim();
    if (!rowId || rowId.toLowerCase() !== id.toLowerCase()) continue;
    if (!sameCourseId_(rows[i][1], cursoIdKey)) {
      throw new Error('A disciplina escolhida pertence a outro curso.');
    }
    return rowId;
  }
  throw new Error('Disciplina não encontrada. Atualize a lista de disciplinas do curso.');
}

/**
 * Normaliza e valida os campos de uma disciplina recebidos do CMS.
 * O nome do curso vem do catálogo da aba `Cursos` (fonte da verdade).
 */
function normalizeDisciplinaPayload_(payload) {
  const cursoId = String(payload.cursoId || '').trim();
  const nome = String(payload.nome || payload.disciplina || '').trim().replace(/\s+/g, ' ');
  const carga = String(payload.carga || '').trim();
  const ordemLida = parseInt(String(payload.ordem == null ? '' : payload.ordem).replace(/[^\d]/g, ''), 10);

  if (!cursoId) throw new Error('Informe o curso da disciplina.');
  if (!nome) throw new Error('Informe o nome da disciplina.');
  if (nome.length > 120) throw new Error('O nome da disciplina deve ter até 120 caracteres.');

  const catalogo = courseCatalogRows_(getPortalSpreadsheet_());
  const encontrado = catalogo.find(function (c) { return sameCourseId_(c.id, cursoId); });

  return {
    cursoId: encontrado ? encontrado.id : cursoId,
    curso: encontrado ? encontrado.nome : String(payload.curso || cursoId).trim(),
    nome: nome,
    carga: carga,
    ordem: isNaN(ordemLida) ? 0 : ordemLida
  };
}

/**
 * Lista as disciplinas (exige sessão). O aluno só recebe as disciplinas dos
 * cursos liberados no cadastro; o professor recebe a grade completa.
 */
function handleListDisciplinasAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }

  const ss = getPortalSpreadsheet_();
  const sheet = getDisciplinasSheet_(ss);
  const isProfessor = session.role === 'professor';
  const acesso = isProfessor ? { todos: true, ids: [] } : studentCourseAccess_(ss, session.email);

  const rows = sheet.getDataRange().getDisplayValues();
  const disciplinas = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const id = String(r[0] || '').trim();
    const cursoId = String(r[1] || '').trim();
    const nome = String(r[3] || '').trim();
    if (!id || !cursoId || !nome) continue;
    if (!courseAllowedFor_(acesso, cursoId)) continue;

    const ordem = parseInt(String(r[5] || '').replace(/[^\d]/g, ''), 10);
    disciplinas.push({
      id: id,
      cursoId: cursoId,
      curso: String(r[2] || '').trim(),
      nome: nome,
      carga: String(r[4] || '').trim(),
      ordem: isNaN(ordem) ? 0 : ordem
    });
  }

  return jsonResponse({ ok: true, disciplinas: disciplinas, total: disciplinas.length });
}

/**
 * Cadastra uma disciplina (somente professor). O mesmo nome não entra duas
 * vezes na grade do curso (a turma não faz parte do cadastro).
 */
function handleAddDisciplinaAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor autenticado pode cadastrar disciplinas.' });
  }

  try {
    const dados = normalizeDisciplinaPayload_(payload);
    const ss = getPortalSpreadsheet_();
    const sheet = getDisciplinasSheet_(ss);
    const rows = sheet.getDataRange().getDisplayValues();

    let maiorOrdem = 0;
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (sameCourseId_(r[1], dados.cursoId)) {
        const ordem = parseInt(String(r[5] || '').replace(/[^\d]/g, ''), 10);
        if (!isNaN(ordem)) maiorOrdem = Math.max(maiorOrdem, ordem);
      }
      // A disciplina pertence ao curso: o mesmo nome não entra duas vezes na
      // grade, independentemente da turma (que não faz parte do cadastro).
      if (sameCourseId_(r[1], dados.cursoId)
        && normalizeCourseText_(r[3]) === normalizeCourseText_(dados.nome)) {
        return jsonResponse({ ok: false, error: 'Esta disciplina já está cadastrada neste curso.' });
      }
    }

    if (!dados.ordem) dados.ordem = maiorOrdem + 1;

    const id = 'd_' + Date.now().toString(36) + '_' + Utilities.getUuid().slice(0, 4);
    sheet.appendRow([id, dados.cursoId, dados.curso, dados.nome, dados.carga, dados.ordem]);

    return jsonResponse({
      ok: true,
      disciplina: {
        id: id, cursoId: dados.cursoId, curso: dados.curso,
        nome: dados.nome, carga: dados.carga, ordem: dados.ordem
      }
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * A disciplina tem aulas vinculadas na coluna M de `Cursos_Aulas`?
 * Usado para não mover uma disciplina de curso deixando as aulas órfãs da grade.
 */
function disciplinaTemAulas_(ss, id) {
  const aulas = ss.getSheetByName('Cursos_Aulas');
  if (!aulas || aulas.getLastRow() < 2 || aulas.getMaxColumns() < 13) return false;
  const valores = aulas.getRange(2, 13, aulas.getLastRow() - 1, 1).getValues();
  return valores.some(function (linhaAula) {
    return String(linhaAula[0] || '').trim() === id;
  });
}

/**
 * Edita uma disciplina já cadastrada (somente professor).
 */
function handleUpdateDisciplinaAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor autenticado pode editar disciplinas.' });
  }

  try {
    const id = String(payload.id || '').trim();
    if (!id) return jsonResponse({ ok: false, error: 'Informe a disciplina a editar.' });

    const dados = normalizeDisciplinaPayload_(payload);
    const ss = getPortalSpreadsheet_();
    const sheet = getDisciplinasSheet_(ss);
    const rows = sheet.getDataRange().getDisplayValues();

    let linha = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === id) { linha = i + 1; break; }
    }
    if (!linha) {
      return jsonResponse({ ok: false, error: 'Disciplina não encontrada. Atualize a lista e tente novamente.' });
    }

    // O nome não pode repetir a grade do mesmo curso (a turma não entra na conta).
    for (let i = 1; i < rows.length; i++) {
      if (i === linha - 1) continue;
      if (sameCourseId_(rows[i][1], dados.cursoId)
        && normalizeCourseText_(rows[i][3]) === normalizeCourseText_(dados.nome)) {
        return jsonResponse({ ok: false, error: 'Esta disciplina já está cadastrada neste curso.' });
      }
    }

    // Trocar a disciplina de curso deixaria as aulas do curso antigo apontando
    // para a grade errada: o professor desvincula antes de mover.
    if (!sameCourseId_(rows[linha - 1][1], dados.cursoId) && disciplinaTemAulas_(ss, id)) {
      return jsonResponse({
        ok: false,
        error: 'Esta disciplina está vinculada a aulas do curso atual. Desvincule as aulas antes de mudar a disciplina de curso.'
      });
    }

    // Sem ordem informada, mantém a que já estava gravada.
    if (!dados.ordem) {
      const atual = parseInt(String(rows[linha - 1][5] || '').replace(/[^\d]/g, ''), 10);
      dados.ordem = isNaN(atual) ? 0 : atual;
    }

    sheet.getRange(linha, 2, 1, 5).setValues([[
      dados.cursoId, dados.curso, dados.nome, dados.carga, dados.ordem
    ]]);

    return jsonResponse({
      ok: true,
      disciplina: {
        id: id, cursoId: dados.cursoId, curso: dados.curso,
        nome: dados.nome, carga: dados.carga, ordem: dados.ordem
      }
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Exclui uma disciplina e desvincula as aulas que apontavam para ela — a aula
 * continua cadastrada, apenas volta a ficar “sem disciplina”.
 */
function handleDeleteDisciplinaAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor autenticado pode excluir disciplinas.' });
  }

  try {
    const id = String(payload.id || '').trim();
    if (!id) return jsonResponse({ ok: false, error: 'Informe a disciplina a excluir.' });

    const ss = getPortalSpreadsheet_();
    const sheet = getDisciplinasSheet_(ss);
    const rows = sheet.getDataRange().getDisplayValues();

    let linha = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === id) { linha = i + 1; break; }
    }
    if (!linha) {
      return jsonResponse({ ok: false, error: 'Disciplina não encontrada. Atualize a lista e tente novamente.' });
    }

    sheet.deleteRow(linha);

    // Desvincula as aulas: sem isso elas apontariam para um ID que não existe mais.
    const aulas = ss.getSheetByName('Cursos_Aulas');
    if (aulas && aulas.getLastRow() > 1 && aulas.getMaxColumns() >= 13) {
      const range = aulas.getRange(2, 13, aulas.getLastRow() - 1, 1);
      const valores = range.getValues();
      let mudou = false;
      valores.forEach(function (linhaAula) {
        if (String(linhaAula[0] || '').trim() === id) { linhaAula[0] = ''; mudou = true; }
      });
      if (mudou) range.setValues(valores);
    }

    return jsonResponse({ ok: true, removed: id });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Valida o quiz nativo recebido do CMS e devolve a versão enxuta em JSON para a
 * coluna `Quiz_JSON` da aba Cursos_Aulas. O HTML/Apps Script é interpretado no
 * navegador; aqui só entram questões já estruturadas.
 */
function normalizeQuizForSheet_(value) {
  var raw = value;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch (err) {
      throw new Error('Quiz inválido: não foi possível ler a lista de questões.');
    }
  }
  if (!raw) return '';
  if (!Array.isArray(raw)) throw new Error('Quiz inválido: envie uma lista de questões.');
  if (!raw.length) return '';
  if (raw.length > 40) throw new Error('Quiz inválido: máximo de 40 questões por aula.');

  var letras = 'ABCDEFGH';
  var quiz = raw.map(function (item, idx) {
    var numero = idx + 1;
    if (!item || typeof item !== 'object') throw new Error('Questão ' + numero + ': formato inválido.');

    var q = String(item.q == null ? '' : item.q).trim();
    var opts = Array.isArray(item.opts) ? item.opts.map(function (o) {
      return String(o == null ? '' : o).trim();
    }) : [];
    var ans = item.ans;
    if (typeof ans === 'string') {
      var posicaoLetra = letras.indexOf(ans.trim().toUpperCase());
      ans = posicaoLetra >= 0 && posicaoLetra < opts.length
        ? posicaoLetra
        : opts.map(function (o) { return o.toLowerCase(); }).indexOf(ans.trim().toLowerCase());
    }
    ans = Number(ans);

    if (!q) throw new Error('Questão ' + numero + ': falta o enunciado.');
    if (opts.length < 2 || opts.length > 8) throw new Error('Questão ' + numero + ': use de 2 a 8 alternativas.');
    if (!isFinite(ans) || ans < 0 || ans >= opts.length) {
      throw new Error('Questão ' + numero + ': o gabarito não corresponde a uma alternativa.');
    }

    var comentarios = Array.isArray(item.optComments) ? item.optComments : [];
    return {
      q: q.slice(0, 1200),
      opts: opts.map(function (o) { return o.slice(0, 600); }),
      ans: ans,
      comment: String(item.comment == null ? '' : item.comment).trim().slice(0, 1200),
      optComments: opts.map(function (_, i) {
        return String(comentarios[i] == null ? '' : comentarios[i]).trim().slice(0, 600);
      })
    };
  });

  var json = JSON.stringify(quiz);
  if (json.length > 45000) {
    throw new Error('Quiz muito grande para a planilha: reduza os comentários ou divida em duas aulas.');
  }
  return json;
}

/** Lê a coluna Quiz_JSON de uma aula sem quebrar quando a célula está vazia. */
function parseQuizColumn_(value) {
  var texto = String(value == null ? '' : value).trim();
  if (!texto) return [];
  try {
    var parsed = JSON.parse(texto);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

/**
 * Lista os alunos da aba `Usuarios` (somente para o professor autenticado).
 * Nunca devolve a senha docente; o CPF completo só circula dentro do CMS docente.
 */
function handleListUsersAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor pode listar alunos.' });
  }

  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Usuarios');
  if (!sheet) {
    return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
  }

  const rows = sheet.getDataRange().getDisplayValues();
  const usuarios = [];

  for (let i = 1; i < rows.length; i++) {
    const email = String(rows[i][0] || '').trim().toLowerCase();
    const role = String(rows[i][3] || '').trim().toLowerCase();
    if (!email || role !== 'aluno') continue;

    const cursosRaw = String(rows[i][5] || '').trim();
    usuarios.push({
      email: email,
      cpf: String(rows[i][1] || '').replace(/\D/g, ''),
      nome: String(rows[i][2] || '').trim(),
      turma: String(rows[i][4] || '').trim(),
      cursos: cursosRaw.toUpperCase() === 'TODOS'
        ? ['TODOS']
        : cursosRaw.split(',').map(function (c) { return c.trim(); }).filter(Boolean),
      pendentes: parseCourseIds_(rows[i][6])
    });
  }

  return jsonResponse({ ok: true, usuarios: usuarios, total: usuarios.length });
}

/**
 * Cadastra um aluno na aba `Usuarios` (somente professor autenticado).
 * O CPF é gravado como texto para nunca perder o zero à esquerda.
 */
function handleAddUserAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor pode cadastrar alunos.' });
  }

  const email = String(payload.email || '').trim().toLowerCase();
  const nome = String(payload.nome || '').trim();
  const cpf = String(payload.cpf || '').replace(/\D/g, '');
  const turma = String(payload.turma || '').trim();
  const cursos = Array.isArray(payload.cursos)
    ? payload.cursos.map(function (c) { return String(c || '').trim(); }).filter(Boolean)
    : String(payload.cursos || '').split(',').map(function (c) { return c.trim(); }).filter(Boolean);

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return jsonResponse({ ok: false, error: 'Informe um e-mail válido para o aluno.' });
  }
  if (!nome) return jsonResponse({ ok: false, error: 'Informe o nome completo do aluno.' });
  if (cpf.length !== 11) return jsonResponse({ ok: false, error: 'O CPF precisa ter 11 dígitos.' });
  if (!turma) return jsonResponse({ ok: false, error: 'Informe a turma do aluno.' });
  if (!cursos.length) return jsonResponse({ ok: false, error: 'Selecione pelo menos um curso liberado.' });

  // Dois salvamentos simultâneos não podem ler a mesma linha e gravar um por
  // cima do outro: a trava do script serializa as gravações na planilha.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const ss = getPortalSpreadsheet_();
    const sheet = ss.getSheetByName('Usuarios');
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
    }

    ensurePendingColumn_(sheet);

    const rows = sheet.getDataRange().getDisplayValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toLowerCase() !== email) continue;

      const perfil = String(rows[i][3] || '').trim().toLowerCase();
      if (perfil && perfil !== 'aluno') {
        return jsonResponse({ ok: false, error: 'Este e-mail pertence a um professor e não pode ser matriculado como aluno.' });
      }

      // O mesmo aluno pode cursar várias formações: em vez de recusar o e-mail,
      // somamos os novos cursos à matrícula que já existe na planilha.
      const atuais = parseCourseIds_(rows[i][5]);
      const uniao = mergeCourseIds_(atuais, cursos);
      const cpfFinal = String(rows[i][1] || '').replace(/\D/g, '') || cpf;
      const nomeFinal = String(rows[i][2] || '').trim() || nome;
      const turmaFinal = String(rows[i][4] || '').trim() || turma;

      // Cadastro feito pelo professor já nasce liberado: zera o pedido pendente.
      const rangeExistente = sheet.getRange(i + 1, 1, 1, PENDING_COURSES_COLUMN);
      rangeExistente.setNumberFormat('@');
      rangeExistente.setValues([[email, cpfFinal, nomeFinal, 'aluno', turmaFinal, uniao.join(','), '']]);

      return jsonResponse({
        ok: true,
        updated: true,
        user: { role: 'aluno', name: nomeFinal, email: email, cpf: cpfFinal, turma: turmaFinal, courses: uniao }
      });
    }

    const novaLinha = sheet.getLastRow() + 1;
    const range = sheet.getRange(novaLinha, 1, 1, PENDING_COURSES_COLUMN);
    range.setNumberFormat('@');
    range.setValues([[email, cpf, nome, 'aluno', turma, mergeCourseIds_([], cursos).join(','), '']]);

    return jsonResponse({
      ok: true,
      created: true,
      user: { role: 'aluno', name: nome, email: email, cpf: cpf, turma: turma, courses: mergeCourseIds_([], cursos) }
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Converte a coluna `Cursos_Liberados` ("01, 15A") em uma lista limpa.
 */
function parseCourseIds_(value) {
  return String(value == null ? '' : value)
    .split(',')
    .map(function (c) { return String(c || '').trim(); })
    .filter(Boolean);
}

/**
 * Coluna G da aba `Usuarios`: cursos que o aluno pediu no auto-cadastro e ainda
 * não foram liberados pelo professor. A coluna é criada automaticamente na
 * primeira vez que o portal precisa dela, sem mexer nas colunas existentes.
 */
const PENDING_COURSES_COLUMN = 7;

function ensurePendingColumn_(sheet) {
  const header = sheet.getRange(1, PENDING_COURSES_COLUMN).getValue();
  if (String(header || '').trim() !== 'Cursos_Pendentes') {
    const cell = sheet.getRange(1, PENDING_COURSES_COLUMN);
    cell.setValue('Cursos_Pendentes');
    cell.setFontWeight('bold');
  }
}

/**
 * Soma cursos sem duplicar (comparação sem caixa) e preserva a grafia original
 * de cada ID, para o vínculo continuar batendo com a aba `Cursos`.
 */
function mergeCourseIds_(current, extra) {
  const atuais = parseCourseIds_(current);
  const novos = parseCourseIds_(extra);
  if (atuais.concat(novos).some(function (id) { return id.toUpperCase() === 'TODOS'; })) {
    return ['TODOS'];
  }

  const out = [];
  const vistos = {};
  atuais.concat(novos).forEach(function (id) {
    const key = id.toLowerCase();
    if (vistos[key]) return;
    vistos[key] = true;
    out.push(id);
  });
  return out;
}

/**
 * Auto-cadastro público do aluno (ação `register`).
 * O aluno informa nome, CPF, e-mail e curso; se o e-mail já existir com o mesmo
 * CPF, o pedido é somado ao cadastro em vez de criar um cadastro duplicado.
 * O pedido NÃO libera o curso: ele fica na coluna `Cursos_Pendentes` até o
 * professor aprovar no CMS (ação `updateUser`).
 * Nunca aceita e-mail de professor nem curso que não exista na aba `Cursos`.
 */
function handleRegisterAction_(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  const nome = String(payload.nome || '').trim().replace(/\s+/g, ' ');
  const cpf = String(payload.cpf || '').replace(/\D/g, '');
  const turma = String(payload.turma || '').trim();
  const cursoId = String(payload.cursoId || payload.curso || '').trim();

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return jsonResponse({ ok: false, error: 'Informe um e-mail válido.' });
  }
  if (nome.length < 5 || nome.indexOf(' ') === -1) {
    return jsonResponse({ ok: false, error: 'Informe o nome completo (nome e sobrenome).' });
  }
  if (cpf.length !== 11) {
    return jsonResponse({ ok: false, error: 'O CPF precisa ter 11 dígitos.' });
  }
  if (!cursoId) {
    return jsonResponse({ ok: false, error: 'Selecione o curso de interesse.' });
  }

  // Limite simples por e-mail: evita cadastros repetidos em sequência.
  const rateKey = 'self_register_' + hashToken_(email).slice(0, 24);
  const cache = CacheService.getScriptCache();
  const tentativas = Number(cache.get(rateKey)) || 0;
  if (tentativas >= 10) {
    return jsonResponse({ ok: false, error: 'Muitas tentativas de cadastro para este e-mail. Aguarde alguns minutos.' });
  }
  cache.put(rateKey, String(tentativas + 1), 600);

  // Dois salvamentos simultâneos não podem ler a mesma linha e gravar um por
  // cima do outro: a trava do script serializa as gravações na planilha.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const ss = getPortalSpreadsheet_();

    // O curso precisa existir na aba `Cursos` (mesma base usada pelo CMS).
    const sheetCursos = ss.getSheetByName('Cursos');
    if (!sheetCursos) {
      return jsonResponse({ ok: false, error: 'Aba Cursos não encontrada. Execute setupPortalSENAI().' });
    }
    let cursoOficial = '';
    const cRows = sheetCursos.getDataRange().getDisplayValues();
    for (let i = 1; i < cRows.length; i++) {
      if (String(cRows[i][0] || '').trim().toLowerCase() === cursoId.toLowerCase()) {
        cursoOficial = String(cRows[i][0] || '').trim();
        break;
      }
    }
    if (!cursoOficial) {
      return jsonResponse({ ok: false, error: 'Curso não encontrado na planilha. Atualize a página e escolha novamente.' });
    }

    const sheet = ss.getSheetByName('Usuarios');
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
    }

    ensurePendingColumn_(sheet);

    const rows = sheet.getDataRange().getDisplayValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toLowerCase() !== email) continue;

      const perfil = String(rows[i][3] || '').trim().toLowerCase();
      if (perfil === 'professor') {
        return jsonResponse({ ok: false, error: 'Este e-mail é de professor e não pode ser cadastrado como aluno.' });
      }

      const cpfCadastrado = String(rows[i][1] || '').replace(/\D/g, '');
      if (cpfCadastrado && cpfCadastrado !== cpf) {
        return jsonResponse({
          ok: false,
          error: 'Já existe um cadastro com este e-mail. Informe o mesmo CPF usado no primeiro cadastro.'
        });
      }

      const liberados = parseCourseIds_(rows[i][5]);
      const pendentes = parseCourseIds_(rows[i][6]);
      const nomeFinal = String(rows[i][2] || '').trim() || nome;
      const turmaFinal = String(rows[i][4] || '').trim() || turma || 'A definir';
      const jaLiberado = liberados.some(function (id) {
        return String(id).toLowerCase() === cursoOficial.toLowerCase();
      });

      // Já tem o curso: não cria pedido repetido, só avisa o aluno.
      if (jaLiberado) {
        return jsonResponse({
          ok: true,
          pending: false,
          jaLiberado: true,
          curso: cursoOficial,
          user: { role: 'aluno', name: nomeFinal, email: email, cpf: cpfCadastrado || cpf, turma: turmaFinal, courses: liberados, pending: pendentes }
        });
      }

      const novosPendentes = mergeCourseIds_(pendentes, [cursoOficial]);
      const range = sheet.getRange(i + 1, 1, 1, PENDING_COURSES_COLUMN);
      range.setNumberFormat('@');
      range.setValues([[email, cpfCadastrado || cpf, nomeFinal, 'aluno', turmaFinal, liberados.join(','), novosPendentes.join(',')]]);

      return jsonResponse({
        ok: true,
        created: false,
        updated: true,
        pending: true,
        jaLiberado: false,
        curso: cursoOficial,
        user: { role: 'aluno', name: nomeFinal, email: email, cpf: cpfCadastrado || cpf, turma: turmaFinal, courses: liberados, pending: novosPendentes }
      });
    }

    // Aluno novo: entra na planilha com o curso apenas como PEDIDO (coluna F vazia).
    const novaLinha = sheet.getLastRow() + 1;
    const range = sheet.getRange(novaLinha, 1, 1, PENDING_COURSES_COLUMN);
    range.setNumberFormat('@');
    range.setValues([[email, cpf, nome, 'aluno', turma || 'A definir', '', cursoOficial]]);

    return jsonResponse({
      ok: true,
      created: true,
      updated: false,
      pending: true,
      jaLiberado: false,
      curso: cursoOficial,
      user: { role: 'aluno', name: nome, email: email, cpf: cpf, turma: turma || 'A definir', courses: [], pending: [cursoOficial] }
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Edita o cadastro de um aluno já matriculado (ação `updateUser`).
 * É o corretivo do CMS: turma errada, curso escolhido por engano, nome/CPF/e-mail
 * digitados errado. O professor salva tudo de uma vez, sem exigir um novo pedido
 * de matrícula do aluno. Quando o e-mail muda, as notas e as presenças do aluno
 * acompanham a troca para ele não perder o próprio histórico.
 */
function handleUpdateUserAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor pode editar o cadastro dos alunos.' });
  }

  const emailAtual = String(payload.email || '').trim().toLowerCase();
  const emailNovo = String(payload.novoEmail || '').trim().toLowerCase();
  const nome = String(payload.nome || '').trim().replace(/\s+/g, ' ');
  const cpf = String(payload.cpf || '').replace(/\D/g, '');
  const turma = String(payload.turma || '').trim();
  const lista = Array.isArray(payload.cursos) ? payload.cursos : parseCourseIds_(payload.cursos);
  const cursos = mergeCourseIds_([], lista);
  // Zero curso é aceito: é assim que o professor corrige só a turma de um aluno
  // que ainda não teve nenhum curso liberado. Se a chave `cursos` não vier no
  // envio, os vínculos atuais são mantidos em vez de apagados.
  const cursosInformados = payload.cursos !== undefined && payload.cursos !== null;

  if (!emailAtual) return jsonResponse({ ok: false, error: 'Informe o aluno.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailNovo)) {
    return jsonResponse({ ok: false, error: 'Informe um e-mail válido para o aluno.' });
  }
  if (!nome) return jsonResponse({ ok: false, error: 'Informe o nome completo do aluno.' });
  if (cpf.length !== 11) return jsonResponse({ ok: false, error: 'O CPF precisa ter 11 dígitos.' });
  if (!turma) return jsonResponse({ ok: false, error: 'Informe a turma do aluno.' });

  // Dois salvamentos simultâneos não podem ler a mesma linha e gravar um por
  // cima do outro: a trava do script serializa as gravações na planilha.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const ss = getPortalSpreadsheet_();
    const sheet = ss.getSheetByName('Usuarios');
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
    }

    ensurePendingColumn_(sheet);

    const rows = sheet.getDataRange().getDisplayValues();
    let linha = -1;
    for (let i = 1; i < rows.length; i++) {
      const emailLinha = String(rows[i][0] || '').trim().toLowerCase();
      if (emailLinha === emailAtual) {
        if (String(rows[i][3] || '').trim().toLowerCase() !== 'aluno') {
          return jsonResponse({ ok: false, error: 'Este e-mail não pertence a um aluno.' });
        }
        linha = i;
      } else if (emailLinha === emailNovo) {
        return jsonResponse({ ok: false, error: 'Já existe outro cadastro com este e-mail.' });
      }
    }

    if (linha < 0) {
      return jsonResponse({ ok: false, error: 'Aluno não encontrado na planilha. Atualize a lista e tente novamente.' });
    }

    // A gravação mantém o CPF como texto (zero à esquerda) e limpa o pedido
    // pendente: cadastro salvo pelo professor já nasce liberado.
    const cursosFinais = cursosInformados ? cursos : parseCourseIds_(rows[linha][5]);
    const range = sheet.getRange(linha + 1, 1, 1, PENDING_COURSES_COLUMN);
    range.setNumberFormat('@');
    range.setValues([[emailNovo, cpf, nome, 'aluno', turma, cursosFinais.join(','), '']]);

    if (emailNovo !== emailAtual) {
      renameEmailInSheet_(ss, NOTAS_SHEET, 1, emailAtual, emailNovo);
      renameEmailInSheet_(ss, PRESENCAS_SHEET, 5, emailAtual, emailNovo);
    }

    return jsonResponse({
      ok: true,
      user: { role: 'aluno', name: nome, email: emailNovo, cpf: cpf, turma: turma, courses: cursosFinais, pending: [] }
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Troca o e-mail de uma coluna das abas `Notas` / `Presencas` quando o professor
 * corrige o e-mail do aluno, para o histórico continuar ligado a ele.
 */
function renameEmailInSheet_(ss, sheetName, coluna, de, para) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return;
  const range = sheet.getRange(2, coluna, sheet.getLastRow() - 1, 1);
  range.setNumberFormat('@');
  range.getDisplayValues().forEach(function (linha, i) {
    if (String(linha[0] || '').trim().toLowerCase() === de) range.getCell(i + 1, 1).setValue(para);
  });
}

/**
 * Exclui o cadastro de um aluno (ação `deleteUser`): apaga a linha da aba
 * `Usuarios`, e com isso o aluno deixa de entrar no portal. As notas e as
 * presenças já lançadas ficam na planilha — o professor decide se quer limpar.
 * A linha do professor nunca é apagada por esta ação.
 */
function handleDeleteUserAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({ ok: false, code: 'FORBIDDEN', error: 'Apenas o professor pode excluir alunos.' });
  }

  const email = String(payload.email || '').trim().toLowerCase();
  if (!email) return jsonResponse({ ok: false, error: 'Informe o aluno.' });

  // Dois salvamentos simultâneos não podem ler a mesma linha e gravar um por
  // cima do outro: a trava do script serializa as gravações na planilha.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const ss = getPortalSpreadsheet_();
    const sheet = ss.getSheetByName('Usuarios');
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
    }

    const rows = sheet.getDataRange().getDisplayValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim().toLowerCase() !== email) continue;
      if (String(rows[i][3] || '').trim().toLowerCase() !== 'aluno') {
        return jsonResponse({ ok: false, error: 'Este e-mail não pertence a um aluno.' });
      }
      sheet.deleteRow(i + 1);
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: 'Aluno não encontrado na planilha. Atualize a lista e tente novamente.' });
  } finally {
    lock.releaseLock();
  }
}

/**
 * ============================================================================
 * GALERIA DE FOTOS E LINKS ÚTEIS — abas `Links_Uteis` e `Galeria_Fotos`
 * ============================================================================
 * A leitura é pública (visitante vê a galeria e os links na vitrine) e a
 * escrita exige sessão válida. A foto chega em base64, sobe para uma pasta do
 * Drive e a planilha guarda apenas a URL pública do arquivo — nunca o base64,
 * que estouraria o limite de célula.
 *
 * ATENÇÃO (Drive): subir foto exige que a implantação tenha a permissão de
 * Drive autorizada. Rode `testarGaleriaDrive` uma vez no editor do Apps Script
 * e aceite o acesso ao Drive; depois publique uma NOVA VERSÃO da implantação.
 */

const LINKS_SHEET = 'Links_Uteis';
const GALLERY_SHEET = 'Galeria_Fotos';
// A aba Notas guarda uma linha por atividade avaliada. O ID fica na ÚLTIMA coluna
// (H) de propósito: as colunas do quiz continuam nas mesmas posições e as notas
// antigas não precisam ser reescritas para o portal voltar a funcionar.
const NOTAS_SHEET = 'Notas';
// A aba Presencas guarda o registro de frequência do aluno: data/hora do registro,
// nome completo e e-mail (dados que o aluno não escolhe no navegador) + curso e aula.
const PRESENCAS_SHEET = 'Presencas';
const PRESENCAS_HEADERS = [
  'ID', 'DataHora', 'Data', 'Hora', 'Email_Aluno', 'Nome_Aluno', 'Turma', 'Curso_ID', 'Nome_Curso', 'Aula'
];
const NOTAS_ID_COLUMN = 8;
const NOTAS_HEADERS = ['E-mail', 'CPF', 'Curso_ID', 'Curso', 'Nr_Aula', 'Data', 'Nota', 'ID'];
const LINKS_HEADERS = ['ID', 'Titulo', 'Categoria', 'Descricao', 'URL'];
const GALLERY_HEADERS = [
  'ID', 'Autor', 'Perfil', 'DataHora', 'Turma', 'Curso_ID', 'Nome_Curso', 'Observacao', 'URL_Imagem'
];
// Limite do base64 aceito (~6 MB). O portal já reduz a imagem para 1280 px antes de enviar.
const GALLERY_MAX_BASE64 = 6 * 1024 * 1024;
// Pasta do Drive onde as fotos ficam. O ID é guardado nas propriedades do script.
const GALLERY_FOLDER_NAME = 'Portal dos Alunos — Galeria de Fotos';
const GALLERY_FOLDER_PROP = 'PORTAL_GALLERY_FOLDER_ID';

/**
 * Devolve a aba pedida, criando com o cabeçalho padrão se ela ainda não existir.
 */
function ensureDataSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Linhas de dados da aba (sem o cabeçalho), já como texto exibido na planilha.
 */
function dataRows_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getDataRange().getDisplayValues().slice(1);
}

/**
 * Insere uma linha no topo da lista (linha 2), igual à ordem mostrada no portal.
 */
function prependDataRow_(sheet, headers, values) {
  sheet.insertRowBefore(2);
  const range = sheet.getRange(2, 1, 1, headers.length);
  range.setNumberFormat('@');
  range.setValues([values]);
}

/**
 * Remove a linha cujo ID (coluna A) é o informado e devolve a resposta padrão.
 */
function removeRowById_(sheetName, id, missingMessage) {
  const sheet = getPortalSpreadsheet_().getSheetByName(sheetName);
  const linha = dataRows_(sheet).findIndex(function (row) {
    return String(row[0] || '').trim() === id;
  });
  if (linha < 0) return jsonResponse({ ok: false, error: missingMessage });

  sheet.deleteRow(linha + 2);
  return jsonResponse({ ok: true, removed: id });
}

/**
 * Garante o cabeçalho da coluna ID na aba Notas (sem mexer nas outras colunas).
 */
function ensureGradesIdColumn_(sheet) {
  if (!sheet) return sheet;
  const header = sheet.getRange(1, NOTAS_ID_COLUMN);
  if (String(header.getValue() || '').trim() !== 'ID') {
    header.setValue('ID');
    header.setFontWeight('bold');
  }
  return sheet;
}

/**
 * Aba Notas pronta para uso (cria a aba se ela não existir e garante a coluna ID).
 */
function gradesSheet_() {
  return ensureGradesIdColumn_(ensureDataSheet_(getPortalSpreadsheet_(), NOTAS_SHEET, NOTAS_HEADERS));
}

/**
 * ID curto e único de cada nota, usado para editar/excluir a linha certa.
 */
function newGradeId_() {
  return 'nt_' + Date.now().toString(36) + '_' + Utilities.getUuid().slice(0, 6);
}

/**
 * Valida a data da nota e devolve no padrão dd/mm/aaaa (ou '' se não for uma
 * data real). Evita que texto solto seja gravado na coluna Data da planilha.
 */
function normalizeGradeDate_(value) {
  const texto = String(value === undefined || value === null ? '' : value).trim();
  if (!texto) return '';

  const br = texto.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  const iso = texto.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);

  let dia, mes, ano;
  if (br) {
    dia = Number(br[1]); mes = Number(br[2]); ano = Number(br[3]);
  } else if (iso) {
    ano = Number(iso[1]); mes = Number(iso[2]); dia = Number(iso[3]);
  } else {
    return '';
  }

  if (ano < 100) ano += 2000;
  if (ano < 2000 || ano > 2100) return '';
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return '';

  const d = new Date(ano, mes - 1, dia);
  if (d.getFullYear() !== ano || d.getMonth() !== mes - 1 || d.getDate() !== dia) return '';

  const pad = function (n) { return String(n).length < 2 ? '0' + n : String(n); };
  return pad(dia) + '/' + pad(mes) + '/' + ano;
}

/**
 * Preenche o ID das notas antigas (linhas criadas antes da coluna existir).
 * Devolve quantas linhas receberam ID.
 */
function ensureGradeIds_(sheet) {
  if (!sheet) return 0;
  const last = sheet.getLastRow();
  if (last < 2) return 0;

  const range = sheet.getRange(2, NOTAS_ID_COLUMN, last - 1, 1);
  const atuais = range.getDisplayValues();
  let criados = 0;
  const novos = atuais.map(function (row) {
    const id = String(row[0] || '').trim();
    if (id) return [id];
    criados++;
    return [newGradeId_()];
  });

  if (criados) {
    range.setNumberFormat('@');
    range.setValues(novos);
  }
  return criados;
}

/**
 * Lê a aba Notas inteira, com o número da linha na planilha (para editar/excluir).
 */
function readGrades_(sheet) {
  const grades = [];
  if (!sheet || sheet.getLastRow() < 2) return grades;

  const rows = sheet.getDataRange().getDisplayValues();
  for (let i = 1; i < rows.length; i++) {
    const email = String(rows[i][0] || '').trim().toLowerCase();
    if (!email) continue;
    grades.push({
      rowNumber: i + 1,
      id: String(rows[i][NOTAS_ID_COLUMN - 1] || '').trim(),
      email: email,
      courseId: String(rows[i][2] || '').trim(),
      course: String(rows[i][3] || '').trim(),
      lesson: String(rows[i][4] || '').trim(),
      date: String(rows[i][5] || '').trim(),
      score: parseFloat(String(rows[i][6] || '0').replace(',', '.')) || 0
    });
  }
  return grades;
}

/**
 * Nota no formato devolvido ao portal (sem o número da linha da planilha).
 */
function gradeForClient_(g) {
  return {
    id: g.id,
    email: g.email,
    courseId: g.courseId,
    course: g.course,
    lesson: g.lesson,
    date: g.date,
    score: g.score
  };
}

/**
 * CPF do aluno na aba Usuarios (mantém a coluna B da aba Notas preenchida).
 */
function userCpf_(ss, email) {
  const sheetUsers = ss.getSheetByName('Usuarios');
  if (!sheetUsers || sheetUsers.getLastRow() < 2) return '';

  const alvo = String(email || '').trim().toLowerCase();
  const rows = sheetUsers.getDataRange().getDisplayValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim().toLowerCase() === alvo) {
      return String(rows[i][1] || '').replace(/\D/g, '');
    }
  }
  return '';
}

/**
 * Localiza uma nota pelo ID (coluna H). Devolve null quando não existe.
 */
function gradeById_(sheet, id) {
  const alvo = String(id || '').trim();
  if (!alvo) return null;
  const encontrada = readGrades_(sheet).find(function (g) { return g.id === alvo; });
  return encontrada || null;
}

/**
 * Pasta do Drive que guarda as fotos da galeria. O ID fica nas propriedades do
 * script, então toda publicação reaproveita a mesma pasta; se ela sumir do
 * Drive, uma nova é criada no próximo envio.
 */
function galleryFolder_() {
  const props = PropertiesService.getScriptProperties();
  const salvo = props.getProperty(GALLERY_FOLDER_PROP);

  if (salvo) {
    try {
      return DriveApp.getFolderById(salvo);
    } catch (err) {
      // Pasta apagada/movida: recria abaixo.
    }
  }

  const folder = DriveApp.createFolder(GALLERY_FOLDER_NAME);
  props.setProperty(GALLERY_FOLDER_PROP, folder.getId());
  return folder;
}

/**
 * Teste manual da permissão de Drive: rode esta função no editor do Apps Script
 * (Executar > testarGaleriaDrive), aceite o acesso ao Drive e publique uma nova
 * versão da implantação. Sem isso o Web App não consegue subir fotos.
 */
function testarGaleriaDrive() {
  const folder = galleryFolder_();
  const info = {
    pasta: folder.getName(),
    pastaId: folder.getId(),
    urlDaPasta: folder.getUrl(),
    jaTemArquivos: folder.getFiles().hasNext()
  };
  Logger.log(JSON.stringify(info, null, 2));
  return info;
}

/**
 * Erro de Drive vira instrução para o professor, não um erro cru no portal.
 */
function galleryErrorMessage_(err) {
  const msg = String((err && err.message) || err || '');
  if (/drive|permiss/i.test(msg)) {
    return 'O Apps Script ainda não tem permissão para gravar no Drive. Abra o editor do ' +
      'script, execute a função testarGaleriaDrive e aceite as permissões do Drive; depois ' +
      'publique uma nova versão da implantação. A foto NÃO foi publicada.';
  }
  return msg;
}

/**
 * Nome, turma e cursos liberados de quem publicou, lidos da aba `Usuarios`
 * (fonte da verdade).
 */
function authorInfo_(ss, email) {
  const info = { nome: '', turma: '', cursos: [] };
  const alvo = String(email || '').trim().toLowerCase();

  for (const row of dataRows_(ss.getSheetByName('Usuarios'))) {
    if (String(row[0] || '').trim().toLowerCase() !== alvo) continue;
    info.nome = String(row[2] || '').trim();
    info.turma = String(row[4] || '').trim();
    info.cursos = parseCourseIds_(row[5]);
    break;
  }
  return info;
}

/**
 * O aluno só publica foto de curso liberado para ele; `TODOS` libera todos.
 */
function hasCourseAccess_(cursos, cursoId) {
  const alvo = String(cursoId || '').trim().toLowerCase();
  return (cursos || []).some(function (token) {
    const id = String(token || '').trim().toLowerCase();
    return id === 'todos' || id === alvo;
  });
}

/**
 * Nome oficial do curso na aba `Cursos` (ou o próprio ID, se não achar).
 */
function courseName_(ss, cursoId) {
  const alvo = String(cursoId || '').trim().toLowerCase();

  for (const row of dataRows_(ss.getSheetByName('Cursos'))) {
    if (String(row[0] || '').trim().toLowerCase() !== alvo) continue;
    return String(row[1] || '').trim() || cursoId;
  }
  return String(cursoId || '');
}

/**
 * Texto comparável: sem acentos, minúsculo e com espaços simples.
 */
function normalizeCourseText_(value) {
  return String(value == null ? '' : value).normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Catálogo real da aba `Cursos` no formato [{ id, nome }].
 */
function courseCatalogRows_(ss) {
  const catalogo = [];
  dataRows_(ss.getSheetByName('Cursos')).forEach(function (row) {
    const id = String(row[0] || '').trim();
    if (!id) return;
    catalogo.push({ id: id, nome: String(row[1] || '').trim() });
  });
  return catalogo;
}

/**
 * Matrículas antigas guardaram apelidos (logistica, logica, ia, sst) em vez do
 * ID da aba `Cursos`. Cada apelido aponta para um curso real só.
 */
const LEGACY_COURSE_TERMS_ = {
  logistica: ['logistica - fundamentos', 'assistente de logistica'],
  logica: ['logica e programacao', 'logica de programacao'],
  ia: ['inteligencia artificial'],
  sst: ['gestao e lideranca em seguranca do trabalho']
};

/**
 * Curso do catálogo mais próximo de um termo: título idêntico (3), que começa
 * com o termo (2) e que contém o termo (1). No empate fica o título mais curto.
 */
function bestCourseIdForTerm_(catalogo, termo) {
  const alvo = normalizeCourseText_(termo);
  if (!alvo) return '';

  let melhor = null;
  catalogo.forEach(function (curso) {
    const titulo = normalizeCourseText_(curso.nome);
    let score = 0;
    if (titulo === alvo) score = 3;
    else if (titulo.indexOf(alvo) === 0) score = 2;
    else if (titulo.indexOf(alvo) !== -1) score = 1;
    if (!score) return;
    if (!melhor || score > melhor.score || (score === melhor.score && titulo.length < melhor.tamanho)) {
      melhor = { id: curso.id, score: score, tamanho: titulo.length };
    }
  });

  return melhor ? melhor.id : '';
}

/**
 * Cursos liberados de um aluno, já traduzidos para os IDs da aba `Cursos`.
 * Devolve { todos, ids }: `todos` quando a matrícula diz TODOS.
 */
function studentCourseAccess_(ss, email) {
  const info = authorInfo_(ss, email);
  const catalogo = courseCatalogRows_(ss);
  const acesso = { todos: false, ids: [] };

  const push = function (id) {
    const alvo = String(id || '').trim();
    if (!alvo) return;
    if (!acesso.ids.some(function (x) { return sameCourseId_(x, alvo); })) acesso.ids.push(alvo);
  };

  (info.cursos || []).forEach(function (token) {
    const raw = String(token == null ? '' : token).trim();
    if (!raw) return;

    const chave = normalizeCourseText_(raw);
    if (chave === 'todos') { acesso.todos = true; return; }

    const direto = catalogo.find(function (c) { return sameCourseId_(c.id, raw); });
    if (direto) return push(direto.id);

    const porNome = bestCourseIdForTerm_(catalogo, raw);
    if (porNome) return push(porNome);

    const dicas = LEGACY_COURSE_TERMS_[chave];
    if (dicas) {
      for (let i = 0; i < dicas.length; i++) {
        const achado = bestCourseIdForTerm_(catalogo, dicas[i]);
        if (achado) return push(achado);
      }
    }

    // Token desconhecido: mantém o valor bruto para não bloquear um aluno que
    // já tinha o curso antes desta checagem existir.
    push(raw);
  });

  return acesso;
}

/**
 * O curso pedido está entre os liberados do aluno?
 */
function courseAllowedFor_(acesso, cursoId) {
  if (!acesso) return false;
  if (acesso.todos) return true;
  return (acesso.ids || []).some(function (id) { return sameCourseId_(id, cursoId); });
}

/**
 * Quiz sem gabarito: o aluno recebe só enunciado e alternativas. O acerto por
 * questão chega na resposta do `saveGrade`, depois que a nota já foi gravada.
 */
function quizParaAluno_(quiz) {
  return (quiz || []).map(function (item) {
    return {
      q: String(item.q == null ? '' : item.q),
      opts: Array.isArray(item.opts) ? item.opts.slice() : []
    };
  });
}

/**
 * Sobe a imagem para o Drive e devolve a URL pública usada na galeria.
 */
function saveGalleryImage_(base64, mimeType) {
  const mime = String(mimeType || '').toLowerCase() === 'image/png' ? 'image/png' : 'image/jpeg';
  const blob = Utilities.newBlob(
    Utilities.base64Decode(base64), mime, 'foto_' + Date.now() + (mime === 'image/png' ? '.png' : '.jpg')
  );
  const file = galleryFolder_().createFile(blob);

  let aviso = '';
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    aviso = 'A foto foi salva no Drive, mas o Drive não permitiu torná-la pública: ' +
      'a imagem pode não aparecer para os visitantes. Verifique as permissões de compartilhamento.';
  }

  return {
    fileId: file.getId(),
    url: 'https://lh3.googleusercontent.com/d/' + file.getId() + '=w1600',
    aviso: aviso
  };
}

/**
 * Aba `Links_Uteis` — leitura pública, mesmo contrato de campos do portal.
 */
function handleListLinksAction_() {
  const sheet = getPortalSpreadsheet_().getSheetByName(LINKS_SHEET);
  const links = [];

  dataRows_(sheet).forEach(function (row, i) {
    const titulo = String(row[1] || '').trim();
    const url = String(row[4] || '').trim();
    if (!titulo || !url) return;

    links.push({
      id: String(row[0] || '').trim() || ('l' + (i + 2)),
      title: titulo,
      category: String(row[2] || '').trim(),
      desc: String(row[3] || '').trim(),
      url: url
    });
  });

  return jsonResponse({ ok: true, links: links, total: links.length });
}

/**
 * Publica um link útil no topo da aba `Links_Uteis` (somente professor).
 */
function handleAddLinkAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode publicar links úteis.'
    });
  }

  try {
    const titulo = String(payload.titulo || '').trim();
    const categoria = String(payload.categoria || '').trim();
    const descricao = String(payload.descricao || '').trim() || 'Recurso indicado pelo professor.';
    const url = normalizeLink_(payload.url, 'URL');

    if (!titulo || !categoria) {
      return jsonResponse({ ok: false, error: 'Informe o título e a categoria do link.' });
    }
    if (!url) return jsonResponse({ ok: false, error: 'Informe a URL do link.' });

    const sheet = ensureDataSheet_(getPortalSpreadsheet_(), LINKS_SHEET, LINKS_HEADERS);
    const link = { id: 'l_' + Date.now(), title: titulo, category: categoria, desc: descricao, url: url };

    prependDataRow_(sheet, LINKS_HEADERS,
      [link.id, link.title, link.category, link.desc, link.url]);

    return jsonResponse({ ok: true, link: link, total: Math.max(sheet.getLastRow() - 1, 0) });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Remove um link útil pelo ID (somente professor).
 */
function handleRemoveLinkAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode remover links úteis.'
    });
  }

  const id = String(payload.id || '').trim();
  if (!id) return jsonResponse({ ok: false, error: 'Informe o link a remover.' });

  return removeRowById_(LINKS_SHEET, id,
    'Link não encontrado na planilha. Atualize a lista e tente novamente.');
}

/**
 * Aba `Galeria_Fotos` — leitura pública, já no formato usado pelos cards do portal.
 */
function handleListGalleryAction_() {
  const sheet = getPortalSpreadsheet_().getSheetByName(GALLERY_SHEET);
  const fotos = [];

  dataRows_(sheet).forEach(function (row, i) {
    const autor = String(row[1] || '').trim();
    const imgUrl = String(row[8] || '').trim();
    if (!autor || !imgUrl) return;

    const cursoId = String(row[5] || '').trim();
    fotos.push({
      id: String(row[0] || '').trim() || ('ph' + (i + 2)),
      author: autor,
      role: String(row[2] || '').trim().toLowerCase() === 'professor' ? 'professor' : 'aluno',
      datetime: String(row[3] || '').trim(),
      turma: String(row[4] || '').trim(),
      courseId: cursoId,
      courseName: String(row[6] || '').trim() || cursoId,
      obs: String(row[7] || '').trim(),
      imgUrl: imgUrl
    });
  });

  return jsonResponse({ ok: true, fotos: fotos, total: fotos.length });
}

/**
 * Publica uma foto da turma (aluno ou professor autenticado).
 * A imagem vai para o Drive e a planilha recebe apenas a URL pública.
 */
function handlePublishPhotoAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente para publicar a foto.'
    });
  }

  const base64Bruto = String(payload.base64 || payload.imagem || '').trim();
  const base64 = base64Bruto.indexOf(',') >= 0 ? base64Bruto.split(',').pop() : base64Bruto;
  const cursoId = String(payload.courseId || '').trim();
  const obs = String(payload.obs || '').trim().slice(0, 300);

  if (!base64) return jsonResponse({ ok: false, error: 'Nenhuma imagem recebida.' });
  if (base64.length > GALLERY_MAX_BASE64) {
    return jsonResponse({ ok: false, error: 'A imagem é muito grande. Use uma foto de até 5 MB.' });
  }
  if (!cursoId) return jsonResponse({ ok: false, error: 'Selecione o curso da foto.' });

  const ss = getPortalSpreadsheet_();
  const autor = authorInfo_(ss, session.email);

  // O aluno só publica em curso liberado na aba `Usuarios`; o professor, em qualquer um.
  if (session.role !== 'professor' && !hasCourseAccess_(autor.cursos, cursoId)) {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Seu cadastro não tem esse curso liberado, então a foto não pode ser publicada nele.'
    });
  }

  try {
    const imagem = saveGalleryImage_(base64, payload.mimeType);
    const sheet = ensureDataSheet_(ss, GALLERY_SHEET, GALLERY_HEADERS);

    const foto = {
      id: 'ph_' + Date.now(),
      author: autor.nome || session.email,
      role: session.role === 'professor' ? 'professor' : 'aluno',
      datetime: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'),
      turma: autor.turma,
      courseId: cursoId,
      courseName: courseName_(ss, cursoId),
      obs: obs,
      imgUrl: imagem.url
    };

    prependDataRow_(sheet, GALLERY_HEADERS, [foto.id, foto.author, foto.role, foto.datetime,
      foto.turma, foto.courseId, foto.courseName, foto.obs, foto.imgUrl]);

    return jsonResponse({
      ok: true,
      foto: foto,
      fileId: imagem.fileId,
      aviso: imagem.aviso,
      total: Math.max(sheet.getLastRow() - 1, 0)
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: galleryErrorMessage_(err) });
  }
}

/**
 * Remove uma foto da galeria pelo ID (somente professor).
 * A linha sai da planilha; o arquivo continua no Drive (histórico da pasta).
 */
function handleRemovePhotoAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode remover fotos da galeria.'
    });
  }

  const id = String(payload.id || '').trim();
  if (!id) return jsonResponse({ ok: false, error: 'Informe a foto a remover.' });

  return removeRowById_(GALLERY_SHEET, id,
    'Foto não encontrada na planilha. Atualize a galeria e tente novamente.');
}

/**
 * Login com limite de tentativas.
 * Valida E-mail + CPF (Aluno) ou E-mail + Senha (Professor) na aba Usuarios,
 * emite um token de sessão e devolve apenas os dados permitidos ao usuário.
 */
function handleLoginAction(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  const rawCred = String(payload.credencial || '').trim();
  const cleanCpf = rawCred.replace(/\D/g, '');
  const requestedRole = String(payload.role || '').trim().toLowerCase();

  if (!email || !rawCred) {
    return jsonResponse({ ok: false, error: 'Informe e-mail e credencial.' });
  }

  // ---- Limite de tentativas por e-mail (proteção contra força bruta) ----
  const rateKey = 'login_fail_' + hashToken_(email).slice(0, 24);
  if (isLoginBlocked_(rateKey)) {
    return jsonResponse({
      ok: false,
      code: 'RATE_LIMITED',
      error: 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.'
    });
  }

  const ss = getPortalSpreadsheet_();
  const sheetUsers = ss.getSheetByName('Usuarios');
  if (!sheetUsers) {
    return jsonResponse({ ok: false, error: 'Aba Usuarios não encontrada. Execute setupPortalSENAI().' });
  }

  const rows = sheetUsers.getDataRange().getDisplayValues();
  let matchedUser = null;

  for (let i = 1; i < rows.length; i++) {
    const rowEmail = String(rows[i][0] || '').trim().toLowerCase();
    const rowCred  = String(rows[i][1] || '').trim();
    const rowName  = String(rows[i][2] || '').trim();
    const rowRole  = String(rows[i][3] || '').trim().toLowerCase();
    const rowTurma = String(rows[i][4] || '').trim();
    const rowCoursesRaw = String(rows[i][5] || '').trim();

    if (!rowEmail || rowEmail !== email) continue;
    if (requestedRole && rowRole !== requestedRole) continue;

    const credOk = (rowRole === 'aluno')
      ? (rowCred.replace(/\D/g, '') === cleanCpf && cleanCpf.length === 11)
      : safeEquals_(rowCred, rawCred);

    if (credOk) {
      const coursesList = rowCoursesRaw.toUpperCase() === 'TODOS'
        ? ['logistica', 'logica', 'ia', 'sst']
        : rowCoursesRaw.split(',').map(c => c.trim()).filter(Boolean);

      matchedUser = {
        email: rowEmail,
        name: rowName,
        role: rowRole,
        turma: rowTurma,
        courses: coursesList,
        pending: parseCourseIds_(rows[i][6])
      };
      break;
    }
  }

  if (!matchedUser) {
    registerLoginFailure_(rateKey);
    // Atraso pequeno para desencorajar tentativas automatizadas em sequência
    Utilities.sleep(400);
    return jsonResponse({ ok: false, error: 'E-mail ou credencial inválidos.' });
  }

  clearLoginFailures_(rateKey);

  // Carrega as notas correspondentes da aba Notas
  const grades = readGrades_(ss.getSheetByName(NOTAS_SHEET))
    .filter(function (g) {
      return matchedUser.role === 'professor' || g.email === matchedUser.email;
    })
    .map(gradeForClient_);

  const token = createSession_(matchedUser.email, matchedUser.role);

  return jsonResponse({
    ok: true,
    token: token,
    expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000),
    user: matchedUser,
    grades: grades
  });
}

/**
 * Devolve as notas do próprio aluno autenticado (aba `Notas`).
 * O portal chama esta ação ao restaurar a sessão: o espelho guardado no navegador
 * fica apenas como fallback quando a planilha não pode ser consultada.
 */
function handleMyGradesAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }

  const email = String(session.email || '').trim().toLowerCase();
  const grades = readGrades_(getPortalSpreadsheet_().getSheetByName(NOTAS_SHEET))
    .filter(function (g) { return g.email === email; })
    .map(gradeForClient_);

  return jsonResponse({ ok: true, email: email, grades: grades });
}

/**
 * Devolve a aba `Notas` completa (todos os alunos) para o perfil professor.
 * Usada quando a sessão docente é restaurada na aba do navegador: as notas ficam
 * só na memória da página, sem nenhum espelho em localStorage.
 */
function handleListGradesAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode consultar as notas dos alunos.'
    });
  }

  const grades = [];
  const sheet = getPortalSpreadsheet_().getSheetByName(NOTAS_SHEET);

  if (sheet) {
    // A gestão de notas do portal usa o ID para editar/excluir: as notas
    // anteriores à coluna ID recebem um identificador na primeira consulta.
    ensureGradesIdColumn_(sheet);
    ensureGradeIds_(sheet);
    readGrades_(sheet).forEach(function (g) {
      grades.push(gradeForClient_(g));
    });
  }

  return jsonResponse({ ok: true, grades: grades, total: grades.length });
}

/**
 * Lança uma nota manual (professor): sempre cria uma linha nova na aba Notas.
 * Se o aluno já tem nota naquela atividade, recusa e devolve o ID da existente —
 * nesse caso o portal deve usar `updateGrade`.
 */
function handleCreateGradeAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode lançar notas.'
    });
  }

  const email = String(payload.email || '').trim().toLowerCase();
  const courseId = String(payload.courseId || '').trim();
  const course = String(payload.course || '').trim();
  const lesson = String(payload.lesson || '').trim();
  const date = normalizeGradeDate_(payload.date);
  const score = Number(payload.score);

  if (!email || !courseId || !course || !lesson || !isFinite(score)) {
    return jsonResponse({ ok: false, error: 'Preencha aluno, curso, atividade, data e nota.' });
  }
  if (!date) {
    return jsonResponse({ ok: false, code: 'INVALID_DATE', error: 'Data inválida. Use o formato dd/mm/aaaa.' });
  }
  if (score < 0 || score > 10) {
    return jsonResponse({ ok: false, error: 'Nota fora do intervalo permitido (0 a 10).' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const ss = getPortalSpreadsheet_();
    const sheet = gradesSheet_();
    ensureGradeIds_(sheet);

    const duplicada = readGrades_(sheet).find(function (g) {
      return g.email === email &&
        sameCourseId_(g.courseId, courseId) &&
        sameLessonLabel_(g.lesson, lesson);
    });

    if (duplicada) {
      return jsonResponse({
        ok: false,
        code: 'DUPLICATE',
        id: duplicada.id,
        error: 'Este aluno já tem nota nesta atividade (ID ' + duplicada.id + '). Edite a nota existente em vez de lançar outra.'
      });
    }

    const grade = {
      id: newGradeId_(),
      email: email,
      courseId: courseId,
      course: course,
      lesson: lesson,
      date: date,
      score: score
    };

    sheet.appendRow([
      grade.email, userCpf_(ss, email), grade.courseId, grade.course, grade.lesson, grade.date, grade.score, grade.id
    ]);

    return jsonResponse({ ok: true, created: true, grade: gradeForClient_(grade) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Corrige uma nota existente (professor), localizada pelo ID da coluna H.
 */
function handleUpdateGradeAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode corrigir notas.'
    });
  }

  const id = String(payload.id || '').trim();
  const score = Number(payload.score);
  const lesson = String(payload.lesson || '').trim();
  const dataDigitada = String(payload.date === undefined || payload.date === null ? '' : payload.date).trim();
  const date = normalizeGradeDate_(dataDigitada);

  if (!id || !isFinite(score)) {
    return jsonResponse({ ok: false, error: 'Informe o ID da nota e a nova nota.' });
  }
  if (dataDigitada && !date) {
    return jsonResponse({ ok: false, code: 'INVALID_DATE', error: 'Data inválida. Use o formato dd/mm/aaaa.' });
  }
  if (score < 0 || score > 10) {
    return jsonResponse({ ok: false, error: 'Nota fora do intervalo permitido (0 a 10).' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const sheet = getPortalSpreadsheet_().getSheetByName(NOTAS_SHEET);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Notas não encontrada.' });
    }

    ensureGradesIdColumn_(sheet);
    ensureGradeIds_(sheet);

    const atual = gradeById_(sheet, id);
    if (!atual) {
      return jsonResponse({
        ok: false,
        code: 'NOT_FOUND',
        error: 'Nota não encontrada. Sincronize a planilha e tente de novo.'
      });
    }

    const novaAula = lesson || atual.lesson;
    const novaData = date || atual.date;

    // A correção não pode criar duas linhas para a mesma atividade.
    const conflito = readGrades_(sheet).find(function (g) {
      return g.id !== id && g.email === atual.email &&
        sameCourseId_(g.courseId, atual.courseId) &&
        sameLessonLabel_(g.lesson, novaAula);
    });
    if (conflito) {
      return jsonResponse({
        ok: false,
        code: 'DUPLICATE',
        id: conflito.id,
        error: 'Já existe outra nota deste aluno nesta atividade (ID ' + conflito.id + ').'
      });
    }

    sheet.getRange(atual.rowNumber, 5, 1, 3).setValues([[novaAula, novaData, score]]);

    return jsonResponse({
      ok: true,
      updated: true,
      grade: gradeForClient_({
        id: id,
        email: atual.email,
        courseId: atual.courseId,
        course: atual.course,
        lesson: novaAula,
        date: novaData,
        score: score
      })
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Exclui a nota indicada pelo ID (professor). Apaga a linha da aba Notas.
 */
function handleDeleteGradeAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode excluir notas.'
    });
  }

  const id = String(payload.id || '').trim();
  if (!id) {
    return jsonResponse({ ok: false, error: 'Informe o ID da nota a excluir.' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const sheet = getPortalSpreadsheet_().getSheetByName(NOTAS_SHEET);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Aba Notas não encontrada.' });
    }

    ensureGradesIdColumn_(sheet);
    ensureGradeIds_(sheet);

    const atual = gradeById_(sheet, id);
    if (!atual) {
      return jsonResponse({
        ok: false,
        code: 'NOT_FOUND',
        error: 'Nota não encontrada. Sincronize a planilha e tente de novo.'
      });
    }

    sheet.deleteRow(atual.rowNumber);

    return jsonResponse({ ok: true, removed: id });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Grava ou atualiza a nota de um aluno na aba Notas ao finalizar um Quiz no portal.
 * Exige token de sessão válido: aluno grava apenas a própria nota, professor grava qualquer uma.
 *
 * A nota do quiz é calculada AQUI, com o gabarito da aba `Cursos_Aulas`: o navegador
 * envia só as respostas (`answers`). Assim, editar o JavaScript do portal (ou o valor
 * de `score` enviado no console) não muda a nota que fica na planilha.
 */
function handleSaveGradeAction(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }

  const email = String(payload.email || '').trim().toLowerCase();
  const courseId = String(payload.courseId || '').trim();
  const course = String(payload.course || '').trim();
  const lesson = String(payload.lesson || '').trim();
  const date = normalizeGradeDate_(payload.date) || formatTodayBR_();
  let score = Number(payload.score);
  let hits = null;
  let total = null;

  if (!email || !courseId || !lesson) {
    return jsonResponse({ ok: false, error: 'Dados incompletos para salvar nota.' });
  }

  // Aluno só pode gravar a própria nota; professor pode lancar para qualquer aluno.
  if (session.role !== 'professor' && session.email !== email) {
    return jsonResponse({ ok: false, error: 'Sem permissão para gravar nota de outro usuário.' });
  }

  const ss = getPortalSpreadsheet_();

  // O quiz só vale para curso liberado: sem isso, daria para lançar nota em
  // curso que o aluno não tem.
  if (session.role !== 'professor') {
    const acesso = studentCourseAccess_(ss, session.email);
    if (!courseAllowedFor_(acesso, courseId)) {
      return jsonResponse({
        ok: false,
        code: 'FORBIDDEN',
        error: 'Este curso não está liberado no seu cadastro, então a nota não pode ser registrada.'
      });
    }
  }

  // Nota do aluno nunca vem do navegador: sai da correção no servidor.
  // O lançamento manual (`score`) continua valendo só para o professor, que usa
  // `createGrade`/`updateGrade` — aqui ele não envia respostas.
  let review = null;
  if (session.role !== 'professor') {
    const correcao = correctQuizAnswers_(courseId, lesson, payload.answers);
    if (!correcao.ok) return jsonResponse(correcao);
    score = correcao.score;
    hits = correcao.hits;
    total = correcao.total;
    review = correcao.review;
  }

  if (!isFinite(score) || score < 0 || score > 10) {
    return jsonResponse({ ok: false, error: 'Nota fora do intervalo permitido (0 a 10).' });
  }

  // Dois envios simultâneos do mesmo quiz não podem criar duas linhas em Notas.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const sheetNotas = ss.getSheetByName(NOTAS_SHEET);
    if (!sheetNotas) {
      return jsonResponse({ ok: false, error: 'Aba Notas não encontrada.' });
    }

    ensureGradesIdColumn_(sheetNotas);
    ensureGradeIds_(sheetNotas);

    const existente = readGrades_(sheetNotas).find(function (g) {
      return g.email === email &&
        sameCourseId_(g.courseId, courseId) &&
        sameLessonLabel_(g.lesson, lesson);
    });

    if (existente) {
      // A nota do aluno é definitiva: vale o primeiro envio do quiz.
      // O professor continua podendo lançar ou corrigir a nota manualmente.
      if (session.role !== 'professor') {
        return jsonResponse({
          ok: true,
          locked: true,
          id: existente.id,
          date: existente.date,
          score: existente.score,
          total: total,
          review: review,
          serverGraded: true
        });
      }

      sheetNotas.getRange(existente.rowNumber, 6, 1, 2).setValues([[date, score]]);
      return jsonResponse({ ok: true, updated: true, id: existente.id, date: date, score: score });
    }

    // Caso seja nova avaliação, insere nova linha (com o ID da coluna H)
    const novoId = newGradeId_();
    sheetNotas.appendRow([email, userCpf_(ss, email), courseId, course, lesson, date, score, novoId]);
    return jsonResponse({
      ok: true,
      created: true,
      id: novoId,
      date: date,
      score: score,
      hits: hits,
      total: total,
      review: review,
      serverGraded: true
    });
  } finally {
    lock.releaseLock();
  }
}

/** Data de hoje no padrão da coluna `Data` da aba Notas (dd/mm/aaaa). */
function formatTodayBR_() {
  const hoje = new Date();
  const pad = function (n) { return String(n).length < 2 ? '0' + n : String(n); };
  return pad(hoje.getDate()) + '/' + pad(hoje.getMonth() + 1) + '/' + hoje.getFullYear();
}

/**
 * Corrige as respostas de um quiz com o gabarito gravado na aba `Cursos_Aulas`.
 * É a única fonte da nota do aluno: nada aqui depende do que o navegador calculou.
 * Devolve { ok: true, score, hits, total } ou { ok: false, code, error }.
 */
function correctQuizAnswers_(courseId, lesson, respostas) {
  let answers = respostas;
  if (typeof answers === 'string') {
    try {
      answers = JSON.parse(answers);
    } catch (err) {
      answers = null;
    }
  }

  if (!Array.isArray(answers) || !answers.length) {
    return {
      ok: false,
      code: 'QUIZ_ANSWERS_REQUIRED',
      error: 'O portal precisa enviar as respostas do quiz para calcular a nota. ' +
        'Atualize a página (Ctrl+F5) e responda novamente.'
    };
  }

  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Cursos_Aulas');
  if (!sheet || sheet.getLastRow() < 2) {
    return {
      ok: false,
      code: 'QUIZ_NOT_FOUND',
      error: 'Nenhuma aula cadastrada na planilha para corrigir este quiz.'
    };
  }

  const rows = sheet.getDataRange().getDisplayValues();
  let quiz = null;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const cursoId = String(r[0] || '').trim();
    const nrAula = String(r[4] || '').trim();
    const titulo = String(r[5] || '').trim();
    if (!cursoId || !titulo) continue;
    if (!sameCourseId_(cursoId, courseId)) continue;

    // A aba Notas grava a atividade como "AULA 07 - Título", enquanto
    // Cursos_Aulas separa número (coluna E) e título (coluna F).
    const rotulo = (nrAula ? nrAula + ' - ' : '') + titulo;
    if (!sameLessonLabel_(rotulo, lesson) && !sameLessonLabel_(titulo, lesson)) continue;

    quiz = parseQuizColumn_(r[11]);
    break;
  }

  if (!quiz || !quiz.length) {
    return {
      ok: false,
      code: 'QUIZ_NOT_FOUND',
      error: 'Esta aula não tem quiz nativo na planilha: a nota não pode ser corrigida.'
    };
  }

  if (answers.length !== quiz.length) {
    return {
      ok: false,
      code: 'QUIZ_INVALID',
      error: 'Respostas incompletas: responda as ' + quiz.length + ' questões antes de finalizar.'
    };
  }

  let acertos = 0;
  // A revisão do quiz sai junto com a nota: `listAulas` não manda mais o
  // gabarito para o aluno, então é esta resposta que marca certa/errada.
  const revisao = [];

  for (let i = 0; i < quiz.length; i++) {
    const escolha = Number(answers[i]);
    const alternativas = Array.isArray(quiz[i].opts) ? quiz[i].opts.length : 0;
    if (!isFinite(escolha) || Math.round(escolha) !== escolha || escolha < 0 || escolha >= alternativas) {
      return {
        ok: false,
        code: 'QUIZ_INVALID',
        error: 'Questão ' + (i + 1) + ': resposta inválida. Responda novamente.'
      };
    }

    const correta = Number(quiz[i].ans);
    const acertou = escolha === correta;
    if (acertou) acertos++;

    revisao.push({
      picked: escolha,
      ans: correta,
      ok: acertou,
      comment: String(quiz[i].comment || ''),
      optComments: Array.isArray(quiz[i].optComments) ? quiz[i].optComments.slice() : []
    });
  }

  const total = quiz.length;
  // Mesma conta do portal: uma casa decimal de 0 a 10.
  const score = Math.round((acertos / total) * 100) / 10;
  return { ok: true, score: score, hits: acertos, total: total, review: revisao };
}

/**
 * Compara o rótulo da aula pelo número: "AULA 07 - Título", "7 - Título" e
 * "AULA 7" apontam para a mesma atividade.
 */
/**
 * Compara o ID do curso sem depender da formatação: a planilha grava o ID
 * como número, então "01" (vindo da vitrine) e "1" (lido da aba Notas) são
 * o mesmo curso.
 */
function sameCourseId_(a, b) {
  const ca = String(a == null ? '' : a).trim();
  const cb = String(b == null ? '' : b).trim();
  if (ca === cb) return true;
  if (!ca || !cb) return false;
  if (ca.toLowerCase() === cb.toLowerCase()) return true;

  const numerico = v => (/^\d+$/.test(v) ? Number(v) : NaN);
  const na = numerico(ca);
  const nb = numerico(cb);
  return !isNaN(na) && !isNaN(nb) && na === nb;
}

function sameLessonLabel_(a, b) {
  const clean = v => String(v == null ? '' : v).trim();
  if (clean(a) === clean(b)) return true;

  const num = v => {
    const m = /^(?:AULA\s*)?(\d+)/i.exec(clean(v));
    return m ? String(Number(m[1])) : '';
  };
  const na = num(a);
  const nb = num(b);
  return Boolean(na && nb && na === nb);
}

/**
 * Encerra a sessão: remove o token do controle interno.
 */
function handleLogoutAction(payload) {
  const cleanToken = String(payload.token || '').trim();
  if (!cleanToken) {
    return jsonResponse({ ok: true, loggedOut: false });
  }

  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Sessoes');
  if (!sheet || sheet.getLastRow() < 2) {
    return jsonResponse({ ok: true, loggedOut: false });
  }

  const tokenHash = hashToken_(cleanToken);
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][0] || '').trim() === tokenHash) {
      sheet.deleteRow(i + 2);
      return jsonResponse({ ok: true, loggedOut: true });
    }
  }

  return jsonResponse({ ok: true, loggedOut: false });
}

/**
 * ============================================================================
 * SESSÕES E PROTEÇÃO CONTRA FORÇA BRUTA
 * ============================================================================
 */

/**
 * Cria um token aleatório de 256 bits, guarda só o hash SHA-256 na planilha
 * e devolve o token em texto puro apenas para o navegador que fez o login.
 */
function createSession_(email, role) {
  const ss = getPortalSpreadsheet_();
  const sheet = ensureSessionSheet_(ss);

  purgeExpiredSessions_(sheet);

  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  const now = Date.now();
  sheet.appendRow([hashToken_(token), email, role, now, now + SESSION_TTL_MS]);

  return token;
}

/**
 * Valida o token recebido e devolve { email, role } ou null se inválido/expirado.
 */
function validateSession_(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) return null;

  const ss = getPortalSpreadsheet_();
  const sheet = ss.getSheetByName('Sessoes');
  if (!sheet || sheet.getLastRow() < 2) return null;

  const tokenHash = hashToken_(cleanToken);
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues();
  const now = Date.now();

  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim() !== tokenHash) continue;

    const expiresAt = Number(rows[i][4]) || 0;
    if (expiresAt <= now) return null;

    return {
      email: String(rows[i][1] || '').trim().toLowerCase(),
      role: String(rows[i][2] || '').trim().toLowerCase()
    };
  }

  return null;
}

/**
 * Garante que a aba interna `Sessoes` exista, já formatada.
 */
function ensureSessionSheet_(ss) {
  let sheet = ss.getSheetByName('Sessoes');
  if (sheet) return sheet;

  sheet = ss.insertSheet('Sessoes');
  const headers = ['Token_Hash', 'Email', 'Perfil', 'CriadoEm_ms', 'ExpiraEm_ms'];
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground(SENAI_HEADER_BG)
    .setFontColor(SENAI_HEADER_FG)
    .setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

/**
 * Remove sessões expiradas e limita o crescimento da aba.
 */
function purgeExpiredSessions_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const rows = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
  const now = Date.now();
  let removeCount = 0;

  // Percorre de baixo para cima para poder apagar linhas sem deslocar índices
  for (let i = rows.length - 1; i >= 0; i--) {
    const expiresAt = Number(rows[i][4]) || 0;
    const expired = expiresAt <= now;
    const overflow = (rows.length - removeCount) > MAX_SESSION_ROWS;
    if (expired || overflow) {
      sheet.deleteRow(i + 2);
      removeCount++;
    }
  }
}

/**
 * Chave de cache por e-mail: bloqueia novas tentativas após N falhas na janela.
 */
function isLoginBlocked_(rateKey) {
  const attempts = Number(CacheService.getScriptCache().get(rateKey)) || 0;
  return attempts >= LOGIN_MAX_ATTEMPTS;
}

function registerLoginFailure_(rateKey) {
  const cache = CacheService.getScriptCache();
  const attempts = (Number(cache.get(rateKey)) || 0) + 1;
  cache.put(rateKey, String(attempts), LOGIN_BLOCK_SECONDS);
}

function clearLoginFailures_(rateKey) {
  CacheService.getScriptCache().remove(rateKey);
}

/**
 * Hash SHA-256 em hexadecimal — usado para tokens e para chaves de rate limit
 * (evita guardar token em texto puro na planilha e e-mail em chave de cache).
 */
function hashToken_(value) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(value),
    Utilities.Charset.UTF_8
  );
  return digest.map(function (byte) {
    const unsigned = byte < 0 ? byte + 256 : byte;
    return ('0' + unsigned.toString(16)).slice(-2);
  }).join('');
}

/**
 * Comparação de strings em tempo constante (evita vazar o tamanho do segredo).
 */
function safeEquals_(a, b) {
  const left = String(a);
  const right = String(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

/*
 * ============================================================================
 * REGISTRO DE PRESENÇA — aba `Presencas`
 * ============================================================================
 * O aluno registra a própria presença na aula do curso ativo (ação
 * `registrarPresenca`). A data e a hora vêm do SERVIDOR, e o nome completo e o
 * e-mail vêm da linha dele na aba `Usuarios` — nunca do navegador. É gravada no
 * máximo uma presença por aluno/curso/dia, então clicar duas vezes não duplica.
 * O professor lê a lista completa em `listarPresencas` e filtra no portal por
 * dia, turma, aluno e curso.
 */

function presencasSheet_() {
  return ensureDataSheet_(getPortalSpreadsheet_(), PRESENCAS_SHEET, PRESENCAS_HEADERS);
}

/**
 * Data e hora do registro no fuso da planilha (nunca no relógio do aluno).
 */
function attendanceNowParts_() {
  const agora = new Date();
  let tz = 'America/Sao_Paulo';
  try {
    tz = Session.getScriptTimeZone() || tz;
  } catch (err) {
    // Execução sem sessão: mantém o fuso padrão do SENAI/BR.
  }
  const data = Utilities.formatDate(agora, tz, 'dd/MM/yyyy');
  const hora = Utilities.formatDate(agora, tz, 'HH:mm');
  return { date: data, time: hora, dataHora: data + ' ' + hora };
}

/**
 * Lê a aba Presencas como objetos do portal.
 */
function readAttendances_(sheet) {
  return dataRows_(sheet).map(function (row) {
    return {
      id: String(row[0] || '').trim(),
      dataHora: String(row[1] || '').trim(),
      date: String(row[2] || '').trim(),
      time: String(row[3] || '').trim(),
      email: String(row[4] || '').trim().toLowerCase(),
      name: String(row[5] || '').trim(),
      turma: String(row[6] || '').trim(),
      courseId: String(row[7] || '').trim(),
      course: String(row[8] || '').trim(),
      lesson: String(row[9] || '').trim()
    };
  }).filter(function (p) {
    return p.email && p.date;
  });
}

/**
 * Registra a presença do aluno autenticado na aula do curso informado.
 */
function handleRegisterAttendanceAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente para registrar a presença.'
    });
  }

  const ss = getPortalSpreadsheet_();
  const email = String(session.email || '').trim().toLowerCase();
  const info = authorInfo_(ss, email);
  if (!info.nome) {
    return jsonResponse({ ok: false, error: 'Cadastro do aluno não encontrado na aba Usuarios.' });
  }

  const cursoId = String(payload.courseId || '').trim();
  if (!cursoId) {
    return jsonResponse({ ok: false, error: 'Selecione o curso da aula de hoje.' });
  }

  // O aluno só registra presença em curso liberado no cadastro dele.
  if (session.role !== 'professor') {
    const acesso = studentCourseAccess_(ss, email);
    if (!courseAllowedFor_(acesso, cursoId)) {
      return jsonResponse({
        ok: false,
        code: 'FORBIDDEN',
        error: 'Este curso não está liberado no seu cadastro.'
      });
    }
  }

  const catalogo = courseCatalogRows_(ss);
  const oficial = catalogo.find(function (c) { return sameCourseId_(c.id, cursoId); });
  const cursoNome = oficial ? oficial.nome : String(payload.course || cursoId).trim();
  const aula = String(payload.lesson || '').trim().slice(0, 200);
  const quando = attendanceNowParts_();

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'A planilha está ocupada. Tente novamente em alguns segundos.' });
  }

  try {
    const sheet = presencasSheet_();

    // Um registro por dia em cada curso: o botão pode ser tocado de novo sem duplicar.
    const existente = readAttendances_(sheet).find(function (p) {
      return p.email === email && p.date === quando.date && sameCourseId_(p.courseId, cursoId);
    });
    if (existente) {
      return jsonResponse({
        ok: true,
        duplicate: true,
        presenca: existente,
        message: 'A presença de hoje neste curso já estava registrada.'
      });
    }

    const registro = {
      id: 'pr_' + Date.now().toString(36) + '_' + Utilities.getUuid().slice(0, 6),
      dataHora: quando.dataHora,
      date: quando.date,
      time: quando.time,
      email: email,
      name: info.nome,
      turma: info.turma,
      courseId: oficial ? oficial.id : cursoId,
      course: cursoNome,
      lesson: aula
    };

    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, PRESENCAS_HEADERS.length);
    range.setNumberFormat('@');
    range.setValues([[
      registro.id, registro.dataHora, registro.date, registro.time, registro.email,
      registro.name, registro.turma, registro.courseId, registro.course, registro.lesson
    ]]);

    return jsonResponse({ ok: true, created: true, presenca: registro });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Presenças do próprio aluno autenticado.
 */
function handleMyAttendancesAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session) {
    return jsonResponse({
      ok: false,
      code: 'SESSION_EXPIRED',
      error: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }

  const email = String(session.email || '').trim().toLowerCase();
  const presencas = readAttendances_(getPortalSpreadsheet_().getSheetByName(PRESENCAS_SHEET))
    .filter(function (p) { return p.email === email; });

  return jsonResponse({ ok: true, email: email, presencas: presencas, total: presencas.length });
}

/**
 * Lista completa de presenças para o professor (filtros são aplicados no portal).
 */
function handleListAttendancesAction_(payload) {
  const session = validateSession_(payload.token);
  if (!session || session.role !== 'professor') {
    return jsonResponse({
      ok: false,
      code: 'FORBIDDEN',
      error: 'Apenas o professor autenticado pode consultar as presenças dos alunos.'
    });
  }

  const presencas = readAttendances_(getPortalSpreadsheet_().getSheetByName(PRESENCAS_SHEET));
  return jsonResponse({ ok: true, presencas: presencas, total: presencas.length });
}

/**
 * Helper padronizado de resposta JSON
 */
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
