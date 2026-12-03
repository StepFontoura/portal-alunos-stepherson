# Documentação Técnica e Guia Prático de Implementação
## Portal dos Alunos — Prof. Stepherson Fontoura (Padrão SENAI)

**Versão:** 1.0  
**Data:** 30/11/2026  
**Autoria / Idealização:** Prof. Stepherson Fontoura  
**Stack Tecnológica:** HTML5, Tailwind CSS (CDN), JavaScript Vanilla (SPA Single-File), Google Sheets (CMS), Google Apps Script (API / LGPD), NotebookLM Studio e GitHub Pages.

---

## 1. Visão Geral e Arquitetura do Projeto

O **Portal dos Alunos** foi projetado sob o conceito de **Portal Híbrido (Vitrine Aberta + Área Restrita Sob Demanda)** em um único arquivo HTML (`index.html`), com custo zero de hospedagem e banco de dados gerenciado diretamente por planilhas do Google.

### 1.1. O que é Público vs. O que é Restrito

| Módulo do Portal | Acesso Visitante | Acesso Aluno (Logado) | Acesso Professor (Gestor) |
| :--- | :---: | :---: | :---: |
| **Oportunidades de Qualificação** (Planilha SENAI) | Livre | Livre | Livre |
| **Catálogo de Cursos & Ementas** | Livre (ver ementa) | Livre + Selo *Matriculado* | Acesso Total |
| **Galeria de Fotos das Turmas** | Leitura + Lightbox | Leitura + Publicar Foto | Leitura + Publicar + Moderar |
| **Links Úteis & Recursos** | Livre | Livre | Livre + Gerenciar |
| **Comunidade & Fórum** | Somente Leitura | Ler, Postar e Responder | Ler, Postar, Responder (Selo Docente) |
| **Sala de Aula (5 Seções Multimídia)** | Bloqueado (Abre Login) | Apenas Cursos Matriculados | Todos os Cursos |
| **Boletim de Acompanhamento** | Bloqueado (Abre Login) | Boletim Individual | Boletim de Toda a Turma |
| **Registro de Presença (Frequência)** | Bloqueado (Abre Login) | Registra a própria presença + grid de dias + PDF | Lista completa com filtro por dia, turma, aluno e curso |
| **Gestão CMS (4 Abas)** | Oculto | Oculto | Acesso Exclusivo |

### 1.2. Diagrama de Arquitetura e Fluxo de Dados

```text
+-----------------------------------------------------------------------+
|                    NAVEGADOR DO USUÁRIO (FRONT-END)                   |
|        Portal dos Alunos (index.html hospedado no GitHub Pages)       |
|   [Vitrine Pública]  [Sala de Aula]  [Galeria]  [Boletim]  [CMS]      |
+-----------------+----------------------------------+------------------+
                  |                                  |
    Leitura CSV   | (Somente Leitura / Público)      | HTTPS POST (Privado / LGPD)
    (Cursos)      v                                  v
+-----------------------------------+  +--------------------------------+
|  Google Planilha 1 (Pública)      |  |  Google Apps Script (Web App)  |
|  "Gestao_Cursos_SENAI"            |  |  Valida E-mail + CPF / Senha   |
|  Aba: Cursos (14 cursos ativos)   |  +---------------+----------------+
+-----------------------------------+                  |
                                                       v
                                       +--------------------------------+
                                       |  Google Planilha 2 (Privada)   |
                                       |  Abas: Cursos_Aulas, Usuarios, |
                                       |  Links_Uteis, Galeria, Notas   |
                                       +--------------------------------+
                                                       ^
                  +------------------------------------+
                  | Links incorporados (/preview e Forms)
+-----------------------------------------------------------------------+
|              ECOSSISTEMA DE CONTEÚDO (GOOGLE WORKSPACE)               |
|  [NotebookLM Studio: Vídeo/Áudio]  [Google Drive]  [Google Forms]     |
+-----------------------------------------------------------------------+
```

### 1.3. Identidade Visual Institucional (Paleta SENAI)

Para manter consistência profissional em futuras atualizações, utilize sempre os tokens de cor e tipografia abaixo:

* **Azul SENAI Primário:** `#004587` (Cabeçalhos, botões principais, destaques institucionais)
* **Azul SENAI Secundário / Hover:** `#005CA9`
* **Azul Marinho Profundo:** `#002F5D` (Botões de inscrição, gradientes do Hero e área de cursos)
* **Vermelho SENAI:** `#E30613` / Hover `#B9040F` (Detalhe de identidade: filete sob o cabeçalho e sobre o rodapé, borda superior dos painéis de destaque, barra dos títulos de seção, selo *SENAI*, progresso e botão do player de podcast)
* **Grafite Corporativo:** `#1E293B` (Títulos principais e textos de alto contraste)
* **Fundo Geral (Cinza Claro):** `#F1F5F9` e `#F4F6F9` (Área de cards)
* **Âmbar / Destaque Pedagógico:** `#F59E0B` / Hover `#D97706` (Botões de ação, selos do professor e alertas)
* **Verde Esmeralda (Status Positivo):** `#10B981` (Barras de vagas, selo *Inscrições Abertas*, *Matriculado*)
* **Tipografia:** `Plus Jakarta Sans` (Títulos e KPIs) e `Inter` (Corpo de texto e tabelas).

O vermelho entra sempre como **detalhe de 3 px** (classes `.brand-rule` e `.red-edge`) sobre o azul, sem virar cor de fundo: reforça a identidade SENAI sem competir com o conteúdo e sem sugerir vínculo institucional do portal, que é de natureza privada do professor.

---

## 2. Passo 1: Preparação das Mídias no NotebookLM e Google Drive

Antes de cadastrar uma aula na planilha, prepare os objetos educacionais no **Estúdio do NotebookLM**:

1. **Crie um caderno no NotebookLM** com a apostila, slides e referências da aula.
2. **Gere os artefatos no Estúdio:**
   * **Video Overview (Vídeo Explicativo):** Faça o download do arquivo `.mp4`.
   * **Audio Overview (Resumo em Áudio / Podcast):** Faça o download do arquivo `.wav` ou `.mp3`.
3. **Hospede no Google Drive (ou pasta do repositório GitHub):**
   * Crie uma pasta no Google Drive chamada `Portal_Alunos_Midias` com permissão *"Qualquer pessoa com o link pode ver"*.
   * Suba o vídeo (`.mp4`), o áudio (`.mp3`/`.wav`) e a apostila (`.pdf`).
   * **Truque para Embed (Incorporação Direta):** Ao copiar o link de compartilhamento do Google Drive, troque o final `/view?usp=sharing` por `/preview`.
     * *Exemplo:* `https://drive.google.com/file/d/ID_DO_ARQUIVO/preview`
4. **Slides e Avaliações:**
   * **Google Slides:** Em *Arquivo → Compartilhar → Publicar na Web → Incorporar*, copie a URL do `iframe`.
   * **Google Forms:** Ative a opção *"Criar teste"* nas configurações do formulário e vincule a resposta à aba `Notas` da sua planilha privada.
   * **Quiz Nativo (recomendado):** cole as questões em HTML ou Apps Script no campo **Questões do Quiz Nativo** do CMS (seção 5.3.1). O portal lê o código, monta o quiz e grava a nota direto na aba `Notas` — o Google Forms não devolve nota para o boletim.

---

## 3. Passo 2: Modelagem das Google Planilhas (Base de Dados)

O portal trabalha com **duas planilhas independentes** para separar o que é público (vitrine de cursos abertos) do que é sensível (CPFs e notas dos alunos).

### 3.1. Planilha 1 — Oportunidades de Qualificação (Somente Leitura)

Esta planilha já está em produção e **não deve ter sua estrutura alterada**:

* **ID da Planilha:** `11vtN3EGUCG_DmNdDtJ1klIna3qujaH9i7e1FVRpAFEA`
* **Aba utilizada:** `Cursos` (`gid=0`)
* **Endpoints CSV utilizados pelo JavaScript** (`APP_CONFIG.PORTAL_CURSOS_SHEET_ID` / `PORTAL_CURSOS_SHEET_GID`):
  ```text
  https://docs.google.com/spreadsheets/d/11vtN3EGUCG_DmNdDtJ1klIna3qujaH9i7e1FVRpAFEA/gviz/tq?tqx=out:csv&gid=0
  https://docs.google.com/spreadsheets/d/11vtN3EGUCG_DmNdDtJ1klIna3qujaH9i7e1FVRpAFEA/export?format=csv&gid=0
  ```
  O primeiro é o principal; o segundo só é tentado se o primeiro falhar. Ambos são lidos direto
  no navegador (CORS liberado pelo Google) e exigem apenas permissão de leitura por link.
* **Colunas mapeadas automaticamente pelo código:**
  `ID` | `Curso` | `Carga Horaria` | `Inicio` | `Termino` | `Turno` | `Vagas Totais` | `Vagas Preenchidas` | `Status` | `Link do Grupo`
* **Regras de negócio aplicadas no portal:**
  1. Filtra exclusivamente linhas onde `Status` = `Ativo`.
  2. Calcula `Vagas Restantes = Vagas Totais - Vagas Preenchidas`.
  3. Exibe o selo `INSCRIÇÕES ABERTAS` (verde) se restarem vagas, ou `VAGAS ESGOTADAS` (vermelho) se for `0`.
  4. O botão **Fazer inscrição** abre, em nova aba, a **ficha de inscrição** do Portal de Cursos (`APP_CONFIG.PORTAL_INSCRICAO_URL` = `https://stepfontoura.github.io/Portal-de-Cursos/`): o interessado informa nome, e-mail, CPF e WhatsApp e anexa RG/CNH, CPF e comprovante de residência. O botão é o mesmo em todos os cards e não depende de nenhuma célula da planilha.
  5. A coluna `Link do Grupo` é lida (`idxLink`) e guardada em `course.link`, mas **não** alimenta o botão da vitrine: o grupo de WhatsApp é liberado apenas para os alunos já matriculados.

### 3.2. Planilha 2 — Base Privada do Portal dos Alunos (6 abas + sessões)

Crie uma nova Google Planilha **privada** (sem compartilhamento público) com as seguintes abas:

#### Aba 0: `Cursos` (única aba que pode ser publicada)
| ID | Curso | Carga_Horaria | Inicio | Termino | Turno | Vagas | Preenchidas | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | Fundamentos da Oratória | A definir | A definir | A definir | A definir | 30 | 0 | Ativo |

Essa aba é um **catálogo auxiliar** e **não alimenta mais a vitrine** *Cursos disponíveis*:
ela vem integralmente da Planilha 1 (Portal de Cursos), em modo somente leitura (seção 3.1).
Não é necessário cadastrar cursos aqui para que eles apareçam no portal do aluno. O menu
**Portal SENAI → 2. Inserir Catálogo de Cursos** continua disponível para manter esse
catálogo auxiliar, sem tocar nas linhas existentes.

#### Aba 1: `Cursos_Aulas`
| Curso_ID | Nome_Curso | Area | Carga_Horaria | Nr_Aula | Titulo_Aula | Link_Slides | Link_Video | Link_Audio | Link_PDF | Link_Forms | Quiz_JSON |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `logistica` | Gestão de Logística & WMS | Logística | 60h | AULA 01 | Conferência Cega | `url...` | `url...` | `url...` | `url...` | `url...` | *(`[{q, opts, ans, comment, optComments}]`)* |

#### Aba 1.b: `Disciplinas`
| ID | Curso_ID | Nome_Curso | Disciplina | Carga_Horaria | Ordem |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `d_log_1` | `logistica` | Gestão de Logística & WMS | Fundamentos da Logística e Cadeia de Suprimentos | `20h` | `1` |
| `d_log_2` | `logistica` | Gestão de Logística & WMS | Recebimento, Armazenagem e WMS | `20h` | `2` |

**Modelo pedagógico:** curso → disciplinas → aulas.

* A disciplina pertence ao **curso**, nunca a uma turma: turma é uma instância do curso, então
  toda turma usa a mesma grade e as turmas que abrirem depois — mesmo quando o curso se repete
  no ano letivo com outro código — já herdam as disciplinas cadastradas.
* Aba no layout antigo (com a coluna `Turma`, D) é migrada automaticamente: a coluna é removida
  na primeira leitura da aba, para nenhum vínculo antigo prender a disciplina a uma turma.
* Cada aula aponta para uma disciplina pela coluna **M — `Disciplina_ID`** da aba
  `Cursos_Aulas`; a aula sem vínculo continua válida e apenas não exibe o selo na sala.
* `Ordem` numera as disciplinas do curso (preenchida automaticamente no cadastro).
* Excluir uma disciplina **desvincula** as aulas que apontavam para ela — as aulas não são
  apagadas, só voltam a ficar “sem disciplina”.
* Em planilha que já está em uso, `setupPortalSENAI()` acrescenta a coluna M sem tocar nas
  aulas existentes; a aba `Disciplinas` é criada com dados de exemplo apenas quando está vazia.
* A coluna **N — `Videos_Extra`** guarda os vídeos complementares da aula: até 6 links, um por
  linha na célula, escolhidos no CMS em **Vídeos Complementares**. A videoaula principal continua
  em `Link_Video` (coluna H) e abre no player; os complementares aparecem abaixo dela na sala do
  aluno como `02.1 – Vídeo Complementar 01`, `02.2 – Vídeo Complementar 02`… e podem ser tocados
  no mesmo player ou abertos em nova aba.

#### Aba 2: `Usuarios` (Acesso Restrito via Apps Script)
| Email | CPF_ou_Senha | Nome_Completo | Perfil | Turma | Cursos_Liberados | Cursos_Pendentes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `lucas.mendes@aluno.senai.br` | `00000000000` | Lucas Mendes | `aluno` | `LOG-2026-N` | `logistica,logica` | *(vazio)* |
| `ana.carolina@aluno.senai.br` | `11111111111` | Ana Carolina | `aluno` | `INF-2026-M` | `logica` | `marketing digital` |
| `stepherson@senai.br` | `SuaSenhaForte` | Prof. Stepherson Fontoura | `professor` | `DOCENTE` | `TODOS` | *(vazio)* |

> **Atenção:** A coluna `Cursos_Liberados` aceita múltiplos IDs separados por vírgula, permitindo que um mesmo aluno esteja matriculado em vários cursos simultaneamente.

> **Coluna G — `Cursos_Pendentes`:** o auto-cadastro do aluno **não libera nada**. Ele grava
> ali o(s) curso(s) pedido(s) e o aluno recebe a mensagem de que o pedido aguardou liberação.
> No CMS, o professor marca os cursos e salva: a API preenche `Cursos_Liberados` e **limpa**
> `Cursos_Pendentes` na mesma operação. A coluna é criada automaticamente na primeira vez que
> o portal precisa dela — em planilha nova, `setupPortalSENAI()` já a cria como cabeçalho vazio.

> **Editar e excluir aluno (guia 3 do CMS):** o botão **Editar** abre a janela do aluno com
> **nome, e-mail, CPF, turma e cursos liberados**, e a ação `updateUser` regrava a linha inteira — é
> assim que o professor corrige uma turma ou um curso escolhido por engano sem pedir um novo
> cadastro ao aluno (o pedido pendente é limpo no mesmo save). Se o e-mail mudar, o Apps Script reescreve também
> a coluna de e-mail das abas `Notas` e `Presencas`, para o aluno não perder o próprio histórico.
> O botão **Excluir** (ação `deleteUser`) apaga a linha da aba `Usuarios`: o aluno deixa de entrar
> no portal, mas as notas e presenças já lançadas continuam na planilha. Nenhuma das duas ações
> toca na linha do professor.

#### Aba 3: `Links_Uteis`
| ID | Titulo | Categoria | Descricao | URL |
| :--- | :--- | :--- | :--- | :--- |
| `l1` | Portugol Web Studio | Programação | Ambiente online para algoritmos | `https://portugol.dev` |

#### Aba 4: `Galeria_Fotos`
| ID | Autor | Perfil | DataHora | Turma | Curso_ID | Nome_Curso | Observacao | URL_Imagem |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ph1` | Prof. Stepherson | `professor` | `28/11/2026 20:15` | `LOG-2026-N` | `logistica` | Gestão de Logística & WMS | Prática WMS | `url...` |

#### Aba 5: `Notas`
| Email_Aluno | CPF | Curso_ID | Nome_Curso | Aula | Data | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `lucas.mendes@aluno.senai.br` | `00000000000` | `logistica` | Gestão de Logística & WMS | AULA 01 | `28/11/2026` | `9.0` |

Cada quiz finalizado grava a linha do aluno com a aula no formato `AULA 07 - Título`.
A nota é **definitiva**: o primeiro envio do quiz é o que vale no boletim. O portal trava o quiz
depois do envio (sem refazer) e o próprio Apps Script devolve a nota já registrada caso chegue
uma segunda tentativa do aluno; só o professor pode lançar ou corrigir uma nota manualmente.
No **Meu Boletim** essa nota aparece como **Atividade da Aula 07** (`X` = `Nr_Aula` da aula dada),
e a lista completa alimenta a **média final do curso**: pela regra SENAI MSEP o aluno é
**aprovado com média ≥ 6,1** e fica em **recuperação** abaixo disso.

#### Aba 6: `Presencas`
| ID | DataHora | Data | Hora | Email_Aluno | Nome_Aluno | Turma | Curso_ID | Nome_Curso | Aula |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pr_exemplo_1` | `28/11/2026 19:12` | `28/11/2026` | `19:12` | `lucas.mendes@aluno.senai.br` | Lucas Mendes | `LOG-2026-N` | `logistica` | Gestão de Logística & WMS | `AULA 01 - Recebimento, Conferência Cega e WMS` |

O aluno registra a presença no próprio perfil, na aula do **curso ativo**. A ação
`registrarPresenca` exige token de sessão, recusa curso que não esteja em
`Cursos_Liberados` e grava **data e hora do servidor**, **nome completo** e **e-mail**
lidos da sessão e da aba `Usuarios` (não do navegador). Só é aceito **um registro por
aluno/curso/dia** — o botão pode ser tocado de novo sem duplicar. `minhasPresencas`
devolve as presenças do aluno autenticado e `listarPresencas` (token docente) devolve a
aba completa, que o professor filtra no portal por **dia, turma, aluno e curso**. Os dias
registrados formam o **grid de frequência** exibido junto ao boletim, e o botão
**Imprimir / PDF** monta boletim + lista de presenças no mesmo documento A4.

#### Aba 7: `Sessoes` (controle interno)

Criada automaticamente pelo script. Guarda apenas o **hash SHA-256** dos tokens emitidos
no login, com e-mail, perfil e data de expiração — nenhum token em texto puro é gravado
na planilha. Não é exposta ao portal e não precisa ser editada manualmente.

---

## 4. Passo 3: Segurança (LGPD) e Autenticação com Google Apps Script

> **Regra Crítica de Segurança:** Nunca publique a aba `Usuarios` como CSV público. Caso contrário, qualquer pessoa poderia inspecionar o código-fonte do site e baixar os CPFs de todos os alunos.

Para autenticar com segurança e custo zero, utilize o **Google Apps Script** como intermediário (API):

### 4.1. Como configurar na prática
1. Abra a **Planilha 2 (Privada)**.
2. No menu superior, clique em **Extensões → Apps Script**.
3. Apague o conteúdo inicial e cole **todo** o arquivo `google_apps_script_setup_api_da_planilha_de_gest_o.js` deste repositório e salve.

> O script completo (criação das abas + API) fica nesse arquivo, e não mais embutido nesta
documentação, para que ninguém copie uma versão desatualizada do código. Ele já implementa:
>
> * **Token de sessão** por login (256 bits), com apenas o hash SHA-256 gravado na aba `Sessoes` e validade de 8 horas.
> * **Limite de tentativas**: 5 falhas por e-mail bloqueiam novas tentativas por 15 minutos.
> * **Presença autenticada**: `registrarPresenca` exige token, valida o curso liberado e grava data/hora do servidor + nome completo + e-mail direto na aba `Presencas` (um registro por aluno/curso/dia). `minhasPresencas` devolve só as do aluno; `listarPresencas` só responde ao token docente.
> * **Gravação de notas autenticada**: `saveGrade` exige token válido, o aluno só grava a própria nota e o quiz é de **envio único** (a nota registrada é devolvida em vez de sobrescrita; o professor continua podendo corrigir). A nota do aluno é **calculada no servidor**: o portal envia as respostas (`answers`) e o Apps Script corrige com o gabarito da coluna `Quiz_JSON`; enviar um `score` forjado não muda a nota da planilha.
> * **Leitura das próprias notas**: `minhasNotas` (exige token) devolve as notas do aluno autenticado. Ao restaurar a sessão o portal consulta essa ação na planilha; o espelho guardado no navegador tem apenas as notas do aluno logado, é limpo no logout e só é usado quando a planilha não responde.
> * **Notas da turma**: `listarNotas` (exige token docente) devolve a aba `Notas` completa. Ao restaurar a sessão do professor o portal chama essa ação e mantém as notas apenas na memória, sem gravar nada no navegador.
> * **Gestão de notas**: `createGrade`, `updateGrade` e `deleteGrade` (token docente) permitem lançar, corrigir e excluir notas na aba Notas. A coluna `ID` (H) identifica cada linha; as notas antigas recebem ID automaticamente na primeira consulta de `listarNotas`.
> * **Disciplinas**: `listarDisciplinas` (exige token — o aluno recebe só as disciplinas dos cursos liberados, o professor recebe a grade completa), `addDisciplina`, `updateDisciplina` e `deleteDisciplina` (token docente). O `addLesson` valida se a disciplina existe e pertence ao curso antes de gravar a coluna `Disciplina_ID`; excluir uma disciplina desvincula as aulas em vez de apagá-las.
> * **Edição de aula**: `updateLesson` (token docente) altera uma aula já cadastrada — localizada por `cursoId` + `nrAula` — regravando título, links, disciplina e os vídeos complementares na mesma linha, sem recriar a aula. Quando o CMS não envia `quiz`, as questões que já estão na planilha são mantidas; a troca com os vídeos complementares entra na área **Aulas do curso selecionado** (aba 1 do CMS).
> * **Logout revoga o token**: a ação `logout`, chamada pelo botão **Sair**, apaga o hash do token da aba `Sessoes`.
> * **Galeria e links na planilha**: `listarLinks`, `addLink` e `removeLink` (+ `listarGaleria`, `publicarFoto`, `removerFoto`). A foto é enviada em base64, sobe para a pasta **Portal dos Alunos — Galeria de Fotos** no Drive e a aba `Galeria_Fotos` guarda **apenas a URL pública** do arquivo. Leitura pública; escrita com token (publicar foto: aluno ou professor; o resto: professor). O aluno só publica foto de curso que está em `Cursos_Liberados` na aba `Usuarios` (`TODOS` libera todos); o professor publica em qualquer curso. Enquanto a implantação não for republicada, o `index.html` mantém os dados locais como fallback.
>
> **Permissão do Drive (obrigatória para a galeria):** depois de colar este arquivo, execute
> uma vez a função `testarGaleriaDrive` (**Executar → testarGaleriaDrive**) e aceite o acesso ao
> Drive. O retorno mostra o nome, o ID e o link da pasta **Portal dos Alunos — Galeria de Fotos**,
> criada no seu Drive. Sem esse aceite, publicar foto falha com
> `Você não tem permissão para chamar DriveApp...`; nesse caso o portal exibe a instrução de
> reautorizar em vez de um erro cru. Publique a nova versão da implantação **depois** do aceite.

> **Criar a planilha sem digitar nada:** em um projeto **autônomo** (script.google.com),
> rode `criarPlanilhaDoPortal()`. Ele cria a planilha no Drive, monta todas as abas com o
> catálogo de cursos e grava o ID nas propriedades do script — `getPortalSpreadsheet_()`
> passa a resolver a planilha em qualquer execução, inclusive na API publicada. A URL
> aparece em **Execução → Registros**.

4. Execute a função `setupPortalSENAI` (**Executar** no editor ou menu **Portal SENAI → 1. Criar / Atualizar Abas**).
   Ela é **não destrutiva**: cria apenas as abas que faltam, confere o cabeçalho das existentes
   e preserva todos os registros de uma planilha que já esteja em uso. Os dados de exemplo entram
   somente em abas novas ou vazias. Em planilha nova, a aba `Usuarios` já nasce com a coluna
   `Cursos_Pendentes` (G); em planilha antiga, a coluna é acrescentada sem mexer nas linhas.
   A aba `Disciplinas` é criada com as disciplinas de exemplo (Logística, Lógica, IA e SST) e
   é a fonte do vínculo “aula → disciplina” usado na sala de aula.
   A aba `Cursos` já vem com o catálogo de 34 cursos.
   Em planilha que já existia, use **Portal SENAI → 2. Inserir Catálogo de Cursos** para
   complementar a aba `Cursos` sem duplicar nem apagar linhas.
5. Clique em **Implantar → Nova implantação → Tipo: App da Web**.
6. Configure:
   * **Executar como:** *Eu (sua conta Google)*.
   * **Quem pode acessar:** *Qualquer pessoa*.
7. Copie a **URL do App da Web** gerada e use-a no `fetch()` da função de login no front-end.

---

## 5. Passo 4: Anatomia do Código Front-End (`index.html`)

Todo o portal foi construído como uma **SPA (Single Page Application)** em arquivo único (`index.html`), sem necessidade de Node.js, build ou servidores pagos.

### 5.1. Navegação SPA e Redirecionamento Pós-Login
* As telas são seções `<section id="view-...">` alternadas pela função `navigateTo(view)`.
* Quando um visitante tenta acessar uma área restrita (ex.: clicar em *Acessar Aulas*, *Meu Boletim* ou *+ Compartilhar Foto*), o portal:
  1. Salva a intenção do usuário na variável global `pendingAction`.
  2. Abre o modal de login (`openLoginModal`) explicando o motivo.
  3. Após autenticar, executa automaticamente `pendingAction()`, levando o aluno direto ao destino sem perder o contexto.
* A sessão fica mantida na aba do navegador via `sessionStorage.setItem('senai_hybrid_user', ...)`, incluindo o `sessionToken` devolvido pelo Apps Script — usado para autenticar a gravação de notas no quiz.
* O botão **Sair** (`handleLogout`) limpa a sessão local e chama a ação `logout` do Apps Script, que revoga o token antes do vencimento de 8 horas. O mesmo botão aparece no cabeçalho e no menu mobile (`#mobile-logout-btn`), visível apenas para quem está logado.
* As ações de gestão (`deletePhoto`, `toggleCourseOpen`, `addCmsUser`, `addCmsLesson`, `addCmsLink`, `removeCmsLink`) validam o perfil com `requireProfessor()` antes de alterar qualquer dado — esconder o botão no menu não é a única barreira.

### 5.2. Módulo "Oportunidades de Qualificação" (Integração Planilha SENAI)
* **Leitura ao Vivo (somente leitura):** A função `syncPortalCoursesFromSheet()` chama `fetchPortalCoursesLive()`, que baixa o CSV da planilha do **Portal de Cursos** (`11vtN3EGUCG_DmNdDtJ1klIna3qujaH9i7e1FVRpAFEA`, `gid=0`) via `gviz` — com `export?format=csv` como reserva — e converte o texto com `parseCsvRows()` / `parseCoursesFromCsv()`. Nenhuma escrita é enviada à planilha.
* **Replicação fiel:** A vitrine mostra exatamente os cursos com `Status = Ativo` daquela planilha (nome, carga horária, início/término, turno, vagas totais/preenchidas). O portal do aluno não é fonte de dados de cursos.
* **Inscrição separada do grupo:** O botão **Fazer inscrição** aponta para a ficha de inscrição do Portal de Cursos (com envio de documentos). O `Link do Grupo` da planilha fica reservado aos alunos já matriculados e não é exposto nos cards.
* **Carregamento Instantâneo (Fallback):** Os 14 cursos ativos já vêm pré-carregados no array `portalCoursesData` (espelho da última leitura) para evitar tela em branco caso a rede do aluno bloqueie momentaneamente o Google Sheets.
* **Filtros em Tempo Real:** A função `renderPortalCourses()` aplica simultaneamente busca textual, filtro de turno (`Todos`, `Vespertino`, `Noturno`), toggle `Somente com vagas` e ordenação (`data de início`, `mais vagas`, `carga horária` ou `alfabética`).

### 5.3. Sala de Aula Multimídia (As 5 Seções)
1. **01 — Slides:** Navegação por lâminas com suporte nativo à API `element.requestFullscreen()` para projeção em tela cheia.
2. **02 — Videoaula:** Player HTML5 com seletor de velocidade (`1x`, `1.25x`, `1.5x`, `2x`) e tela cheia.
3. **03 — Áudio / Podcast com Estúdio em Loop:**
   * O player é um painel próprio no padrão SENAI (azul institucional, faixa e detalhes vermelhos), com disco do episódio, forma de onda, progresso em vermelho e controles de velocidade.
   * A fileira de controles separa o transporte (play, `− 15s`, `+ 15s` e *Abrir áudio ↗*) da faixa de velocidade; em telas estreitas o seletor de velocidade ocupa a linha inteira, sem quebrar o botão de play.
   * A animação (onda do disco, anel tracejado em rotação, faixa superior e pulso do indicador) é controlada exclusivamente por CSS `@keyframes` vinculados à classe `.is-playing`, ativada pelos eventos `play`/`pause`/`ended` do `<audio>`.
   * Os listeners `play`, `pause` e `ended` do elemento `<audio>` adicionam ou removem `.is-playing` automaticamente, garantindo que o loop só rode enquanto o áudio estiver tocando.
4. **04 — Apostila & Caderno de Anotações:** Layout dividido (*split view*) com leitura à esquerda e bloco de notas à direita salvo automaticamente no `localStorage` com chave composta: `notes_{email}_{courseId}_{lessonIdx}`.
5. **05 — Quiz Avaliativo:** Alternador entre **Quiz Nativo** (corrige na hora, calcula nota de `0` a `10` e injeta no Boletim) e **Google Forms Embutido**.

A sala exibe a **disciplina em curso** no cabeçalho da aula (selo ao lado do título), resolvida
pelo vínculo `Disciplina_ID` da aula com a aba `Disciplinas`. O vínculo é escolhido no CMS, no
formulário **+ Adicionar Aula**; aulas antigas, sem vínculo, seguem funcionando normalmente.

#### 5.3.1 Como publicar o Quiz Nativo (HTML ou Apps Script)

Na aba **1 do CMS**, abaixo do link do Google Forms, o professor cola as questões no campo
**Questões do Quiz Nativo** e o portal transforma o código em quiz nativo: o aluno responde,
vê o comentário de cada alternativa e a nota cai na aba `Notas` e no **Meu Boletim**.
O código **não é executado** — o HTML é lido com `DOMParser` (sem scripts) e o Apps Script por
um leitor de literais próprio (`readQuizLiteral_`), então nada roda no navegador do aluno.

Formato HTML (cada questão é um bloco `.questao`):

```html
<div class="questao" data-correta="B">
  <p class="enunciado">Qual é o objetivo da conferência cega?</p>
  <ul>
    <li data-alt="A" data-comentario="Ela depende da nota fiscal.">Acelerar a conferência</li>
    <li data-alt="B" data-comentario="É exatamente o objetivo.">Contar sem olhar a nota fiscal</li>
    <li data-alt="C" data-comentario="Não é uma etapa do recebimento.">Dispensar o inventário</li>
  </ul>
  <p class="comentario">A contagem cega evita induzir o conferente.</p>
</div>
```

Formato Apps Script / lista:

```js
[
  {
    q: 'Qual é o objetivo da conferência cega?',
    opts: ['Acelerar a conferência', 'Contar sem olhar a nota fiscal', 'Dispensar o inventário'],
    ans: 1,
    comment: 'A contagem cega evita induzir o conferente.',
    optComments: ['Ela depende da nota fiscal.', 'É exatamente o objetivo.', 'Não é uma etapa do recebimento.']
  }
]
```

* `ans` / `data-correta` aceita índice (`0`, `1`), letra (`"B"`) ou o texto exato da alternativa.
* `comment` é o comentário geral da questão; `optComments` (ou `data-comentario` em cada `li`)
  comenta alternativa por alternativa — os dois aparecem para o aluno ao finalizar.
* Limites validados no CMS e na API: 1 a 40 questões por aula e 2 a 8 alternativas por questão.
* As questões ficam na coluna `Quiz_JSON` da aba `Cursos_Aulas` e voltam para a sala de aula em
  `listAulas`; se o código tiver erro (gabarito inválido, aspas abertas), o CMS avisa e **não**
  cadastra a aula, evitando nota errada no boletim.
* O envio é **único**: ao finalizar, o quiz mostra o gabarito comentado, grava a nota na aba
  `Notas` e trava — o botão de reenvio desaparece e a mesma aula não aceita outra nota do aluno.
  Se a gravação na planilha falhar, nada é registrado e o quiz volta a ficar disponível.
* Ao reabrir a aba, a sessão é restaurada e o portal busca as notas de novo na planilha
  (`minhasNotas`); o espelho em `localStorage` guarda só as notas do aluno logado, é apagado
  no logout e serve apenas como fallback se a consulta falhar. O espelho leva o horário da
  última leitura (`updatedAt`): o boletim mostra "Notas atualizadas em …", avisa quando exibe
  dados salvos por falta de conexão e oferece **Atualizar agora**. A sincronização repete
  sozinha as chamadas de leitura e de `saveGrade` quando a rede ou o Google falham, e relê a
  planilha ao voltar a internet ou ao reabrir a aba do boletim depois de 2 minutos.
* No **Meu Boletim** cada nota aparece como **Atividade da Aula X** (`X` = `Nr_Aula`) e a seção
  **Média final do curso** mostra a média das atividades daquele curso com a situação:
  **aprovado a partir de 6,1** (padrão SENAI MSEP) ou **recuperação** abaixo disso.

### 5.4. Galeria de Fotos das Turmas e Regra de Legenda Automática
* Qualquer visitante visualiza as fotos, filtra por **Curso** ou **Turma** e amplia no **Lightbox** em tela cheia.
* Ao clicar em **+ Compartilhar Foto da Turma** (exige login), o sistema lê a imagem selecionada via `FileReader` (`readAsDataURL`) e gera automaticamente a legenda oficial através da função `buildOfficialCaption(photo)`:
  ```text
  [Nome do Usuário Logado] • [DD/MM/AAAA HH:mm] • Turma [Turma] • [Nome do Curso]
  ```
* O perfil **Professor** possui permissão extra para moderar e remover fotos tanto diretamente nos cards quanto na **Aba 5 do CMS**.

---

## 6. Passo 5: Publicação Gratuita no GitHub Pages

Siga este roteiro prático para colocar o portal no ar:

1. **Crie um repositório no GitHub** (ex.: `portal-alunos-stepherson`), marcado como **Public**.
2. **Envie o repositório local** (o arquivo principal já está nomeado como `index.html` na raiz):
   ```bash
   git remote add origin https://github.com/SEU_USUARIO/portal-alunos-stepherson.git
   git push -u origin main
   ```
   As mídias de `01 - CURSOS/` não são enviadas: elas ficam no Google Drive (veja `.gitignore`).
3. **Ative o GitHub Pages:**
   * Acesse **Settings → Pages**.
   * Em *Build and deployment → Source*, selecione **Deploy from a branch**.
   * Em *Branch*, escolha `main` e pasta `/ (root)`, depois clique em **Save**.
4. Aguarde cerca de 1 a 2 minutos. O endereço público ficará disponível em:
   `https://SEU_USUARIO.github.io/portal-alunos-stepherson/`
   Com o domínio próprio configurado (§6.1), esse endereço passa a responder **301**
   para `https://professorstepfontoura.com.br/` — os links antigos continuam válidos.

### 6.1. Domínio próprio `professorstepfontoura.com.br`

**No ar desde 02/12/2026.** O portal é servido em `https://professorstepfontoura.com.br/`
e o endereço antigo `https://stepfontoura.github.io/portal-alunos-stepherson/` responde
**301** para ele, então links já divulgados continuam funcionando.

| Item | Situação verificada |
| :--- | :--- |
| Nameservers | `a.auto.dns.br` e `b.auto.dns.br` (Registro.br), zona publicada (serial `2026336024`) |
| Ápice `@` | quatro registros **A** do GitHub Pages (`185.199.108.153` a `185.199.111.153`) |
| `www` | **CNAME** → `stepfontoura.github.io`, com 301 para o ápice |
| Certificado | Let's Encrypt `CN=professorstepfontoura.com.br`, emitido em 02/12/2026, válido até 02/03/2027 (o GitHub renova sozinho) |
| `CNAME` no repositório | `professorstepfontoura.com.br`, commit `cb0e70f` — **não apague**: é esse arquivo que mantém o domínio configurado |
| HTTPS obrigatório | **Enforce HTTPS** marcado em 02/12/2026: `http://` responde **301** para `https://` |

Para refazer a configuração (domínio novo ou migração):

1. **DNS no Registro.br** (*Meus Domínios → professorstepfontoura.com.br → DNS*):

   | Nome | Tipo | Dados |
   | :--- | :--- | :--- |
   | `@` (ou em branco) | A | `185.199.108.153` |
   | `@` | A | `185.199.109.153` |
   | `@` | A | `185.199.110.153` |
   | `@` | A | `185.199.111.153` |
   | `www` | CNAME | `stepfontoura.github.io` |

   O ápice (sem `www`) não aceita CNAME, por isso os quatro registros A do GitHub Pages.
   Opcionalmente, quatro `AAAA` no `@` (`2606:50c0:8000::153`, `2606:50c0:8001::153`,
   `2606:50c0:8002::153` e `2606:50c0:8003::153`) habilitam IPv6 — hoje a zona não tem nenhum.
   Use `@` (ou deixe o campo vazio) no nome: repetir o domínio completo em cada linha, como
   `www.professorstepfontoura.com.br`, cria registros em nomes que não existem.
2. **GitHub Pages:** *Settings → Pages → Custom domain* = `professorstepfontoura.com.br` e
   **Save** — é esse passo que grava o arquivo `CNAME` na raiz do repositório. Espere a
   checagem de DNS ficar verde e **marque Enforce HTTPS** (passo 6).
3. **Ordem importa:** configure o domínio em *Settings → Pages* **só depois** que o DNS
   apontar para o GitHub. Na ordem inversa, `stepfontoura.github.io/portal-alunos-stepherson/`
   passa a redirecionar (301) para um domínio que ainda não resolve e o portal fica fora do ar
   para os alunos. Foi o que aconteceu em 02/12: o `CNAME` foi removido no commit `22d3498`
   para o link antigo voltar a responder e recriado quando a zona publicou (`cb0e70f`).
4. **Proteção contra tomada do domínio:** em *Settings → Pages* da conta, cadastre o domínio
   em **Verified domains** e crie o TXT `_github-pages-challenge-StepFontoura` com o valor
   indicado pelo GitHub.
5. O `index.html` não usa caminho absoluto (`/algo`), então saiu do subcaminho
   `/portal-alunos-stepherson/` para a raiz do domínio sem ajustes. O botão **Fazer
   inscrição** continua apontando para `https://stepfontoura.github.io/Portal-de-Cursos/`,
   que é outro repositório e não é afetado por este domínio. O Apps Script responde
   `Access-Control-Allow-Origin: *`, então a API da planilha funciona igual na origem nova,
   sem precisar republicar nem mexer nas permissões da implantação.
6. **Enforce HTTPS:** com o certificado emitido, marque a caixa em *Settings → Pages* e
   confirme que `http://professorstepfontoura.com.br/` responde **301** para `https://`.

#### Pendências e efeitos colaterais da troca de endereço

* **HTTPS obrigatório ativo:** com **Enforce HTTPS** marcado, `http://professorstepfontoura.com.br/`
  responde **301** para `https://` e o link antigo passou a terminar em endereço seguro.
  O GitHub propaga a mudança nos edges em alguns minutos: se um teste logo depois de marcar
  a caixa ainda devolver 200 em `http://`, repita com `Cache-Control: no-cache`.
* **Todo mundo precisa entrar de novo:** `sessionStorage` e `localStorage` são por origem,
  então a sessão aberta em `stepfontoura.github.io` não vale no domínio novo. Respostas de
  quiz pendentes, anotações de aula e o espelho de notas guardados no navegador **não**
  migram para a origem nova.
* **Nenhum AAAA no ápice:** o IPv6 chega apenas por `www`, que é CNAME para
  `stepfontoura.github.io`.

---

## 7. Checklist de Testes e Solução de Problemas (Troubleshooting)

### 7.1. Checklist Antes de Divulgar aos Alunos
- [ ] Testar a página inicial em aba anônima (modo Visitante) verificando se os cursos abertos, ementas, galeria e links úteis carregam sem pedir login.
- [ ] Testar login de **Aluno** digitando CPF com pontos e traços (confirmar se o campo limpa automaticamente para 11 dígitos).
- [ ] Confirmar que um aluno matriculado em 2 cursos não consegue abrir as aulas de um 3º curso.
- [ ] Responder a um Quiz Nativo e conferir se a nota aparece imediatamente em **Meu Boletim**.
- [ ] Testar upload de foto na Galeria e conferir a legenda concatenada (`Nome • Data/Hora • Turma • Curso`).
- [ ] Testar login de **Professor** e verificar se a aba **Gestão (CMS)** e o **Boletim da Turma** ficam visíveis.

### 7.2. Solução de Problemas Comuns

| Sintoma | Causa Provável | Como Resolver |
| :--- | :--- | :--- |
| **Cursos da planilha não atualizam ao vivo** | Planilha não está visível para *"Qualquer pessoa com o link"* ou nome da aba mudou. | Verifique se a aba se chama exatamente `Cursos` e se o compartilhamento de leitura está ativo. |
| **Vídeo ou PDF do Google Drive aparece com erro de permissão** | Arquivo no Drive está restrito apenas ao proprietário. | Altere o compartilhamento do arquivo para *"Qualquer pessoa com o link (Leitor)"* e use `/preview` no final da URL. |
| **Login do Apps Script falha com erro de CORS** | No `fetch()`, foi enviado cabeçalho `Content-Type: application/json` (que dispara *preflight* bloqueado pelo Google). | Envie a requisição `POST` com `Content-Type: text/plain;charset=utf-8` contendo o `JSON.stringify(...)` no `body`. |
| **Aluno não consegue logar com CPF** | CPF cadastrado na planilha sem o zero à esquerda (planilha formatou como número). | Formate a coluna `CPF_ou_Senha` na Google Planilha como **Texto simples** (*Formatar → Número → Texto simples*). |