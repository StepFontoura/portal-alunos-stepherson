/**
 * Controlador Principal da Plataforma — StepDigita (Portal dos Alunos · Prof. Stepherson Fontoura)
 * 30 Lições Certificadas · 15 Linhas de Exercício por Lição · Bloqueio por Aprovação · Teste Proporcional ao Nível
 */

import { firebaseService } from "./firebase-service.js";
import {
  getActiveFirebaseConfig,
  saveCustomFirebaseConfig,
  clearCustomFirebaseConfig,
  isFirebaseConfigValid
} from "./firebase-config.js";
import {
  CURRICULUM,
  MODULES,
  TOTAL_LESSONS,
  LINES_PER_LESSON,
  getLessonByNumber,
  generateLessonTestText,
  generateProportionalSpeedTest
} from "./curriculum.js";
import {
  renderKeyboardHTML,
  renderHandsSvgHTML,
  highlightKeyboardAndHands,
  flashKeyFeedback
} from "./keyboard-ui.js";
import { TypingEngine } from "./typing-engine.js";
import {
  PROFESSOR_EMAIL,
  APPS_SCRIPT_SNIPPET,
  isProfessorUser,
  buildLessonCompletedEmail,
  buildStudyReminderEmail,
  buildGmailComposeUrl
} from "./email-service.js";

const TEST_STEP_INDEX = 4; // 0 = Ex1(L1-5), 1 = Ex2(L6-10), 2 = Ex3(L11-15), 3 = Completo(15 linhas), 4 = Teste

const state = {
  user: null,
  bundle: null,
  activeView: "dashboard",
  dashboardModuleFilter: "all",
  currentLessonNumber: 1,
  currentStepIndex: 0,
  currentTestText: "",
  showKeyboardAid: true,
  showHandGuidePanel: true,
  soundEnabled: false,
  speedDuration: 60,
  speedTestSpec: null,
  historyFilter: "all",
  // Estado do Painel do Professor
  professorSubTab: "students",
  professorStudents: [],
  professorMailLogs: [],
  professorEmailConfig: null,
  professorSelectedUids: new Set(),
  reminderTargetStudents: [],
  activeDetailStudent: null
};

let practiceEngine = null;
let speedEngine = null;

document.addEventListener("DOMContentLoaded", async () => {
  bindStaticListeners();
  handleInitialHashTab();

  await firebaseService.init();
  renderModeBanner();

  firebaseService.onAuthChange(async (user) => {
    state.user = user;
    renderModeBanner();
    updateRoleVisibility();

    if (!user) {
      state.bundle = null;
      showAuthScreen();
      return;
    }

    try {
      state.bundle = await firebaseService.loadStudentBundle(user.uid);
      state.currentLessonNumber = state.bundle.profile.unlockedLesson || 1;
      showAppShell();
      renderSidebarProfile();
      switchView("dashboard");
    } catch (err) {
      const msg =
        err?.code === "permission-denied"
          ? "Permissão negada no Firestore: publique o arquivo firestore.rules em Firestore Database > Regras no Firebase Console."
          : err.message;
      showToast("Erro ao carregar dados do aluno: " + msg);
    }
  });
});

function handleInitialHashTab() {
  if (window.location.hash === "#cadastro") {
    setAuthTab("register");
  } else {
    setAuthTab("login");
  }
}

function updateRoleVisibility() {
  const isProf = isProfessorUser(state.user);
  const fbBtn = document.getElementById("btn-open-firebase-modal");
  const profNav = document.getElementById("nav-professor-btn");
  if (fbBtn) fbBtn.classList.toggle("hidden", !isProf);
  if (profNav) profNav.classList.toggle("hidden", !isProf);
}

function renderModeBanner() {
  const banner = document.getElementById("mode-banner");
  const textEl = document.getElementById("mode-banner-text");
  const btn = document.getElementById("btn-open-firebase-modal");
  const isProf = isProfessorUser(state.user);

  btn.classList.toggle("hidden", !isProf);

  if (firebaseService.isFirebaseConnected()) {
    const cfg = getActiveFirebaseConfig();
    banner.classList.add("connected");
    textEl.textContent = isProf
      ? `Firebase conectado (${cfg.projectId}) · Acesso Docente (Prof. Stepherson)`
      : "StepDigita · Portal dos Alunos · Prof. Stepherson Fontoura";
    btn.textContent = "Gerenciar Firebase";
  } else {
    banner.classList.remove("connected");
    textEl.textContent = isProf
      ? "StepDigita · Modo Demonstração Local ativo · Acesso Docente"
      : "StepDigita · Portal dos Alunos · Prof. Stepherson Fontoura";
    btn.textContent = "Conectar Firebase";
  }
}

function bindStaticListeners() {
  document.getElementById("tab-login").addEventListener("click", () => setAuthTab("login"));
  document.getElementById("tab-register").addEventListener("click", () => setAuthTab("register"));

  document.getElementById("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAuthError();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await firebaseService.loginStudent({ email, password });
      showToast("Bem-vindo de volta ao StepDigita!");
    } catch (err) {
      showAuthError(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("form-register").addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAuthError();
    const name = document.getElementById("reg-name").value;
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;
    const school = document.getElementById("reg-school").value;
    const goal = document.getElementById("reg-goal").value;
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await firebaseService.registerStudent({ name, email, password, school, goal });
      showToast("Cadastro realizado no StepDigita! Inicie pela Lição 1.");
    } catch (err) {
      showAuthError(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("btn-google-login").addEventListener("click", async () => {
    clearAuthError();
    try {
      await firebaseService.loginWithGoogle();
      showToast("Sessão iniciada com sucesso!");
    } catch (err) {
      showAuthError(err.message);
    }
  });

  document.getElementById("btn-demo-quick").addEventListener("click", async () => {
    clearAuthError();
    try {
      await firebaseService.loginDemoQuick();
      showToast("Entrou com a Conta Demonstração do StepDigita!");
    } catch (err) {
      showAuthError(err.message);
    }
  });

  document.querySelectorAll(".sidebar-nav .nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      if (view === "practice") {
        openLesson(state.currentLessonNumber || state.bundle?.profile?.unlockedLesson || 1, 0);
      } else {
        switchView(view);
      }
    });
  });

  document.getElementById("btn-logout").addEventListener("click", async () => {
    await firebaseService.logoutStudent();
    showToast("Você saiu da sua conta.");
  });

  document.getElementById("btn-back-dashboard").addEventListener("click", () => switchView("dashboard"));
  document.getElementById("btn-prev-lesson").addEventListener("click", () => {
    if (state.currentLessonNumber > 1) {
      openLesson(state.currentLessonNumber - 1, 0);
    }
  });
  document.getElementById("btn-next-lesson").addEventListener("click", () => {
    const unlocked = state.bundle?.profile?.unlockedLesson || 1;
    if (state.currentLessonNumber < unlocked && state.currentLessonNumber < TOTAL_LESSONS) {
      openLesson(state.currentLessonNumber + 1, 0);
    } else {
      const lesson = getLessonByNumber(state.currentLessonNumber);
      showToast(
        `Para desbloquear a Lição ${state.currentLessonNumber + 1}, seja aprovado no Teste da Lição ${state.currentLessonNumber} (≥ ${lesson.targetWpm} PPM e ≥ ${lesson.targetAccuracy}% precisão).`
      );
    }
  });

  document.getElementById("btn-prev-exercise").addEventListener("click", () => {
    if (state.currentStepIndex > 0) {
      openLesson(state.currentLessonNumber, state.currentStepIndex - 1);
    } else if (state.currentLessonNumber > 1) {
      openLesson(state.currentLessonNumber - 1, 2);
    }
  });

  document.getElementById("btn-next-exercise").addEventListener("click", () => {
    if (state.currentStepIndex < TEST_STEP_INDEX) {
      openLesson(state.currentLessonNumber, state.currentStepIndex + 1);
    }
  });

  document.getElementById("btn-restart-practice").addEventListener("click", () => {
    loadCurrentPracticeStep(true);
  });

  document.getElementById("toggle-keyboard-aid").addEventListener("change", (e) => {
    state.showKeyboardAid = e.target.checked;
    document.getElementById("practice-visual-aid").classList.toggle("hidden", !state.showKeyboardAid);
  });

  document.getElementById("toggle-sound").addEventListener("change", (e) => {
    state.soundEnabled = e.target.checked;
    if (practiceEngine) practiceEngine.setSoundEnabled(state.soundEnabled);
    if (speedEngine) speedEngine.setSoundEnabled(state.soundEnabled);
  });

  document.getElementById("btn-toggle-hand-guide").addEventListener("click", () => {
    state.showHandGuidePanel = !state.showHandGuidePanel;
    document.getElementById("hand-guide-body").classList.toggle("hidden", !state.showHandGuidePanel);
    document.getElementById("btn-toggle-hand-guide").textContent = state.showHandGuidePanel
      ? "Ocultar Guia"
      : "Mostrar Guia de Mãos";
  });

  document.querySelectorAll(".duration-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.speedDuration = Number(btn.dataset.seconds) || 60;
      document.querySelectorAll(".duration-pill").forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-secondary");
      });
      btn.classList.remove("btn-secondary");
      btn.classList.add("btn-primary");
      prepareProportionalSpeedTest();
    });
  });

  document.getElementById("btn-regenerate-speed").addEventListener("click", () => {
    prepareProportionalSpeedTest();
  });

  document.getElementById("btn-speed-start").addEventListener("click", () => {
    if (speedEngine) speedEngine.focus();
  });

  document.getElementById("btn-speed-restart").addEventListener("click", () => {
    if (speedEngine && state.speedTestSpec) {
      speedEngine.load(state.speedTestSpec.text, { timeLimitSeconds: state.speedTestSpec.durationSeconds });
      speedEngine.focus();
    }
  });

  document.querySelectorAll(".history-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.historyFilter = btn.dataset.filter;
      document.querySelectorAll(".history-filter-btn").forEach((b) => {
        b.classList.toggle("btn-primary", b === btn);
        b.classList.toggle("btn-secondary", b !== btn);
      });
      renderHistoryView();
    });
  });

  document.getElementById("btn-print-certificate").addEventListener("click", () => window.print());
  document.getElementById("btn-close-result-modal").addEventListener("click", closeResultModal);

  document.getElementById("btn-open-firebase-modal").addEventListener("click", openFirebaseModal);
  document.getElementById("btn-close-firebase-modal").addEventListener("click", closeFirebaseModal);
  document.getElementById("form-firebase-config").addEventListener("submit", (e) => {
    e.preventDefault();
    try {
      const cfg = {
        apiKey: document.getElementById("fb-apiKey").value.trim(),
        authDomain: document.getElementById("fb-authDomain").value.trim(),
        projectId: document.getElementById("fb-projectId").value.trim(),
        storageBucket: document.getElementById("fb-storageBucket").value.trim(),
        messagingSenderId: document.getElementById("fb-messagingSenderId").value.trim(),
        appId: document.getElementById("fb-appId").value.trim()
      };
      saveCustomFirebaseConfig(cfg);
      showToast("Configuração salva! Recarregando para conectar ao Firebase...");
      window.setTimeout(() => window.location.reload(), 700);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("btn-reset-firebase-config").addEventListener("click", () => {
    if (!isProfessorUser(state.user)) {
      showToast("Acesso restrito ao professor do curso.");
      return;
    }
    clearCustomFirebaseConfig();
    showToast("Voltando para o Modo Demonstração Local...");
    window.setTimeout(() => window.location.reload(), 600);
  });

  bindProfessorListeners();
}

function setAuthTab(tab) {
  const isLogin = tab === "login";
  document.getElementById("tab-login").classList.toggle("active", isLogin);
  document.getElementById("tab-register").classList.toggle("active", !isLogin);
  document.getElementById("form-login").classList.toggle("hidden", !isLogin);
  document.getElementById("form-register").classList.toggle("hidden", isLogin);
  clearAuthError();
}

function showAuthError(msg) {
  const box = document.getElementById("auth-error");
  box.textContent = msg;
  box.classList.remove("hidden");
}

function clearAuthError() {
  const box = document.getElementById("auth-error");
  box.textContent = "";
  box.classList.add("hidden");
}

function showAuthScreen() {
  document.getElementById("auth-screen").classList.remove("hidden");
  document.getElementById("app-shell").classList.add("hidden");
  const isLive = firebaseService.isFirebaseConnected();
  document.getElementById("btn-google-login").classList.toggle("hidden", !isLive);
  document.getElementById("btn-demo-quick").classList.toggle("hidden", isLive);
}

function showAppShell() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
}

// =========================================================================
// Sidebar e Navegação
// =========================================================================

function renderSidebarProfile() {
  if (!state.bundle) return;
  const { profile, lessonProgress } = state.bundle;
  const passedCount = Object.values(lessonProgress || {}).filter((lp) => lp.testPassed).length;
  const pct = Math.round((passedCount / TOTAL_LESSONS) * 100);

  document.getElementById("sidebar-user-name").textContent = profile.name || "Aluno";
  document.getElementById("sidebar-user-email").textContent = profile.school || profile.email;
  document.getElementById("sidebar-user-avatar").textContent = getInitials(profile.name || "AL");

  document.getElementById("sidebar-level-name").textContent = profile.currentLevel || "Iniciante";
  document.getElementById("sidebar-progress-text").textContent = `${passedCount} de ${TOTAL_LESSONS} lições aprovadas (${pct}%)`;
  document.getElementById("sidebar-progress-bar").style.width = `${pct}%`;
}

function switchView(viewName) {
  if (practiceEngine) practiceEngine.stopTimer();
  if (speedEngine) speedEngine.stopTimer();

  if (viewName === "professor" && !isProfessorUser(state.user)) {
    showToast("Acesso restrito ao professor do curso.");
    return;
  }

  state.activeView = viewName;
  document.querySelectorAll(".app-view").forEach((el) => el.classList.add("hidden"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".sidebar-nav .nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  if (viewName === "dashboard") renderDashboard();
  if (viewName === "speed-test") renderSpeedTestView();
  if (viewName === "history") renderHistoryView();
  if (viewName === "certificate") renderCertificateView();
  if (viewName === "professor") renderProfessorView();
}

// =========================================================================
// Dashboard do Aluno (30 Lições com Filtro por Módulo)
// =========================================================================

function renderDashboard() {
  if (!state.bundle) return;
  const { profile, lessonProgress } = state.bundle;
  const stats = profile.stats;
  const unlocked = profile.unlockedLesson || 1;
  const passedCount = Object.values(lessonProgress || {}).filter((lp) => lp.testPassed).length;
  const firstName = (profile.name || "Aluno").split(" ")[0];

  document.getElementById("dash-greeting").innerHTML = `Olá, <span>${escapeHtml(firstName)}</span>!`;
  document.getElementById("dash-subtitle").textContent =
    passedCount === TOTAL_LESSONS
      ? "Parabéns! Você concluiu todas as 30 lições certificadas do StepDigita. Emita seu certificado oficial!"
      : `Você está na Lição ${unlocked} de ${TOTAL_LESSONS} (${getLessonByNumber(unlocked).title}). Cada lição oferece ${LINES_PER_LESSON} linhas práticas + Teste de Aprovação.`;

  document.getElementById("kpi-avg-wpm").textContent = `${stats.avgWpm || 0}`;
  document.getElementById("kpi-best-wpm").textContent = `Recorde: ${stats.bestWpm || 0} PPM`;
  document.getElementById("kpi-accuracy").textContent = `${stats.avgAccuracy || 0}%`;
  document.getElementById("kpi-lessons").textContent = `${passedCount}/${TOTAL_LESSONS}`;
  document.getElementById("kpi-level-sub").textContent = `Nível: ${profile.currentLevel}`;
  document.getElementById("kpi-total-done").textContent = `${(stats.totalExercises || 0) + (stats.totalTests || 0)}`;
  document.getElementById("kpi-time-sub").textContent = `Tempo total: ${formatDuration(stats.totalPracticeSeconds || 0)}`;

  const btnContinue = document.getElementById("btn-continue-current");
  btnContinue.textContent =
    passedCount === TOTAL_LESSONS ? "Emitir Certificado Oficial →" : `Continuar Lição ${unlocked} →`;
  btnContinue.onclick = () => {
    if (passedCount === TOTAL_LESSONS) {
      switchView("certificate");
    } else {
      openLesson(unlocked, 0);
    }
  };

  // Abas de módulo (Todas, Iniciante 1-8, Intermediário 9-16, Avançado 17-23, Profissional 24-30)
  const tabsEl = document.getElementById("dashboard-module-tabs");
  tabsEl.innerHTML = MODULES.map(
    (m) => `
      <button type="button" class="btn btn-sm ${state.dashboardModuleFilter === m.id ? "btn-primary" : "btn-secondary"}" data-mod="${m.id}">
        ${m.label}
      </button>
    `
  ).join("");

  tabsEl.querySelectorAll("[data-mod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dashboardModuleFilter = btn.dataset.mod;
      renderDashboard();
    });
  });

  const visibleLessons =
    state.dashboardModuleFilter === "all"
      ? CURRICULUM
      : CURRICULUM.filter((l) => l.level === state.dashboardModuleFilter);

  const grid = document.getElementById("lessons-grid");
  grid.innerHTML = visibleLessons
    .map((lesson) => {
      const lp = lessonProgress[lesson.id];
      const isPassed = Boolean(lp?.testPassed);
      const isUnlocked = lesson.number <= unlocked;
      const isCurrent = lesson.number === unlocked && !isPassed;
      const completedEx = (lp?.completedExercises || []).filter((n) => n >= 1 && n <= 3).length;
      const completedLines = completedEx * 5;

      let statusBadge = `<span class="badge badge-neutral">🔒 Bloqueada</span>`;
      let cardCls = "lesson-card locked";
      if (isPassed) {
        statusBadge = `<span class="badge badge-success">✓ Aprovada</span>`;
        cardCls = "lesson-card passed";
      } else if (isCurrent) {
        statusBadge = `<span class="badge badge-brand">● Lição Atual</span>`;
        cardCls = "lesson-card current";
      } else if (isUnlocked) {
        statusBadge = `<span class="badge badge-brand">Disponível</span>`;
        cardCls = "lesson-card";
      }

      const keysHtml = lesson.keys
        .slice(0, 8)
        .map((k) => `<span class="key-chip">${escapeHtml(k.toUpperCase())}</span>`)
        .join("");

      const actionHtml = isUnlocked
        ? `
          <button class="btn ${isCurrent ? "btn-primary" : "btn-secondary"} btn-sm" data-open-lesson="${lesson.number}" data-step="0">
            ${isPassed ? "Revisar (15 linhas)" : "Praticar (15 linhas)"}
          </button>
          <button class="btn ${isPassed ? "btn-ghost" : "btn-amber"} btn-sm" data-open-lesson="${lesson.number}" data-step="${TEST_STEP_INDEX}">
            ${isPassed ? "Refazer Teste" : "Fazer Teste"}
          </button>
        `
        : `
          <button class="btn btn-secondary btn-sm" disabled title="Passe no teste da lição anterior para liberar">
            Passe no Teste da Lição ${lesson.number - 1}
          </button>
        `;

      return `
        <article class="${cardCls}">
          <div>
            <div class="lesson-card-head">
              <div>
                <span class="badge badge-neutral">Lição ${String(lesson.number).padStart(2, "0")} · ${lesson.level}</span>
                <h3>${escapeHtml(lesson.title)}</h3>
              </div>
              ${statusBadge}
            </div>
            <p>${escapeHtml(lesson.subtitle)}</p>
          </div>

          <div class="lesson-keys-preview">${keysHtml}</div>

          <div class="lesson-stats-row">
            <span>Meta: ≥ ${lesson.targetWpm} PPM · ${lesson.targetAccuracy}%</span>
            <span>Linhas: ${completedLines}/${LINES_PER_LESSON}</span>
            ${lp ? `<span>Melhor: ${lp.bestWpm} PPM (${lp.bestAccuracy}%)</span>` : ""}
          </div>

          <div class="lesson-actions">${actionHtml}</div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-open-lesson]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLesson(Number(btn.dataset.openLesson), Number(btn.dataset.step));
    });
  });
}

// =========================================================================
// Sala de Prática (15 Linhas por Lição + Teste de Aprovação)
// =========================================================================

function openLesson(lessonNumber, stepIndex = 0) {
  const unlocked = state.bundle?.profile?.unlockedLesson || 1;
  if (lessonNumber > unlocked) {
    showToast(`A Lição ${lessonNumber} está bloqueada. Conclua o teste da Lição ${unlocked} primeiro.`);
    return;
  }

  state.currentLessonNumber = lessonNumber;
  state.currentStepIndex = Math.max(0, Math.min(TEST_STEP_INDEX, stepIndex));
  state.showHandGuidePanel = lessonNumber === 1;

  switchView("practice");
  ensurePracticeVisualsMounted();
  loadCurrentPracticeStep(false);
}

function ensurePracticeVisualsMounted() {
  const visualAid = document.getElementById("practice-visual-aid");
  if (!visualAid.dataset.mounted) {
    visualAid.innerHTML = renderKeyboardHTML() + renderHandsSvgHTML("practice-hands");
    visualAid.dataset.mounted = "1";
  }

  const guideHandsSlot = document.getElementById("lesson1-hands-svg");
  if (guideHandsSlot && !guideHandsSlot.dataset.mounted) {
    guideHandsSlot.innerHTML = renderHandsSvgHTML("guide-hands");
    guideHandsSlot.dataset.mounted = "1";
  }

  if (!practiceEngine) {
    practiceEngine = new TypingEngine({
      displayEl: document.getElementById("practice-text-display"),
      inputEl: document.getElementById("practice-hidden-input"),
      stageEl: document.getElementById("practice-typing-stage"),
      focusOverlayEl: document.getElementById("practice-focus-overlay"),
      onProgress: updatePracticeLiveMetrics,
      onNextChar: updatePracticeGuidance,
      onKeyFeedback: (ch, ok) => {
        flashKeyFeedback(document.getElementById("practice-visual-aid"), ch, ok);
      },
      onComplete: handlePracticeOrLessonTestComplete
    });
    practiceEngine.setSoundEnabled(state.soundEnabled);
  }
}

function loadCurrentPracticeStep(regenerateTest = false) {
  const lesson = getLessonByNumber(state.currentLessonNumber);
  const lp = state.bundle?.lessonProgress?.[lesson.id];
  const unlocked = state.bundle?.profile?.unlockedLesson || 1;
  const isTest = state.currentStepIndex === TEST_STEP_INDEX;

  document.getElementById("practice-lesson-badge").textContent =
    `Lição ${lesson.number} de ${TOTAL_LESSONS} · ${lesson.level} · ${LINES_PER_LESSON} Linhas`;
  document.getElementById("practice-lesson-title").textContent = lesson.title;
  document.getElementById("practice-technique-tip").textContent = lesson.techniqueTip;

  const btnPrevLesson = document.getElementById("btn-prev-lesson");
  btnPrevLesson.disabled = lesson.number <= 1;
  btnPrevLesson.textContent = lesson.number > 1 ? `← Lição ${lesson.number - 1}` : "← Lição Anterior";

  const btnNextLesson = document.getElementById("btn-next-lesson");
  const canGoNextLesson = lesson.number < unlocked && lesson.number < TOTAL_LESSONS;
  btnNextLesson.disabled = lesson.number >= TOTAL_LESSONS;
  btnNextLesson.textContent =
    lesson.number >= TOTAL_LESSONS
      ? "Última Lição"
      : canGoNextLesson
      ? `Lição ${lesson.number + 1} →`
      : `🔒 Lição ${lesson.number + 1}`;

  const btnPrevEx = document.getElementById("btn-prev-exercise");
  btnPrevEx.disabled = state.currentStepIndex === 0 && lesson.number === 1;
  btnPrevEx.textContent =
    state.currentStepIndex > 0
      ? "← Exercício Anterior"
      : lesson.number > 1
      ? `← Voltar à Lição ${lesson.number - 1}`
      : "← Exercício Anterior";

  const btnNextEx = document.getElementById("btn-next-exercise");
  btnNextEx.disabled = state.currentStepIndex >= TEST_STEP_INDEX;
  btnNextEx.textContent =
    state.currentStepIndex === 3
      ? "Ir para Teste da Lição →"
      : state.currentStepIndex === 2
      ? "Ver Todas as 15 Linhas →"
      : "Próximo Exercício →";

  // Guia de Mãos
  const guidePanel = document.getElementById("hand-guide-panel");
  const guideTitle = document.getElementById("hand-guide-title");
  const guideBody = document.getElementById("hand-guide-body");
  const guideToggleBtn = document.getElementById("btn-toggle-hand-guide");

  guidePanel.classList.remove("hidden");
  guideTitle.textContent =
    lesson.number === 1
      ? "Guia Oficial da Lição 1 — Posição Correta das Mãos e Dedos (Fileira Guia ABNT2)"
      : `Orientação Técnica — Lição ${lesson.number}: ${lesson.title}`;
  guideBody.classList.toggle("hidden", !state.showHandGuidePanel);
  guideToggleBtn.textContent = state.showHandGuidePanel ? "Ocultar Guia" : "Mostrar Guia de Mãos";

  // Stepper (3 blocos de 5 linhas = 15 linhas + opção Todas as 15 Linhas + Teste)
  const completedList = lp?.completedExercises || [];
  const allThreeDone = completedList.includes(1) && completedList.includes(2) && completedList.includes(3);
  const stepsMeta = [
    { idx: 0, label: "Ex. 1 (Linhas 1–5)", done: completedList.includes(1), isTest: false },
    { idx: 1, label: "Ex. 2 (Linhas 6–10)", done: completedList.includes(2), isTest: false },
    { idx: 2, label: "Ex. 3 (Linhas 11–15)", done: completedList.includes(3), isTest: false },
    { idx: 3, label: "Folha Completa (15 Linhas)", done: allThreeDone, isTest: false },
    { idx: TEST_STEP_INDEX, label: lp?.testPassed ? "Teste (Aprovado)" : "Teste de Aprovação", done: Boolean(lp?.testPassed), isTest: true }
  ];

  const stepperEl = document.getElementById("exercise-stepper");
  stepperEl.innerHTML = stepsMeta
    .map((s) => {
      const cls = ["step-pill"];
      if (s.idx === state.currentStepIndex) cls.push("active");
      if (s.done) cls.push("done");
      if (s.isTest) cls.push("is-test");
      return `<button type="button" class="${cls.join(" ")}" data-step-idx="${s.idx}">${s.done ? "✓ " : ""}${s.label}</button>`;
    })
    .join("");

  stepperEl.querySelectorAll("[data-step-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentStepIndex = Number(btn.dataset.stepIdx);
      loadCurrentPracticeStep(false);
    });
  });

  let textToType = "";
  let startLineNumber = 1;
  if (isTest) {
    if (regenerateTest || !state.currentTestText) {
      state.currentTestText = generateLessonTestText(lesson.number, state.bundle?.profile?.stats?.keyErrors);
    }
    textToType = state.currentTestText;
    document.getElementById("practice-step-title").textContent = `Teste de Aprovação — Lição ${lesson.number}`;
    document.getElementById("practice-step-instruction").textContent =
      `Meta obrigatória para liberar a Lição ${Math.min(TOTAL_LESSONS, lesson.number + 1)}: mínimo de ${lesson.targetWpm} PPM e ${lesson.targetAccuracy}% de precisão.`;
  } else {
    state.currentTestText = "";
    const ex = lesson.exercises[state.currentStepIndex];
    textToType = ex.text;
    startLineNumber = ex.startLine;
    document.getElementById("practice-step-title").textContent = ex.title;
    document.getElementById("practice-step-instruction").textContent = ex.instruction;
  }

  document.getElementById("practice-target-wpm").textContent = `Meta: ≥ ${lesson.targetWpm}`;
  document.getElementById("practice-target-acc").textContent = `Meta: ≥ ${lesson.targetAccuracy}%`;

  document.getElementById("practice-visual-aid").classList.toggle("hidden", !state.showKeyboardAid);
  practiceEngine.load(textToType, { timeLimitSeconds: 0, startLineNumber });
  practiceEngine.focus();
}

function updatePracticeLiveMetrics(m) {
  const lesson = getLessonByNumber(state.currentLessonNumber);
  document.getElementById("live-wpm").textContent = String(m.wpm);
  document.getElementById("live-acc").textContent = `${m.accuracy}%`;
  document.getElementById("live-errors").textContent = String(m.errors);
  document.getElementById("live-time").textContent = formatClock(m.displaySeconds);
  document.getElementById("live-progress").textContent = `${m.progressPercent}%`;

  const progHint = document.getElementById("practice-line-hint");
  if (progHint) {
    progHint.textContent =
      m.totalLines > 1 ? `Linha ${String(m.currentLineNumber).padStart(2, "0")} de 15` : "Do teste atual";
  }

  const wpmCard = document.getElementById("live-stat-wpm");
  const accCard = document.getElementById("live-stat-acc");
  wpmCard.classList.toggle("met", m.wpm >= lesson.targetWpm && m.typedChars > 5);
  accCard.classList.toggle("met", m.accuracy >= lesson.targetAccuracy && m.typedChars > 0);
  accCard.classList.toggle("warn", m.accuracy < lesson.targetAccuracy && m.typedChars > 5);
}

function updatePracticeGuidance(nextChar) {
  const visualAid = document.getElementById("practice-visual-aid");
  const guidance = highlightKeyboardAndHands(visualAid, nextChar);
  highlightKeyboardAndHands(document.getElementById("lesson1-hands-svg"), nextChar);

  const callout = document.getElementById("next-finger-callout");
  if (!nextChar) {
    callout.textContent = "Texto concluído!";
    callout.style.background = "#ecfdf5";
    callout.style.color = "#047857";
    return;
  }
  callout.textContent = guidance.hintText;
  callout.style.background = guidance.bg || "#edf2f8";
  callout.style.color = guidance.color || "#0f253e";
}

async function handlePracticeOrLessonTestComplete(metrics) {
  const lesson = getLessonByNumber(state.currentLessonNumber);
  const isTest = state.currentStepIndex === TEST_STEP_INDEX;
  const passed = isTest
    ? metrics.wpm >= lesson.targetWpm && metrics.accuracy >= lesson.targetAccuracy
    : metrics.accuracy >= Math.max(80, lesson.targetAccuracy - 5);

  const attemptTitle = isTest
    ? `Teste de Aprovação — Lição ${lesson.number}`
    : `Lição ${lesson.number} · ${lesson.exercises[state.currentStepIndex].title}`;

  try {
    const res = await firebaseService.recordAttempt(state.user.uid, state.bundle, {
      type: isTest ? "lesson_test" : "exercise",
      lessonNumber: lesson.number,
      exerciseIndex: isTest ? 0 : state.currentStepIndex + 1,
      title: attemptTitle,
      level: lesson.level,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      accuracy: metrics.accuracy,
      errors: metrics.errors,
      durationSeconds: metrics.elapsedSeconds,
      passed,
      requiredWpm: lesson.targetWpm,
      requiredAccuracy: lesson.targetAccuracy,
      errorMap: metrics.errorMap
    });

    state.bundle = res.bundle;
    renderSidebarProfile();

    // Disparo automático de e-mail a cada lição superada (resumo + orientação da próxima lição)
    let emailNotice = "";
    if (isTest && passed && state.bundle?.profile?.email) {
      try {
        const emailCfg = await firebaseService.loadEmailConfig();
        if (emailCfg.autoSendOnLessonPass !== false) {
          const mailContent = buildLessonCompletedEmail({
            studentName: state.bundle.profile.name,
            studentEmail: state.bundle.profile.email,
            lessonNumber: lesson.number,
            metrics
          });
          const delivery = await firebaseService.queueAndSendEmail({
            kind: "lesson_completed",
            studentUid: state.user.uid,
            studentName: state.bundle.profile.name,
            studentEmail: state.bundle.profile.email,
            lessonNumber: lesson.number,
            subject: mailContent.subject,
            text: mailContent.text,
            html: mailContent.html,
            sentBy: PROFESSOR_EMAIL,
            emailConfig: emailCfg
          });
          emailNotice =
            delivery.deliveryStatus === "sent"
              ? ` Um e-mail com o resumo da Lição ${lesson.number} e orientações da próxima etapa foi enviado para ${state.bundle.profile.email}.`
              : ` O resumo da Lição ${lesson.number} e a orientação da próxima etapa foram registrados para envio ao seu e-mail (${state.bundle.profile.email}).`;
        }
      } catch (mailErr) {
        console.warn("Aviso no envio automático de resumo por e-mail:", mailErr);
      }
    }

    openResultModal({
      mode: isTest ? "lesson_test" : "exercise",
      lesson,
      metrics,
      passed,
      unlockedNewLesson: res.unlockedNewLesson,
      nextUnlockedLesson: res.nextUnlockedLesson,
      emailNotice
    });
  } catch (err) {
    showToast("Erro ao salvar resultado: " + err.message);
  }
}

// =========================================================================
// Teste de Velocidade Proporcional ao Nível
// =========================================================================

function renderSpeedTestView() {
  if (!state.bundle) return;
  if (!speedEngine) {
    speedEngine = new TypingEngine({
      displayEl: document.getElementById("speed-text-display"),
      inputEl: document.getElementById("speed-hidden-input"),
      stageEl: document.getElementById("speed-typing-stage"),
      focusOverlayEl: document.getElementById("speed-focus-overlay"),
      onProgress: (m) => {
        document.getElementById("speed-live-wpm").textContent = String(m.wpm);
        document.getElementById("speed-live-cpm").textContent = String(m.cpm);
        document.getElementById("speed-live-acc").textContent = `${m.accuracy}%`;
        document.getElementById("speed-live-errors").textContent = String(m.errors);
        document.getElementById("speed-live-time").textContent = formatClock(m.displaySeconds);
      },
      onComplete: handleSpeedTestComplete
    });
    speedEngine.setSoundEnabled(state.soundEnabled);
  }

  prepareProportionalSpeedTest();
}

function prepareProportionalSpeedTest() {
  const { profile } = state.bundle;
  const spec = generateProportionalSpeedTest({
    unlockedLesson: profile.unlockedLesson,
    avgWpm: profile.stats.avgWpm,
    durationSeconds: state.speedDuration,
    keyErrors: profile.stats.keyErrors
  });
  state.speedTestSpec = spec;

  document.getElementById("speed-level-badge").textContent =
    `Nível Detectado: ${spec.level} (Lição ${profile.unlockedLesson}/${TOTAL_LESSONS})`;
  document.getElementById("speed-level-desc").textContent = spec.description;
  document.getElementById("speed-target-summary").textContent =
    `Meta proporcional ao seu nível: ≥ ${spec.targetWpm} PPM e ≥ ${spec.targetAccuracy}% de precisão em ${spec.durationSeconds}s`;

  const weakEl = document.getElementById("speed-weak-keys");
  if (spec.reinforcedKeys.length > 0) {
    weakEl.textContent = `Reforço inteligente aplicado para suas teclas com mais erros: ${spec.reinforcedKeys.map((k) => k.toUpperCase()).join(", ")}`;
    weakEl.classList.remove("hidden");
  } else {
    weakEl.classList.add("hidden");
  }

  speedEngine.load(spec.text, { timeLimitSeconds: spec.durationSeconds });
  speedEngine.focus();
}

async function handleSpeedTestComplete(metrics) {
  const spec = state.speedTestSpec;
  const passed = metrics.wpm >= spec.targetWpm && metrics.accuracy >= spec.targetAccuracy;

  try {
    const res = await firebaseService.recordAttempt(state.user.uid, state.bundle, {
      type: "level_test",
      lessonNumber: 0,
      exerciseIndex: 0,
      title: `Teste de Velocidade (${spec.level} · ${spec.durationSeconds}s)`,
      level: spec.level,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      accuracy: metrics.accuracy,
      errors: metrics.errors,
      durationSeconds: metrics.elapsedSeconds,
      passed,
      requiredWpm: spec.targetWpm,
      requiredAccuracy: spec.targetAccuracy,
      errorMap: metrics.errorMap
    });

    state.bundle = res.bundle;
    renderSidebarProfile();
    openResultModal({ mode: "level_test", spec, metrics, passed });
  } catch (err) {
    showToast("Erro ao salvar teste de velocidade: " + err.message);
  }
}

// =========================================================================
// Histórico, Gráfico SVG e Teclas com Mais Erros
// =========================================================================

function renderHistoryView() {
  if (!state.bundle) return;
  const attempts = state.bundle.testAttempts || [];
  const filtered =
    state.historyFilter === "all"
      ? attempts
      : attempts.filter((a) => a.type === state.historyFilter);

  const chartBox = document.getElementById("evolution-chart");
  const chronological = [...attempts].slice(0, 15).reverse();

  if (chronological.length < 2) {
    chartBox.innerHTML = `<p style="color:var(--text-muted);padding:32px 0;text-align:center;">Conclua pelo menos 2 exercícios ou testes para visualizar o gráfico de evolução de PPM e Precisão.</p>`;
  } else {
    const w = 640;
    const h = 190;
    const padX = 36;
    const padY = 20;
    const maxWpm = Math.max(40, ...chronological.map((a) => a.wpm + 10));
    const stepX = (w - padX * 2) / Math.max(1, chronological.length - 1);

    const wpmPoints = chronological
      .map((a, i) => {
        const x = padX + i * stepX;
        const y = h - padY - (a.wpm / maxWpm) * (h - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    const accPoints = chronological
      .map((a, i) => {
        const x = padX + i * stepX;
        const y = h - padY - (a.accuracy / 100) * (h - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    const dots = chronological
      .map((a, i) => {
        const x = padX + i * stepX;
        const y = h - padY - (a.wpm / maxWpm) * (h - padY * 2);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#004489"><title>${escapeHtml(a.title)}: ${a.wpm} PPM (${a.accuracy}%)</title></circle>`;
      })
      .join("");

    chartBox.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;">
        <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="#c2d1e3" stroke-width="1"/>
        <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="#dce5f0" stroke-dasharray="4 4"/>
        <polyline fill="none" stroke="#f5a623" stroke-width="2" stroke-dasharray="5 4" points="${accPoints}"/>
        <polyline fill="none" stroke="#004489" stroke-width="3" points="${wpmPoints}"/>
        ${dots}
        <text x="${padX}" y="14" font-size="11" font-weight="700" fill="#004489">● PPM (máx. ${maxWpm})</text>
        <text x="${padX + 135}" y="14" font-size="11" font-weight="700" fill="#c27803">-- Precisão (%)</text>
      </svg>
    `;
  }

  const weakList = document.getElementById("weak-keys-list");
  const keyEntries = Object.entries(state.bundle.profile.stats.keyErrors || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  if (keyEntries.length === 0) {
    weakList.innerHTML = `<p style="color:var(--text-muted);font-size:0.88rem;">Nenhum erro registrado ainda. Continue praticando para gerar seu diagnóstico por tecla.</p>`;
  } else {
    weakList.innerHTML = keyEntries
      .map(
        ([k, count]) => `
        <div class="weak-key-row">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="weak-key-char">${escapeHtml(k.toUpperCase())}</span>
            <div>
              <strong style="font-size:0.88rem;">Tecla "${escapeHtml(k)}"</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">Reforçada nos testes proporcionais</div>
            </div>
          </div>
          <span class="badge badge-danger">${count} erro${count > 1 ? "s" : ""}</span>
        </div>
      `
      )
      .join("");
  }

  const tbody = document.getElementById("history-table-body");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:26px;">Nenhum registro encontrado para este filtro.</td></tr>`;
    return;
  }

  const typeLabels = {
    exercise: "Exercício",
    lesson_test: "Teste de Lição",
    level_test: "Teste de Velocidade"
  };

  tbody.innerHTML = filtered
    .map(
      (a) => `
      <tr>
        <td>${formatDatePtBr(a.createdAt)}</td>
        <td><strong>${escapeHtml(a.title)}</strong></td>
        <td><span class="badge badge-neutral">${typeLabels[a.type] || a.type}</span></td>
        <td style="font-family:var(--font-mono);font-weight:700;">${a.wpm} PPM</td>
        <td style="font-family:var(--font-mono);">${a.accuracy}%</td>
        <td>${a.errors}</td>
        <td>
          <span class="badge ${a.passed ? "badge-success" : "badge-warning"}">
            ${a.passed ? "Aprovado" : "Praticar Mais"}
          </span>
        </td>
      </tr>
    `
    )
    .join("");
}

// =========================================================================
// Certificado Digital (Lição 30)
// =========================================================================

function renderCertificateView() {
  if (!state.bundle) return;
  const { profile, lessonProgress } = state.bundle;
  const passedCount = Object.values(lessonProgress || {}).filter((lp) => lp.testPassed).length;
  const examPassed = Boolean(lessonProgress?.lesson_30?.testPassed);

  document.getElementById("cert-locked-box").classList.toggle("hidden", examPassed);
  document.getElementById("cert-ready-box").classList.toggle("hidden", !examPassed);

  if (!examPassed) {
    document.getElementById("cert-locked-progress").textContent =
      `Você concluiu ${passedCount} de ${TOTAL_LESSONS} lições. Aprove o Exame Final (Lição ${TOTAL_LESSONS}) para liberar seu certificado oficial StepDigita.`;
    return;
  }

  const exam = lessonProgress.lesson_30;
  document.getElementById("cert-student-name").textContent = profile.name;
  document.getElementById("cert-school-line").textContent = profile.school
    ? `Turma / Instituição: ${profile.school}`
    : "Portal dos Alunos · Prof. Stepherson Fontoura — Método Brasileiro ABNT2";
  document.getElementById("cert-wpm").textContent = `${exam.bestWpm} PPM`;
  document.getElementById("cert-accuracy").textContent = `${exam.bestAccuracy}%`;
  document.getElementById("cert-date").textContent = formatDateLongPtBr(exam.passedAt || new Date().toISOString());
  document.getElementById("cert-code").textContent =
    "SD-" + (profile.uid || "DEMO").slice(0, 6).toUpperCase() + "-ABNT2";
}

// =========================================================================
// Modal de Resultado
// =========================================================================

function openResultModal({ mode, lesson, spec, metrics, passed, unlockedNewLesson, nextUnlockedLesson, emailNotice = "" }) {
  const modal = document.getElementById("result-modal");
  const titleEl = document.getElementById("result-modal-title");
  const bannerEl = document.getElementById("result-modal-banner");
  const diagEl = document.getElementById("result-modal-diagnosis");
  const actionsEl = document.getElementById("result-modal-actions");

  document.getElementById("res-wpm").textContent = `${metrics.wpm} PPM`;
  document.getElementById("res-acc").textContent = `${metrics.accuracy}%`;
  document.getElementById("res-err").textContent = String(metrics.errors);

  const topErrors = Object.entries(metrics.errorMap || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  diagEl.innerHTML =
    (topErrors.length > 0
      ? `<p style="font-size:0.88rem;color:var(--text-secondary);margin:0;"><strong>Teclas para revisar:</strong> ${topErrors
          .map(([k, c]) => `<span class="key-chip">${escapeHtml(k.toUpperCase())} (${c}x)</span>`)
          .join(" ")}</p>`
      : `<p style="font-size:0.88rem;color:var(--success-700);margin:0;"><strong>Excelente precisão!</strong> Nenhum erro registrado nesta rodada.</p>`) +
    (emailNotice
      ? `<p style="font-size:0.83rem;color:var(--brand-700);background:var(--brand-50);padding:9px 12px;border-radius:8px;margin:10px 0 0;">✉️ ${escapeHtml(emailNotice.trim())}</p>`
      : "");

  bannerEl.className = `result-banner ${passed ? "passed" : "failed"}`;
  actionsEl.innerHTML = "";

  if (mode === "lesson_test") {
    if (passed) {
      titleEl.textContent = `Aprovado na Lição ${lesson.number}!`;
      bannerEl.textContent = unlockedNewLesson
        ? `Parabéns! Você superou a meta (${lesson.targetWpm} PPM e ${lesson.targetAccuracy}%) e desbloqueou a Lição ${nextUnlockedLesson}!`
        : lesson.number === TOTAL_LESSONS
        ? "Parabéns! Você foi aprovado no Exame Final e liberou seu Certificado Digital StepDigita!"
        : `Excelente desempenho! Você manteve a aprovação na Lição ${lesson.number}.`;

      if (lesson.number < TOTAL_LESSONS) {
        actionsEl.appendChild(
          makeActionBtn(`Avançar para Lição ${lesson.number + 1} →`, "btn btn-amber", () => {
            closeResultModal();
            openLesson(lesson.number + 1, 0);
          })
        );
      } else {
        actionsEl.appendChild(
          makeActionBtn("Emitir Certificado Digital", "btn btn-amber", () => {
            closeResultModal();
            switchView("certificate");
          })
        );
      }
      actionsEl.appendChild(
        makeActionBtn("Voltar ao Painel", "btn btn-secondary", () => {
          closeResultModal();
          switchView("dashboard");
        })
      );
    } else {
      titleEl.textContent = `Quase lá! Continue praticando a Lição ${lesson.number}`;
      const missing = [];
      if (metrics.wpm < lesson.targetWpm) missing.push(`velocidade mínima de ${lesson.targetWpm} PPM (você fez ${metrics.wpm} PPM)`);
      if (metrics.accuracy < lesson.targetAccuracy) missing.push(`precisão mínima de ${lesson.targetAccuracy}% (você fez ${metrics.accuracy}%)`);
      bannerEl.textContent = `Para avançar para a próxima lição, é necessário atingir ${missing.join(" e ")}.`;

      actionsEl.appendChild(
        makeActionBtn("Voltar aos Exercícios", "btn btn-secondary", () => {
          closeResultModal();
          openLesson(lesson.number, 0);
        })
      );
      actionsEl.appendChild(
        makeActionBtn("Gerar Novo Teste", "btn btn-primary", () => {
          closeResultModal();
          loadCurrentPracticeStep(true);
        })
      );
    }
  } else if (mode === "exercise") {
    const exObj = lesson.exercises[state.currentStepIndex];
    titleEl.textContent = `${exObj.title} Concluído!`;
    bannerEl.textContent =
      state.currentStepIndex < 2
        ? "Progresso salvo! Continue para o próximo bloco de 5 linhas ou volte ao exercício anterior para reforçar."
        : "Excelente! Você concluiu todas as 15 linhas desta lição. Faça agora o Teste de Aprovação para liberar a próxima lição!";

    actionsEl.appendChild(
      makeActionBtn("Repetir Exercício", "btn btn-secondary", () => {
        closeResultModal();
        loadCurrentPracticeStep(false);
      })
    );
    if (state.currentStepIndex > 0) {
      actionsEl.appendChild(
        makeActionBtn("← Exercício Anterior", "btn btn-ghost", () => {
          closeResultModal();
          openLesson(lesson.number, state.currentStepIndex - 1);
        })
      );
    }
    const nextIdx = state.currentStepIndex >= 2 ? TEST_STEP_INDEX : state.currentStepIndex + 1;
    actionsEl.appendChild(
      makeActionBtn(
        nextIdx === TEST_STEP_INDEX ? "Fazer Teste de Aprovação →" : "Próximo Exercício →",
        nextIdx === TEST_STEP_INDEX ? "btn btn-amber" : "btn btn-primary",
        () => {
          closeResultModal();
          openLesson(lesson.number, nextIdx);
        }
      )
    );
  } else {
    titleEl.textContent = passed ? "Meta do Nível Superada!" : "Teste de Velocidade Concluído";
    bannerEl.textContent = passed
      ? `Excelente! Você atingiu ${metrics.wpm} PPM com ${metrics.accuracy}% de precisão no nível ${spec.level}.`
      : `Resultado registrado no histórico! A meta proporcional do nível ${spec.level} era ≥ ${spec.targetWpm} PPM e ≥ ${spec.targetAccuracy}%.`;

    actionsEl.appendChild(
      makeActionBtn("Ver Histórico", "btn btn-secondary", () => {
        closeResultModal();
        switchView("history");
      })
    );
    actionsEl.appendChild(
      makeActionBtn("Novo Teste Proporcional", "btn btn-primary", () => {
        closeResultModal();
        prepareProportionalSpeedTest();
      })
    );
  }

  modal.classList.remove("hidden");
}

function closeResultModal() {
  document.getElementById("result-modal").classList.add("hidden");
}

function makeActionBtn(label, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

function openFirebaseModal() {
  if (!isProfessorUser(state.user)) {
    showToast("Acesso restrito ao professor do curso.");
    return;
  }
  const cfg = getActiveFirebaseConfig();
  const isValid = isFirebaseConfigValid(cfg);
  document.getElementById("fb-apiKey").value = isValid ? cfg.apiKey : "";
  document.getElementById("fb-authDomain").value = isValid ? cfg.authDomain : "";
  document.getElementById("fb-projectId").value = isValid ? cfg.projectId : "";
  document.getElementById("fb-storageBucket").value = isValid ? cfg.storageBucket || "" : "";
  document.getElementById("fb-messagingSenderId").value = isValid ? cfg.messagingSenderId || "" : "";
  document.getElementById("fb-appId").value = isValid ? cfg.appId || "" : "";
  document.getElementById("firebase-modal").classList.remove("hidden");
}

function closeFirebaseModal() {
  document.getElementById("firebase-modal").classList.add("hidden");
}

// =========================================================================
// Painel Exclusivo do Professor (stepherson.licetti@gmail.com)
// =========================================================================

function bindProfessorListeners() {
  document.querySelectorAll(".prof-subtab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.professorSubTab = btn.dataset.proftab;
      renderProfessorSubTabs();
      if (state.professorSubTab === "emails") loadProfessorEmails();
      if (state.professorSubTab === "config") loadProfessorEmailConfigForm();
    });
  });

  document.getElementById("btn-prof-refresh").addEventListener("click", () => renderProfessorView());
  document.getElementById("btn-prof-reload-emails").addEventListener("click", () => loadProfessorEmails());
  document.getElementById("btn-prof-export-csv").addEventListener("click", exportStudentsCsv);

  document.getElementById("prof-search-input").addEventListener("input", renderProfessorStudentsTable);
  document.getElementById("prof-filter-select").addEventListener("change", renderProfessorStudentsTable);

  document.getElementById("prof-select-all").addEventListener("change", (e) => {
    const visible = getFilteredProfessorStudents();
    if (e.target.checked) {
      visible.forEach((s) => state.professorSelectedUids.add(s.uid));
    } else {
      visible.forEach((s) => state.professorSelectedUids.delete(s.uid));
    }
    renderProfessorStudentsTable();
  });

  document.getElementById("btn-prof-bulk-reminder").addEventListener("click", () => {
    const visible = getFilteredProfessorStudents();
    const chosen =
      state.professorSelectedUids.size > 0
        ? state.professorStudents.filter((s) => state.professorSelectedUids.has(s.uid))
        : visible;
    if (chosen.length === 0) {
      showToast("Nenhum aluno selecionado ou encontrado neste filtro.");
      return;
    }
    openReminderModal(chosen);
  });

  // Modal Detalhes do Aluno
  document.getElementById("btn-close-student-detail").addEventListener("click", closeStudentDetailModal);
  document.getElementById("btn-sd-close-bottom").addEventListener("click", closeStudentDetailModal);
  document.getElementById("btn-sd-send-reminder").addEventListener("click", () => {
    if (state.activeDetailStudent) {
      const target = state.activeDetailStudent;
      closeStudentDetailModal();
      openReminderModal([target]);
    }
  });

  // Modal de Lembrete
  document.getElementById("btn-close-reminder-modal").addEventListener("click", closeReminderModal);
  document.getElementById("form-send-reminder").addEventListener("submit", handleSendReminderSubmit);
  document.getElementById("btn-rem-open-gmail").addEventListener("click", handleOpenReminderInGmail);

  // Configuração de E-mail Automático
  const providerSel = document.getElementById("cfg-provider");
  providerSel.addEventListener("change", () => toggleEmailProviderBoxes(providerSel.value));

  document.getElementById("apps-script-code").textContent = APPS_SCRIPT_SNIPPET;
  document.getElementById("btn-copy-apps-script").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      showToast("Código do Google Apps Script copiado!");
    } catch {
      showToast("Selecione e copie o código diretamente da caixa.");
    }
  });

  document.getElementById("form-email-config").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isProfessorUser(state.user)) return;
    try {
      const saved = await firebaseService.saveEmailConfig({
        provider: document.getElementById("cfg-provider").value,
        autoSendOnLessonPass: document.getElementById("cfg-auto-lesson").checked,
        appsScriptUrl: document.getElementById("cfg-apps-script-url").value,
        emailjsServiceId: document.getElementById("cfg-ejs-service").value,
        emailjsTemplateId: document.getElementById("cfg-ejs-template").value,
        emailjsPublicKey: document.getElementById("cfg-ejs-key").value,
        senderName: document.getElementById("cfg-sender-name").value,
        replyTo: PROFESSOR_EMAIL
      });
      state.professorEmailConfig = saved;
      showToast("Configurações de envio automático salvas no Firebase!");
    } catch (err) {
      showToast("Erro ao salvar configurações: " + err.message);
    }
  });

  document.getElementById("btn-send-test-email").addEventListener("click", async () => {
    if (!isProfessorUser(state.user)) return;
    try {
      const cfg = await firebaseService.loadEmailConfig();
      const sample = buildLessonCompletedEmail({
        studentName: state.bundle?.profile?.name || "Prof. Stepherson",
        studentEmail: PROFESSOR_EMAIL,
        lessonNumber: 1,
        metrics: { wpm: 38, accuracy: 98, errors: 1 }
      });
      const delivery = await firebaseService.queueAndSendEmail({
        kind: "lesson_completed",
        studentUid: state.user.uid,
        studentName: "Teste Docente",
        studentEmail: PROFESSOR_EMAIL,
        lessonNumber: 1,
        subject: "[TESTE] " + sample.subject,
        text: sample.text,
        html: sample.html,
        sentBy: PROFESSOR_EMAIL,
        emailConfig: cfg
      });
      if (delivery.deliveryStatus === "sent") {
        showToast(`E-mail de teste disparado via ${delivery.deliveryChannel} para ${PROFESSOR_EMAIL}!`);
      } else if (delivery.deliveryStatus === "queued") {
        showToast("E-mail de teste registrado na fila 'mail' do Firestore. Configure o Apps Script ou EmailJS para disparo imediato.");
      } else {
        showToast("Falha no envio de teste: " + (delivery.errorMessage || "verifique as credenciais"));
      }
      loadProfessorEmails();
    } catch (err) {
      showToast("Erro no teste de e-mail: " + err.message);
    }
  });
}

function renderProfessorSubTabs() {
  document.querySelectorAll(".prof-subtab-btn").forEach((b) => {
    const active = b.dataset.proftab === state.professorSubTab;
    b.classList.toggle("btn-primary", active);
    b.classList.toggle("btn-secondary", !active);
  });
  document.getElementById("prof-panel-students").classList.toggle("hidden", state.professorSubTab !== "students");
  document.getElementById("prof-panel-emails").classList.toggle("hidden", state.professorSubTab !== "emails");
  document.getElementById("prof-panel-config").classList.toggle("hidden", state.professorSubTab !== "config");
}

async function renderProfessorView() {
  if (!isProfessorUser(state.user)) return;
  renderProfessorSubTabs();

  const tbody = document.getElementById("prof-students-tbody");
  tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--text-muted);">Carregando alunos cadastrados...</td></tr>`;

  try {
    state.professorStudents = await firebaseService.listAllStudentsForProfessor();
    state.professorEmailConfig = await firebaseService.loadEmailConfig();
    renderProfessorKpis();
    renderProfessorStudentsTable();
    if (state.professorSubTab === "emails") loadProfessorEmails();
    if (state.professorSubTab === "config") loadProfessorEmailConfigForm();
  } catch (err) {
    const hint =
      err?.code === "permission-denied"
        ? "Publique o novo arquivo firestore.rules no Firebase Console para habilitar a leitura docente de todos os alunos."
        : err.message;
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--crimson-500);font-weight:600;">${escapeHtml(hint)}</td></tr>`;
    showToast(hint);
  }
}

function getDaysSince(iso) {
  if (!iso) return 999;
  const diffMs = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function renderProfessorKpis() {
  const students = state.professorStudents;
  const total = students.length;
  const active7d = students.filter((s) => getDaysSince(s.updatedAt) <= 7).length;
  const inactive3d = students.filter((s) => getDaysSince(s.updatedAt) >= 3).length;

  const avgWpm = total
    ? Math.round(students.reduce((acc, s) => acc + (s.stats?.avgWpm || 0), 0) / total)
    : 0;
  const avgAcc = total
    ? Math.round(students.reduce((acc, s) => acc + (s.stats?.avgAccuracy || 0), 0) / total)
    : 0;
  const avgLesson = total
    ? (students.reduce((acc, s) => acc + (s.unlockedLesson || 1), 0) / total).toFixed(1)
    : "1.0";
  const certs = students.filter((s) => (s.unlockedLesson || 1) >= TOTAL_LESSONS && (s.stats?.passedTests || 0) >= TOTAL_LESSONS).length;

  document.getElementById("prof-kpi-total").textContent = String(total);
  document.getElementById("prof-kpi-active").textContent = `Ativos (7d): ${active7d}`;
  document.getElementById("prof-kpi-inactive").textContent = String(inactive3d);
  document.getElementById("prof-kpi-wpm").textContent = `${avgWpm} PPM`;
  document.getElementById("prof-kpi-acc").textContent = `Precisão média: ${avgAcc}%`;
  document.getElementById("prof-kpi-certs").textContent = String(certs);
  document.getElementById("prof-kpi-avg-lesson").textContent = `Média: Lição ${avgLesson}/${TOTAL_LESSONS}`;
}

function getFilteredProfessorStudents() {
  const queryText = (document.getElementById("prof-search-input")?.value || "").trim().toLowerCase();
  const filterVal = document.getElementById("prof-filter-select")?.value || "all";

  return state.professorStudents.filter((s) => {
    if (queryText) {
      const hay = `${s.name || ""} ${s.email || ""} ${s.school || ""}`.toLowerCase();
      if (!hay.includes(queryText)) return false;
    }
    if (filterVal === "inactive") return getDaysSince(s.updatedAt) >= 3;
    if (filterVal === "active") return getDaysSince(s.updatedAt) <= 7;
    if (filterVal === "certified") return (s.unlockedLesson || 1) >= TOTAL_LESSONS;
    if (["Iniciante", "Intermediário", "Avançado", "Profissional"].includes(filterVal)) {
      return s.currentLevel === filterVal;
    }
    return true;
  });
}

function renderProfessorStudentsTable() {
  const tbody = document.getElementById("prof-students-tbody");
  const list = getFilteredProfessorStudents();

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--text-muted);">Nenhum aluno encontrado com este filtro.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((s) => {
      const unlocked = s.unlockedLesson || 1;
      const pct = Math.round(((unlocked - 1) / TOTAL_LESSONS) * 100);
      const totalDone = (s.stats?.totalExercises || 0) + (s.stats?.totalTests || 0);
      const daysIdle = getDaysSince(s.updatedAt);
      const idleBadge =
        daysIdle >= 3
          ? `<span class="badge badge-warning">Inativo ${daysIdle}d</span>`
          : `<span class="badge badge-success">Ativo</span>`;
      const checked = state.professorSelectedUids.has(s.uid) ? "checked" : "";

      return `
        <tr>
          <td><input type="checkbox" class="prof-row-check" data-uid="${escapeHtml(s.uid)}" ${checked} /></td>
          <td>
            <strong>${escapeHtml(s.name || "Aluno")}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(s.email || "")}</div>
            ${s.school ? `<div style="font-size:0.74rem;color:var(--brand-600);font-weight:600;">${escapeHtml(s.school)}</div>` : ""}
          </td>
          <td>
            <div class="mini-progress-wrap">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;">
                <span>Lição ${unlocked}/${TOTAL_LESSONS}</span>
                <span style="color:var(--text-muted);">${escapeHtml(s.currentLevel || "Iniciante")}</span>
              </div>
              <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${Math.max(4, pct)}%"></div></div>
            </div>
          </td>
          <td style="font-family:var(--font-mono);font-weight:700;">${s.stats?.avgWpm || 0} / <span style="color:var(--brand-600);">${s.stats?.bestWpm || 0}</span></td>
          <td style="font-family:var(--font-mono);">${s.stats?.avgAccuracy || 0}%</td>
          <td>${totalDone} <span style="font-size:0.76rem;color:var(--text-muted);">(${formatDuration(s.stats?.totalPracticeSeconds || 0)})</span></td>
          <td>
            <div style="font-size:0.78rem;">${formatDatePtBr(s.updatedAt)}</div>
            ${idleBadge}
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" data-prof-detail="${escapeHtml(s.uid)}">👁️ Detalhes</button>
              <button type="button" class="btn btn-amber btn-sm" data-prof-remind="${escapeHtml(s.uid)}">✉️ Lembrete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".prof-row-check").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) state.professorSelectedUids.add(cb.dataset.uid);
      else state.professorSelectedUids.delete(cb.dataset.uid);
    });
  });

  tbody.querySelectorAll("[data-prof-detail]").forEach((btn) => {
    btn.addEventListener("click", () => openStudentDetailModal(btn.dataset.profDetail));
  });

  tbody.querySelectorAll("[data-prof-remind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = state.professorStudents.find((s) => s.uid === btn.dataset.profRemind);
      if (target) openReminderModal([target]);
    });
  });
}

async function openStudentDetailModal(studentUid) {
  if (!isProfessorUser(state.user)) return;
  try {
    const details = await firebaseService.loadStudentDetailsForProfessor(studentUid);
    const { profile, lessonProgress, testAttempts } = details;
    state.activeDetailStudent = profile;

    document.getElementById("sd-modal-title").textContent = profile.name || "Aluno";
    document.getElementById("sd-modal-sub").textContent =
      `${profile.email}${profile.school ? " · " + profile.school : ""} · Nível ${profile.currentLevel} · Cadastrado em ${formatDatePtBr(profile.createdAt)}`;

    document.getElementById("sd-lesson").textContent = `${profile.unlockedLesson || 1}/${TOTAL_LESSONS}`;
    document.getElementById("sd-wpm").textContent = `${profile.stats?.avgWpm || 0} / ${profile.stats?.bestWpm || 0}`;
    document.getElementById("sd-acc").textContent = `${profile.stats?.avgAccuracy || 0}%`;
    document.getElementById("sd-time").textContent = formatDuration(profile.stats?.totalPracticeSeconds || 0);

    // Matriz das 30 lições
    const matrixEl = document.getElementById("sd-lesson-matrix");
    matrixEl.innerHTML = CURRICULUM.map((lesson) => {
      const lp = lessonProgress[lesson.id];
      const passed = Boolean(lp?.testPassed);
      const isCurrent = lesson.number === (profile.unlockedLesson || 1) && !passed;
      const cls = passed ? "passed" : isCurrent ? "current" : "";
      const tip = lp
        ? `Lição ${lesson.number}: ${passed ? "Aprovada" : "Em andamento"} · Melhor: ${lp.bestWpm} PPM (${lp.bestAccuracy}%) · Tentativas: ${lp.attempts}`
        : `Lição ${lesson.number}: ${lesson.title}`;
      return `<div class="lesson-dot-cell ${cls}" title="${escapeHtml(tip)}">${String(lesson.number).padStart(2, "0")}</div>`;
    }).join("");

    // Teclas difíceis do aluno
    const weakEntries = Object.entries(profile.stats?.keyErrors || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    document.getElementById("sd-weak-keys").innerHTML =
      weakEntries.length > 0
        ? `<strong style="font-size:0.86rem;">Teclas com mais erros:</strong> ${weakEntries
            .map(([k, c]) => `<span class="key-chip" style="margin-left:4px;">${escapeHtml(k.toUpperCase())} (${c}x)</span>`)
            .join("")}`
        : `<span style="font-size:0.84rem;color:var(--text-muted);">Sem erros registrados até o momento.</span>`;

    // Histórico do aluno
    const tbody = document.getElementById("sd-attempts-tbody");
    if (testAttempts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">Este aluno ainda não concluiu exercícios ou testes.</td></tr>`;
    } else {
      tbody.innerHTML = testAttempts
        .map(
          (a) => `
          <tr>
            <td>${formatDatePtBr(a.createdAt)}</td>
            <td><strong>${escapeHtml(a.title)}</strong></td>
            <td style="font-family:var(--font-mono);font-weight:700;">${a.wpm} PPM</td>
            <td style="font-family:var(--font-mono);">${a.accuracy}%</td>
            <td>${a.errors}</td>
            <td><span class="badge ${a.passed ? "badge-success" : "badge-warning"}">${a.passed ? "Aprovado" : "Praticar"}</span></td>
          </tr>
        `
        )
        .join("");
    }

    document.getElementById("student-detail-modal").classList.remove("hidden");
  } catch (err) {
    showToast("Erro ao carregar detalhes do aluno: " + err.message);
  }
}

function closeStudentDetailModal() {
  document.getElementById("student-detail-modal").classList.add("hidden");
}

function openReminderModal(students) {
  if (!isProfessorUser(state.user)) return;
  state.reminderTargetStudents = students;
  const isBatch = students.length > 1;
  const first = students[0];

  document.getElementById("rem-recipients-summary").textContent = isBatch
    ? `Envio em lote para ${students.length} aluno(s): ${students
        .slice(0, 4)
        .map((s) => s.name)
        .join(", ")}${students.length > 4 ? ` e mais ${students.length - 4}...` : ""}`
    : `Destinatário: ${first.name} (${first.email}) · Lição ${first.unlockedLesson || 1}/${TOTAL_LESSONS}`;

  if (isBatch) {
    document.getElementById("rem-subject").value = "StepDigita: Lembrete de estudo — continue sua trilha de digitação!";
    document.getElementById("rem-body").value = [
      "Olá, {nome}!",
      "",
      "Passando para lembrar da sua prática diária no StepDigita (Portal dos Alunos).",
      "Você está atualmente na Lição {licao} de 30. Reserve 15 minutinhos hoje para concluir suas 15 linhas de exercício e avançar de nível!",
      "",
      "Qualquer dúvida, conte comigo em sala ou pelo Portal.",
      "Prof. Stepherson Fontoura — StepDigita"
    ].join("\n");
  } else {
    const sample = buildStudyReminderEmail({ student: first });
    document.getElementById("rem-subject").value = sample.subject;
    document.getElementById("rem-body").value = sample.text;
  }

  document.getElementById("reminder-modal").classList.remove("hidden");
}

function closeReminderModal() {
  document.getElementById("reminder-modal").classList.add("hidden");
}

async function handleSendReminderSubmit(e) {
  e.preventDefault();
  if (!isProfessorUser(state.user)) return;

  const targets = state.reminderTargetStudents;
  if (!targets.length) return;

  const subjectTpl = document.getElementById("rem-subject").value.trim();
  const bodyTpl = document.getElementById("rem-body").value.trim();
  const btn = document.getElementById("btn-rem-submit");
  btn.disabled = true;

  try {
    const cfg = await firebaseService.loadEmailConfig();
    let sentCount = 0;
    let queuedCount = 0;

    for (const student of targets) {
      const firstName = String(student.name || "Aluno").trim().split(/\s+/)[0];
      const lessonNum = student.unlockedLesson || 1;
      const personalizedSubject = subjectTpl
        .replaceAll("{nome}", firstName)
        .replaceAll("{licao}", String(lessonNum));
      const personalizedBody = bodyTpl
        .replaceAll("{nome}", firstName)
        .replaceAll("{licao}", String(lessonNum));

      const built = buildStudyReminderEmail({
        student,
        customSubject: personalizedSubject,
        customBody: personalizedBody
      });

      const res = await firebaseService.queueAndSendEmail({
        kind: "reminder",
        studentUid: student.uid,
        studentName: student.name || "Aluno",
        studentEmail: student.email,
        lessonNumber: lessonNum,
        subject: built.subject,
        text: built.text,
        html: built.html,
        sentBy: PROFESSOR_EMAIL,
        emailConfig: cfg
      });

      if (res.deliveryStatus === "sent") sentCount++;
      else queuedCount++;
    }

    closeReminderModal();
    if (sentCount > 0) {
      showToast(`Lembrete enviado para ${sentCount} aluno(s)!`);
    } else {
      showToast(
        `${queuedCount} lembrete(s) registrado(s) na fila do Firebase. Para entrega automática pelo seu Gmail, configure o Google Apps Script na aba "Configurar Envio Automático".`
      );
    }
    if (state.professorSubTab === "emails") loadProfessorEmails();
  } catch (err) {
    showToast("Erro ao enviar lembrete: " + err.message);
  } finally {
    btn.disabled = false;
  }
}

async function handleOpenReminderInGmail() {
  const targets = state.reminderTargetStudents;
  if (!targets.length) return;

  const subject = document.getElementById("rem-subject").value.trim();
  const text = document.getElementById("rem-body").value.trim();
  const toList = targets.map((s) => s.email).filter(Boolean).join(",");

  window.open(buildGmailComposeUrl({ to: toList, subject, text }), "_blank", "noopener");

  // Registra no histórico de e-mails
  for (const student of targets) {
    const built = buildStudyReminderEmail({ student, customSubject: subject, customBody: text });
    await firebaseService.queueAndSendEmail({
      kind: "reminder",
      studentUid: student.uid,
      studentName: student.name || "Aluno",
      studentEmail: student.email,
      lessonNumber: student.unlockedLesson || 1,
      subject: built.subject,
      text: built.text,
      html: built.html,
      sentBy: PROFESSOR_EMAIL,
      forceManualChannel: true
    });
  }
  closeReminderModal();
  showToast("Rascunho aberto no Gmail Web e registrado no histórico!");
}

async function loadProfessorEmails() {
  const tbody = document.getElementById("prof-emails-tbody");
  tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:22px;color:var(--text-muted);">Carregando histórico de e-mails...</td></tr>`;
  try {
    state.professorMailLogs = await firebaseService.listMailLogsForProfessor();
    if (state.professorMailLogs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">Nenhum e-mail registrado ainda.</td></tr>`;
      return;
    }

    const channelMap = {
      apps_script: "Gmail (Apps Script)",
      emailjs: "EmailJS",
      firestore_queue: "Fila Firestore (mail)",
      gmail_manual: "Gmail Web Manual"
    };
    const statusMap = {
      sent: { label: "Enviado", cls: "badge-success" },
      queued: { label: "Na Fila", cls: "badge-brand" },
      manual_opened: { label: "Aberto no Gmail", cls: "badge-neutral" },
      failed: { label: "Falhou", cls: "badge-danger" }
    };

    tbody.innerHTML = state.professorMailLogs
      .map((m) => {
        const st = statusMap[m.deliveryStatus] || { label: m.deliveryStatus, cls: "badge-neutral" };
        return `
          <tr>
            <td>${formatDatePtBr(m.createdAt)}</td>
            <td><strong>${escapeHtml(m.studentName || "")}</strong><div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(m.to || "")}</div></td>
            <td><span class="badge ${m.kind === "lesson_completed" ? "badge-success" : "badge-warning"}">${m.kind === "lesson_completed" ? `Lição ${m.lessonNumber} Superada` : "Lembrete Docente"}</span></td>
            <td>${escapeHtml(m.message?.subject || "-")}</td>
            <td>${escapeHtml(channelMap[m.deliveryChannel] || m.deliveryChannel || "-")}</td>
            <td><span class="badge ${st.cls}">${st.label}</span></td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:22px;color:var(--crimson-500);">${escapeHtml(err.message)}</td></tr>`;
  }
}

async function loadProfessorEmailConfigForm() {
  const cfg = await firebaseService.loadEmailConfig();
  state.professorEmailConfig = cfg;
  document.getElementById("cfg-auto-lesson").checked = cfg.autoSendOnLessonPass !== false;
  document.getElementById("cfg-provider").value = cfg.provider || "apps_script";
  document.getElementById("cfg-sender-name").value = cfg.senderName || "Prof. Stepherson Fontoura — StepDigita";
  document.getElementById("cfg-apps-script-url").value = cfg.appsScriptUrl || "";
  document.getElementById("cfg-ejs-service").value = cfg.emailjsServiceId || "";
  document.getElementById("cfg-ejs-template").value = cfg.emailjsTemplateId || "";
  document.getElementById("cfg-ejs-key").value = cfg.emailjsPublicKey || "";
  toggleEmailProviderBoxes(document.getElementById("cfg-provider").value);
}

function toggleEmailProviderBoxes(provider) {
  document.getElementById("cfg-box-apps-script").classList.toggle("hidden", provider !== "apps_script");
  document.getElementById("cfg-box-emailjs").classList.toggle("hidden", provider !== "emailjs");
}

function exportStudentsCsv() {
  const list = getFilteredProfessorStudents();
  if (list.length === 0) {
    showToast("Nenhum aluno para exportar.");
    return;
  }
  const header = ["Nome", "Email", "Turma/Escola", "Nivel", "Licao Atual", "PPM Medio", "Melhor PPM", "Precisao (%)", "Exercicios", "Testes", "Ultima Pratica"];
  const rows = list.map((s) => [
    s.name || "",
    s.email || "",
    s.school || "",
    s.currentLevel || "",
    `${s.unlockedLesson || 1}/${TOTAL_LESSONS}`,
    s.stats?.avgWpm || 0,
    s.stats?.bestWpm || 0,
    s.stats?.avgAccuracy || 0,
    s.stats?.totalExercises || 0,
    s.stats?.totalTests || 0,
    formatDatePtBr(s.updatedAt)
  ]);

  const csvContent =
    "\uFEFF" +
    [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(";"))
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `stepdigita-alunos-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Relatório CSV exportado com sucesso!");
}

function showToast(msg) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  window.setTimeout(() => el.remove(), 3800);
}

function getInitials(name) {
  const parts = String(name || "AL").trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const min = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const min = Math.floor(s / 60);
  if (min < 1) return `${s}s`;
  const h = Math.floor(min / 60);
  const remMin = min % 60;
  return h > 0 ? `${h}h ${remMin}min` : `${min} min`;
}

function formatDatePtBr(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatDateLongPtBr(iso) {
  const d = new Date(iso || Date.now());
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
