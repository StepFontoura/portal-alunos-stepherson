/**
 * Interatividade da Página de Divulgação — StepDigita (Portal dos Alunos · Prof. Stepherson Fontoura)
 * Mini-Simulador de Digitação ao Vivo, Diagrama das Mãos, Grade Filtrável das 30 Lições e FAQ.
 */

import { CURRICULUM, MODULES, LINES_PER_LESSON } from "./curriculum.js";
import { renderHandsSvgHTML } from "./keyboard-ui.js";

const DEMO_PHRASES = [
  "o curso stepdigita ensina voce a digitar rapido com todos os dez dedos no padrao abnt2.",
  "mantenha os dedos indicadores nas teclas f e j e olhe sempre para a tela do computador.",
  "sao trinta licoes completas com quinze linhas de pratica cada no portal dos alunos."
];

let activeLandingModule = "Iniciante";

document.addEventListener("DOMContentLoaded", () => {
  initHeroMiniDemo();
  renderLandingHandsVisual();
  renderLandingModuleFilters();
  renderLandingCurriculum();
  initFaqAccordion();
});

function initHeroMiniDemo() {
  const display = document.getElementById("hero-demo-text");
  const input = document.getElementById("hero-demo-input");
  const wpmEl = document.getElementById("hero-demo-wpm");
  const accEl = document.getElementById("hero-demo-acc");
  const progEl = document.getElementById("hero-demo-progress");
  const statusEl = document.getElementById("hero-demo-status");
  const resetBtn = document.getElementById("hero-demo-reset");

  if (!display || !input) return;

  let phraseIdx = 0;
  let startedAt = null;

  function loadPhrase() {
    startedAt = null;
    input.value = "";
    wpmEl.textContent = "0";
    accEl.textContent = "100%";
    progEl.textContent = "0%";
    statusEl.textContent = "Digite a frase abaixo para testar sua velocidade agora:";
    renderChars("");
  }

  function renderChars(typed) {
    const target = DEMO_PHRASES[phraseIdx];
    let correct = 0;
    const html = target
      .split("")
      .map((ch, i) => {
        if (i < typed.length) {
          const ok = typed[i] === ch;
          if (ok) correct++;
          return `<span class="ch ${ok ? "correct" : "wrong"}">${escapeHtml(ch)}</span>`;
        }
        if (i === typed.length) {
          return `<span class="ch current">${escapeHtml(ch)}</span>`;
        }
        return `<span class="ch">${escapeHtml(ch)}</span>`;
      })
      .join("");

    display.innerHTML = html;

    const pct = Math.min(100, Math.round((typed.length / target.length) * 100));
    progEl.textContent = `${pct}%`;

    if (typed.length > 0) {
      if (!startedAt) startedAt = Date.now();
      const minutes = Math.max(0.02, (Date.now() - startedAt) / 60000);
      const wpm = Math.min(250, Math.round(correct / 5 / minutes));
      const acc = Math.round((correct / typed.length) * 100);
      wpmEl.textContent = String(wpm);
      accEl.textContent = `${acc}%`;

      if (typed.length >= target.length) {
        statusEl.textContent = `Excelente! Você alcançou ${wpm} PPM com ${acc}% de precisão. Cadastre-se no StepDigita para salvar sua evolução!`;
      }
    }
  }

  input.addEventListener("focus", () => display.classList.add("focused"));
  input.addEventListener("blur", () => display.classList.remove("focused"));
  display.addEventListener("click", () => input.focus());

  input.addEventListener("input", () => {
    const target = DEMO_PHRASES[phraseIdx];
    if (input.value.length > target.length) {
      input.value = input.value.slice(0, target.length);
    }
    renderChars(input.value);
  });

  resetBtn.addEventListener("click", () => {
    phraseIdx = (phraseIdx + 1) % DEMO_PHRASES.length;
    loadPhrase();
    input.focus();
  });

  loadPhrase();
}

function renderLandingHandsVisual() {
  const container = document.getElementById("landing-hands-svg");
  if (!container) return;
  container.innerHTML = renderHandsSvgHTML("landing-hands");
}

function renderLandingModuleFilters() {
  const bar = document.getElementById("landing-module-filters");
  if (!bar) return;

  bar.innerHTML = MODULES.map(
    (m) => `
      <button type="button" class="btn btn-sm ${activeLandingModule === m.id ? "btn-primary" : "btn-secondary"}" data-mod="${m.id}">
        ${m.label}
      </button>
    `
  ).join("");

  bar.querySelectorAll("[data-mod]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLandingModule = btn.dataset.mod;
      renderLandingModuleFilters();
      renderLandingCurriculum();
    });
  });
}

function renderLandingCurriculum() {
  const container = document.getElementById("landing-curriculum-grid");
  if (!container) return;

  const list =
    activeLandingModule === "all"
      ? CURRICULUM
      : CURRICULUM.filter((l) => l.level === activeLandingModule);

  container.innerHTML = list
    .map(
      (lesson) => `
      <article class="curriculum-item">
        <div class="lesson-num">${String(lesson.number).padStart(2, "0")}</div>
        <div>
          <h3>${escapeHtml(lesson.title)}</h3>
          <p>${escapeHtml(lesson.subtitle)}</p>
          <div class="curriculum-meta">
            <span>Nível: ${escapeHtml(lesson.level)}</span>
            <span>•</span>
            <span>${LINES_PER_LESSON} linhas de exercício</span>
            <span>•</span>
            <span>Aprovação: ≥ ${lesson.targetWpm} PPM e ${lesson.targetAccuracy}%</span>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function initFaqAccordion() {
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      if (!wasOpen) item.classList.add("open");
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
