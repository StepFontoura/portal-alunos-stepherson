# Portal dos Alunos — SENAI

Portal web dos alunos do **Prof. Stepherson Fontoura** (SENAI), construído como uma
SPA de arquivo único, com identidade visual institucional, área do aluno, sala de aula
multimídia, boletim e um CMS simplificado para o docente.

Sem build, sem servidor pago e sem dependências de npm: apenas **HTML + CSS (Tailwind via CDN) + JavaScript**
e, para os dados privados, **Google Planilhas + Google Apps Script**.

---

## Visão geral

| Item | Descrição |
| :--- | :--- |
| `index.html` | Portal completo (SPA de arquivo único, ~2.5 mil linhas) |
| `stepdigita/` | **Curso de Digitação (StepDigita)** publicado no mesmo site — cópia de `Curso Digitação/public/` |
| `google_apps_script_setup_api_da_planilha_de_gest_o.js` | Cria as abas da planilha privada e publica a API Web App |
| `documenta_o_t_cnica_portal_dos_alunos_senai.md` | Documentação técnica detalhada |
| `01 - CURSOS/` | **Mídias das aulas** — mantidas no Google Drive, fora do repositório |

### O que o portal oferece

- **Vitrine de cursos** com busca, filtro por turno, filtro de vagas e ordenação,
  carregada ao vivo de uma planilha pública e com fallback local.
- **Login de aluno** (e-mail + CPF) e **login docente** (e-mail + senha).
- **Sala de aula em 5 etapas**: slides, videoaula, áudio/podcast com estúdio animado,
  apostila com caderno de anotações e quiz avaliativo.
- **Boletim** com cada quiz registrado como “Atividade da Aula X”, média final do curso e
  situação do aluno (aprovado a partir de 6,1 — padrão SENAI MSEP). O quiz é de **envio único**:
  a nota vai para a planilha e não pode ser refeita pelo aluno.
- **Registro de presença** dentro do perfil do aluno: um botão grava a presença na
  aula do curso ativo com **data e hora do servidor**, **nome completo** e **e-mail**;
  os dias registrados formam um **grid de frequência** no boletim. O professor vê a
  lista completa de presenças e filtra por **dia, turma, aluno e curso**. O botão
  **Imprimir / PDF** gera o boletim e a lista de presenças no **mesmo documento**.
- **CMS docente com edição e exclusão de aluno**: na guia **Usuários & Matrículas** o professor
  abre **Editar** para corrigir nome, e-mail, CPF, turma e cursos liberados (matrícula lançada
  por engano) e **Excluir** para remover o cadastro, sem o aluno precisar fazer outro pedido.
  Salvar **sem nenhum curso marcado** é permitido: serve para ajustar só a turma de quem
  ainda não teve curso liberado. Se o aluno já tinha cursos, o portal pede confirmação antes
  de esvaziar a lista.
- **Disciplinas por curso** na guia **2. Disciplinas**: inserir, editar, excluir e buscar a
  grade curricular de cada curso. A disciplina pertence ao **curso**, não à turma: toda turma do
  curso usa a mesma grade e as turmas que abrirem depois — quando o curso se repete no ano
  letivo com outro código — já herdam as disciplinas cadastradas. Cada aula é vinculada a uma
  disciplina em **1. Cursos & Aulas**, e a sala de aula do aluno mostra a **disciplina em
  curso** ao lado do título da aula.
- **Curso de Digitação gratuito (StepDigita)**: item **02** da página inicial, logo abaixo da vitrine,
  com destaque para todos os alunos, e chamada **⌨ Curso de Digitação** na barra de menus (desktop e mobile).
  O curso abre em `stepdigita/` (publicado no GitHub Pages junto com o portal), tem login/cadastro
  próprios no Firebase (`stepdigita`) e certificado digital ao final das 30 lições.
- **Galeria de fotos das turmas**, fórum de dúvidas, links úteis e CMS docente.
- **Modo demonstração** completo quando a API ainda não está configurada.

---

## Rodando localmente

Não há instalação de dependências. Basta abrir o `index.html` no navegador:

```bash
# opção 1: abrir o arquivo direto
start index.html

# opção 2: servir a pasta (recomendado para testar o fetch da planilha)
python -m http.server 8080
# depois acesse http://127.0.0.1:8080
```

Sem `APPS_SCRIPT_URL` configurada, o portal inicia em **Modo Demonstração** com dados
fictícios — inclusive os botões de preenchimento rápido no modal de login.

---

## Conectando a planilha privada (produção)

1. Crie uma **Google Planilha em branco e privada** no seu Drive.
2. Abra **Extensões → Apps Script**.
3. Cole todo o conteúdo de `google_apps_script_setup_api_da_planilha_de_gest_o.js` e salve.
4. Execute a função `setupPortalSENAI` (menu **Portal SENAI → 1. Criar / Atualizar Abas**).
   Ela cria e formata as abas `Cursos`, `Cursos_Aulas`, `Disciplinas`, `Usuarios`, `Links_Uteis`,
   `Galeria_Fotos`, `Presencas`, `Notas` e a aba interna `Sessoes`. É **não destrutiva**: em planilha que
   já tem dados, as abas existentes são preservadas (só o cabeçalho é conferido) e os dados
   de exemplo entram apenas em abas novas ou vazias.
   A aba `Cursos` já nasce com o catálogo do docente, mas **não alimenta mais a vitrine**
   (ver seção seguinte): a vitrine vem do Portal de Cursos. Use
   **Portal SENAI → 2. Inserir Catálogo de Cursos** apenas se quiser manter esse catálogo
   auxiliar (também não destrutivo, compara pelo ID).
5. Publique em **Implantar → Nova implantação → App da Web**:
   - *Executar como*: **Eu**
   - *Quem pode acessar*: **Qualquer pessoa**
6. Copie a URL `/exec` e cole em `APP_CONFIG.APPS_SCRIPT_URL` no topo do JavaScript do `index.html`.

### Vitrine pública: leitura do Portal de Cursos (somente leitura)

A lista **Cursos disponíveis** não usa mais a aba `Cursos` desta planilha. Ela é uma
**cópia fiel, somente leitura**, da planilha do **Portal de Cursos** ("Sistema de Cursos
On Line"), identificada em `APP_CONFIG.PORTAL_CURSOS_SHEET_ID` (`index.html`).

* O portal do aluno **apenas lê** aquela planilha (CSV público via `gviz`/`export`), filtra
  `Status = Ativo` e replica nome, carga horária, período, turno e vagas (preenchidas/totais).
* **Nada é gravado** nela: não há formulário, nem sincronização de volta. Quem administra os
  cursos continua sendo a secretaria, na planilha do Portal de Cursos.
* O botão **Fazer inscrição** de cada card leva à **ficha de inscrição** do Portal de Cursos
  (`APP_CONFIG.PORTAL_INSCRICAO_URL`), onde o interessado preenche os dados e anexa os documentos
  (RG/CNH, CPF e comprovante de residência).
* A coluna `Link do Grupo` da planilha **não** é usada nesse botão: ela é lida, mas o grupo de
  WhatsApp é liberado apenas para quem já se matriculou.
* Por isso não é preciso cadastrar curso nenhum na planilha deste portal: basta a secretaria
  atualizar o Portal de Cursos e a vitrine acompanha (a leitura acontece ao abrir a página).
* A lista local de 14 cursos embutida em `portalCoursesData` é só espelho de emergência
  (rede bloqueada); o botão **Sincronizar Planilha** (visível apenas para secretaria/professor)
  força uma nova leitura.

> A planilha do Portal de Cursos precisa continuar compartilhada para leitura por link
> (qualquer pessoa com o link, somente leitura). A `Usuarios`, `Notas` e `Sessoes` desta
> planilha continuam privadas e são lidas apenas pelo Apps Script.

### Disciplinas (aba `Disciplinas`)

As disciplinas ficam na aba `Disciplinas` da planilha privada, com as colunas
`ID | Curso_ID | Nome_Curso | Disciplina | Carga_Horaria | Ordem`.

* A disciplina pertence ao **curso**, nunca a uma turma. Turma é uma instância do curso, então
  toda turma usa a mesma grade e as turmas que abrirem depois — inclusive quando o curso se
  repete no ano letivo com outro código de turma — já herdam as disciplinas cadastradas.
* Planilha no layout antigo (que tinha a coluna `Turma`, D) é migrada sozinha: a coluna é
  removida na primeira leitura da aba, para nenhum vínculo antigo continuar prendendo a
  disciplina a uma turma.
* Cada aula aponta para uma disciplina pela coluna `Disciplina_ID` (coluna M) da aba
  `Cursos_Aulas`. Aula sem disciplina continua válida — o selo simplesmente não aparece.
* A ordem das disciplinas segue a coluna `Ordem` (numeração automática no cadastro) e a
  exclusão de uma disciplina **desvincula** as aulas, sem apagá-las.
* A aba é criada automaticamente por `setupPortalSENAI()`; em planilha que já está em uso,
  a coluna `Disciplina_ID` é acrescentada sem tocar nas aulas existentes.

---

### Alternativa: o próprio script cria a planilha

Se preferir não criar a planilha à mão, use um projeto Apps Script autônomo:

1. Abra **script.google.com → Novo projeto** e cole todo o
   `google_apps_script_setup_api_da_planilha_de_gest_o.js`.
2. Rode a função `criarPlanilhaDoPortal` uma vez.
3. Copie a URL exibida em **Execução → Registros**: a planilha já foi criada no seu Drive,
   com todas as abas e o catálogo de cursos, e ficou vinculada ao script (a API a encontra
   sozinha, via propriedades do script).
4. Publique a API (**Implantar → Nova implantação → App da Web**) a partir desse mesmo projeto.

Para ter o menu **Portal SENAI** dentro da planilha, cole o arquivo também em
**Extensões → Apps Script** dela.

A partir daí o selo do modal de login passa de *“Modo Demonstração — dados fictícios”*
para *“Conectado ao Google Apps Script (LGPD)”*.

### Credenciais de exemplo (fictícias)

As credenciais versionadas no código existem **somente** para o modo demonstração.
Nenhuma delas vale em produção, e o login de produção só consulta a aba privada `Usuarios`.

| Perfil | E-mail | Credencial (fictícia) |
| :--- | :--- | :--- |
| Aluno | `lucas.mendes@aluno.senai.br` | `00000000000` |
| Aluno | `ana.carolina@aluno.senai.br` | `11111111111` |
| Professor | `stepherson@senai.br` | `altere-esta-senha` |

> Troque essas linhas na aba `Usuarios` por dados reais e use uma senha docente forte.

---

## Curso de Digitação (StepDigita)

A pasta `Curso Digitação/` é o projeto de origem (aplicação + Firebase + documentação).
O que o portal publica é a cópia da pasta `public/` dela em `stepdigita/`, na raiz do repositório:

- Página de divulgação: `https://professorstepfontoura.com.br/stepdigita/`
- Sistema do aluno/professor: `https://professorstepfontoura.com.br/stepdigita/app.html`
- No portal, o curso aparece na barra de menus (**⌨ Curso de Digitação**) e no item **02** da
  página inicial. O antigo item 02 (Catálogo de Salas Virtuais) passou a ser o 03 e as fotos, o 04.

Se mudar algo em `Curso Digitação/public/`, copie de novo para `stepdigita/`:

```bash
cp -R "Curso Digitação/public/." stepdigita/
```

O domínio `professorstepfontoura.com.br` precisa estar em **Firebase Console → Authentication →
Settings → Authorized domains** do projeto `stepdigita` para o login com Google funcionar no curso.

---

## Segurança e LGPD

- A aba `Usuarios` **nunca** deve ser publicada como CSV. Ela é lida apenas pelo
  Apps Script, que executa com a conta do docente.
- O login devolve **apenas** os dados do próprio usuário autenticado (as notas de outros
  alunos só são retornadas para o perfil professor).
- **Token de sessão**: cada login gera um token aleatório de 256 bits, válido por 8 horas.
  A planilha guarda somente o hash SHA-256 do token, na aba interna `Sessoes`.
- **Sair revoga a sessão**: o botão **Sair** chama a ação `logout` e remove o hash do token
  da aba `Sessoes`, encerrando o acesso antes das 8 horas.
- **Limite de tentativas**: após 5 falhas de login para o mesmo e-mail, novas tentativas
  ficam bloqueadas por 15 minutos.
- **Presença gravada no servidor**: `registrarPresenca` exige token válido, recusa curso que
  não está em `Cursos_Liberados` e grava **data, hora, nome completo e e-mail** a partir da
  sessão e da aba `Usuarios` — o navegador não escolhe esses valores. É aceito **um registro
  por aluno/curso/dia**, então clicar duas vezes não duplica a presença. `listarPresencas`
  (aba `Presencas` completa) só responde ao token docente.
- **Gravação de notas autenticada**: `saveGrade` exige token válido e o aluno só grava a
  própria nota; o professor pode lançar notas de qualquer aluno.
- **Nota do quiz calculada no servidor**: no envio do quiz o navegador manda apenas as
  **respostas** (`answers`). O Apps Script relê o gabarito da coluna `Quiz_JSON` da aba
  `Cursos_Aulas`, corrige e grava a nota — alterar o JavaScript do portal (ou o `score` no
  console) não muda a nota da planilha. Sem respostas, o aluno recebe
  `QUIZ_ANSWERS_REQUIRED` e nada é gravado.
- **Leitura das próprias notas**: `minhasNotas` (exige token) devolve as notas do aluno
  autenticado. O portal chama essa ação ao restaurar a sessão; o espelho mantido no
  navegador guarda só as notas do aluno logado, é limpo no logout e serve apenas como
  fallback quando a planilha não responde.
- **Notas de todos os alunos (professor)**: `listarNotas` (exige token docente) devolve a
  aba `Notas` completa. O portal chama essa ação ao restaurar a sessão do professor e
  mantém essas notas apenas na memória — nada é gravado no navegador.
- **Gestão de notas (professor)**: `createGrade`, `updateGrade` e `deleteGrade` (token
  docente) lançam, corrigem e excluem linhas da aba `Notas`. Cada nota tem um **ID na
  coluna H**, criado automaticamente para as linhas antigas na primeira leitura; o ID é o
  que garante que a correção atinja a linha certa, sem duplicar a nota do aluno.
- **CMS restrito ao docente**: mesmo que alguém abra o console e chame as funções de gestão
  (`deletePhoto`, `toggleCourseOpen`, `addCmsUser`, `addCmsLesson`, `addCmsLink`,
  `removeCmsLink`), todas passam por `requireProfessor()` e são recusadas para quem não
  está logado como professor. Esconder o botão no menu não é a única barreira.
- `localStorage` guarda apenas as anotações de aula e o espelho de notas do próprio aluno
  logado (limpo no logout), com o horário da última leitura da planilha (`updatedAt`), mais
  as respostas de um quiz que não chegou a ser gravado (`senai_quiz_pending`), reenviadas
  sozinhas na próxima sincronização; a sessão fica em `sessionStorage` (some ao fechar a aba).
- Nenhum CPF real, senha docente ou chave de API deve ser commitado neste repositório.

---

## Mídias das aulas

Vídeos, slides, áudios e PDFs **não ficam neste repositório** (são pesados e mudam com
frequência). Eles permanecem no **Google Drive** e são referenciados pelas colunas
`Link_Slides`, `Link_Video`, `Link_Audio` e `Link_PDF` da aba `Cursos_Aulas`.

Uma aula pode ter **mais de um vídeo**: além de `Link_Video` (a videoaula principal, que abre no
player), a coluna `Videos_Extra` (coluna N) guarda até 6 links complementares, um por linha no
campo **Vídeos Complementares** do CMS. Na sala do aluno eles aparecem abaixo do player como
`02.1 – Vídeo Complementar 01`, `02.2 – Vídeo Complementar 02`, e assim por diante.

A aba **1. Cursos & Aulas** lista as aulas do curso escolhido em **Aulas do curso selecionado**:
**Editar** carrega a aula no formulário (título, links, disciplina e os vídeos complementares) e o
mesmo botão passa a **Salvar alterações**, sem recriar a aula nem perder o quiz já lançado — o
quiz só é regravado se o professor colar questões novas.
A pasta local `01 - CURSOS/` está no `.gitignore`.

---

## Publicação (GitHub Pages)

1. Envie o repositório para o GitHub.
2. Em **Settings → Pages**, selecione *Deploy from a branch* → branch `main` → pasta `/ (root)`.
3. O site fica disponível em `https://<usuario>.github.io/<repositorio>/`.

O arquivo principal precisa se chamar `index.html` na raiz — é exatamente o nome usado aqui.

O Pages serve o HTML com `Cache-Control: max-age=600`, então depois de publicar o navegador pode
repetir a versão antiga por até 10 minutos. Para evitar isso, o `index.html` carrega a meta
`app-build`: ao abrir a página (e ao voltar para a aba) o portal pede o HTML com cache-buster e,
se a marca do servidor for diferente da que está rodando, recarrega uma única vez com uma URL
nova. A troca dessa marca é automática: o hook versionado em `.githooks/pre-commit` regrava o
`app-build` com data e hora sempre que um commit inclui o `index.html`. Ative-o uma vez por
clone com `git config core.hooksPath .githooks`.

---

## Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE).
