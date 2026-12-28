/**
 * Motor de Digitação em Tempo Real — StepDigita (ABNT2 / pt-BR)
 * Suporta textos corridos, exercícios multilinhas numerados (15 linhas),
 * teclas mortas ABNT2 (á, ã, ê, à), avanço via Enter/Espaço e captura automática de foco.
 */

export class TypingEngine {
  constructor({
    displayEl,
    inputEl,
    stageEl,
    focusOverlayEl,
    onProgress,
    onNextChar,
    onKeyFeedback,
    onComplete
  }) {
    this.displayEl = displayEl;
    this.inputEl = inputEl;
    this.stageEl = stageEl;
    this.focusOverlayEl = focusOverlayEl;
    this.onProgress = onProgress || (() => {});
    this.onNextChar = onNextChar || (() => {});
    this.onKeyFeedback = onKeyFeedback || (() => {});
    this.onComplete = onComplete || (() => {});

    this.text = "";
    this.index = 0;
    this.statuses = [];
    this.charEls = [];
    this.lineRows = [];
    this.charToLineIndex = [];
    this.startLineNumber = 1;
    this.totalLines = 1;

    this.startedAt = null;
    this.timerId = null;
    this.isFinished = false;
    this.isComposing = false;
    this.timeLimitSeconds = 0;
    this.soundEnabled = false;

    this.totalKeystrokes = 0;
    this.correctKeystrokes = 0;
    this.errorCount = 0;
    this.errorMap = {};

    this.audioCtx = null;

    this._bindEvents();
  }

  _isStageVisible() {
    if (!this.stageEl) return false;
    if (this.stageEl.offsetParent === null) return false;
    const modalOpen = document.querySelector(".modal-backdrop:not(.hidden)");
    return !modalOpen;
  }

  _bindEvents() {
    this.stageEl.addEventListener("click", (e) => {
      if (e.target.closest("button, label, input[type='checkbox']")) return;
      this.focus();
    });

    this.inputEl.addEventListener("focus", () => {
      this.stageEl.classList.add("active-focus");
      if (this.focusOverlayEl) this.focusOverlayEl.classList.add("hidden");
    });

    this.inputEl.addEventListener("blur", () => {
      this.isComposing = false;
      this.stageEl.classList.remove("active-focus");
    });

    this.inputEl.addEventListener("compositionstart", () => {
      this.isComposing = true;
    });

    this.inputEl.addEventListener("compositionend", (e) => {
      this.isComposing = false;
      const inserted = e.data || this.inputEl.value;
      if (inserted) {
        this._processInsertedText(inserted);
      }
      this.inputEl.value = "";
    });

    this.inputEl.addEventListener("input", (e) => {
      if (e.isComposing) return;
      this.isComposing = false;
      const val = this.inputEl.value;
      if (val) {
        this._processInsertedText(val);
        this.inputEl.value = "";
      }
    });

    this.inputEl.addEventListener("keydown", (e) => {
      if (this.isFinished) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        this._handleBackspace();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (this.text[this.index] === "\n") {
          this._processInsertedText("\n");
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
      }
    });

    // Captura global de segurança: se o palco estiver visível e o usuário começar a digitar
    // sem clicar antes no campo, transfere o foco automaticamente e registra a tecla!
    document.addEventListener("keydown", (e) => {
      if (this.isFinished || !this.text || !this._isStageVisible()) return;
      if (document.activeElement === this.inputEl) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        this.focus();
        this._handleBackspace();
        return;
      }

      if (e.key === "Enter" && this.text[this.index] === "\n") {
        e.preventDefault();
        this.focus();
        this._processInsertedText("\n");
        return;
      }

      if (e.key === "Dead") {
        this.focus();
        return;
      }

      if (e.key && e.key.length === 1) {
        e.preventDefault();
        this.focus();
        this._processInsertedText(e.key);
      }
    });
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = Boolean(enabled);
  }

  load(text, { timeLimitSeconds = 0, startLineNumber = 1 } = {}) {
    this.stopTimer();
    this.text = String(text || "").trim();
    this.startLineNumber = Number(startLineNumber) || 1;
    this.index = 0;
    this.statuses = new Array(this.text.length).fill("pending");
    this.charEls = [];
    this.lineRows = [];
    this.charToLineIndex = [];
    this.startedAt = null;
    this.isFinished = false;
    this.isComposing = false;
    this.timeLimitSeconds = Number(timeLimitSeconds) || 0;

    this.totalKeystrokes = 0;
    this.correctKeystrokes = 0;
    this.errorCount = 0;
    this.errorMap = {};

    this.inputEl.value = "";
    this._renderAllChars();
    this._emitMetrics();
    this.onNextChar(this.text[0] || "");
  }

  focus() {
    if (this.isFinished) return;
    this.inputEl.focus({ preventScroll: true });
    this.stageEl.classList.add("active-focus");
    if (this.focusOverlayEl) this.focusOverlayEl.classList.add("hidden");
  }

  stopTimer() {
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  destroy() {
    this.stopTimer();
  }

  _startIfNeeded() {
    if (this.startedAt !== null) return;
    this.startedAt = Date.now();
    this.timerId = window.setInterval(() => {
      this._emitMetrics();
      if (this.timeLimitSeconds > 0) {
        const elapsed = (Date.now() - this.startedAt) / 1000;
        if (elapsed >= this.timeLimitSeconds) {
          this._finish();
        }
      }
    }, 250);
  }

  _processInsertedText(inserted) {
    if (this.isFinished || !this.text) return;
    this._startIfNeeded();

    for (const ch of inserted) {
      if (this.index >= this.text.length) break;
      const expected = this.text[this.index];
      this.totalKeystrokes++;

      const isCorrect =
        expected === "\n" ? ch === "\n" || ch === " " : ch === expected;

      if (isCorrect) {
        this.correctKeystrokes++;
        this.statuses[this.index] = "correct";
        this._playTone(true);
      } else {
        this.errorCount++;
        this.statuses[this.index] = "error";
        const keyLabel =
          expected === " "
            ? "Espaço"
            : expected === "\n"
            ? "Enter"
            : expected.toLowerCase();
        this.errorMap[keyLabel] = (this.errorMap[keyLabel] || 0) + 1;
        this._playTone(false);
      }

      this.onKeyFeedback(ch === "\n" ? "Enter" : ch, isCorrect);
      const typedIdx = this.index;
      this.index++;
      this._updateCharDom(typedIdx);

      if (this.index < this.text.length) {
        this._updateCharDom(this.index);
      }

      if (this.index >= this.text.length) {
        this._updateLineHighlights();
        this._finish();
        return;
      }
    }

    this._updateLineHighlights();
    this._scrollCurrentIntoView();
    this._emitMetrics();
    this.onNextChar(this.text[this.index] || "");
  }

  _handleBackspace() {
    if (this.index <= 0 || this.isFinished) return;
    const prevIdx = this.index;
    this.index--;
    this.statuses[this.index] = "pending";
    if (prevIdx < this.text.length) {
      this._updateCharDom(prevIdx);
    }
    this._updateCharDom(this.index);
    this._updateLineHighlights();
    this._scrollCurrentIntoView();
    this._emitMetrics();
    this.onNextChar(this.text[this.index] || "");
  }

  _renderAllChars() {
    this.displayEl.innerHTML = "";
    this.charEls = new Array(this.text.length);
    this.lineRows = [];
    this.charToLineIndex = new Array(this.text.length);

    if (this.text.includes("\n")) {
      const container = document.createElement("div");
      container.className = "typing-lines-container";

      const lines = this.text.split("\n");
      this.totalLines = lines.length;
      let globalIdx = 0;

      lines.forEach((lineText, lineIdx) => {
        const row = document.createElement("div");
        row.className = lineIdx === 0 ? "typing-line-row active-line" : "typing-line-row";

        const gutter = document.createElement("span");
        gutter.className = "line-num-gutter";
        gutter.textContent = String(this.startLineNumber + lineIdx).padStart(2, "0");

        const content = document.createElement("div");
        content.className = "typing-line-content";

        for (let c = 0; c < lineText.length; c++) {
          const span = document.createElement("span");
          span.className = globalIdx === 0 ? "char current" : "char pending";
          span.textContent = lineText[c];
          content.appendChild(span);
          this.charEls[globalIdx] = span;
          this.charToLineIndex[globalIdx] = lineIdx;
          globalIdx++;
        }

        if (lineIdx < lines.length - 1) {
          const nlSpan = document.createElement("span");
          nlSpan.className = "char newline-token pending";
          nlSpan.textContent = "↵";
          content.appendChild(nlSpan);
          this.charEls[globalIdx] = nlSpan;
          this.charToLineIndex[globalIdx] = lineIdx;
          globalIdx++;
        }

        row.appendChild(gutter);
        row.appendChild(content);
        container.appendChild(row);
        this.lineRows.push(row);
      });

      this.displayEl.appendChild(container);
    } else {
      this.totalLines = 1;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < this.text.length; i++) {
        const span = document.createElement("span");
        span.className = i === 0 ? "char current" : "char pending";
        span.textContent = this.text[i];
        frag.appendChild(span);
        this.charEls[i] = span;
        this.charToLineIndex[i] = 0;
      }
      this.displayEl.appendChild(frag);
    }

    this.displayEl.scrollTop = 0;
  }

  _updateCharDom(i) {
    const span = this.charEls[i];
    if (!span) return;
    const isNewline = this.text[i] === "\n";
    const base = isNewline ? "char newline-token" : "char";
    if (i === this.index) {
      span.className = `${base} current`;
    } else {
      span.className = `${base} ${this.statuses[i]}`;
    }
  }

  _updateLineHighlights() {
    if (this.lineRows.length === 0) return;
    const currentLineIdx =
      this.index < this.charToLineIndex.length
        ? this.charToLineIndex[this.index]
        : this.lineRows.length;

    this.lineRows.forEach((row, idx) => {
      row.classList.toggle("active-line", idx === currentLineIdx);
      row.classList.toggle("completed-line", idx < currentLineIdx);
    });
  }

  _scrollCurrentIntoView() {
    const currentEl = this.charEls[this.index];
    if (!currentEl) return;
    const parent = this.displayEl;
    const targetRow =
      this.lineRows.length > 0
        ? this.lineRows[this.charToLineIndex[this.index]]
        : currentEl;
    if (!targetRow) return;
    const top = targetRow.offsetTop - parent.offsetTop;
    if (top > parent.scrollTop + parent.clientHeight - 62 || top < parent.scrollTop) {
      parent.scrollTop = Math.max(0, top - 44);
    }
  }

  getMetrics() {
    const now = Date.now();
    const elapsedSeconds = this.startedAt ? Math.max(0.5, (now - this.startedAt) / 1000) : 0;
    const effectiveSeconds =
      this.timeLimitSeconds > 0
        ? Math.min(this.timeLimitSeconds, elapsedSeconds)
        : elapsedSeconds;

    const minutes = effectiveSeconds > 0 ? effectiveSeconds / 60 : 0;
    const correctCharsOnBoard = this.statuses.slice(0, this.index).filter((s) => s === "correct").length;

    const wpm = minutes > 0 ? Math.min(300, Math.round(correctCharsOnBoard / 5 / minutes)) : 0;
    const cpm = minutes > 0 ? Math.min(1500, Math.round(correctCharsOnBoard / minutes)) : 0;
    const accuracy =
      this.totalKeystrokes > 0
        ? Math.max(0, Math.min(100, Math.round((this.correctKeystrokes / this.totalKeystrokes) * 100)))
        : 100;

    const remainingSeconds =
      this.timeLimitSeconds > 0
        ? Math.max(0, Math.ceil(this.timeLimitSeconds - elapsedSeconds))
        : Math.floor(elapsedSeconds);

    const progressPercent =
      this.text.length > 0 ? Math.min(100, Math.round((this.index / this.text.length) * 100)) : 0;

    const activeLineRel =
      this.index < this.charToLineIndex.length
        ? this.charToLineIndex[this.index] + 1
        : this.totalLines;

    return {
      wpm,
      cpm,
      accuracy,
      errors: this.errorCount,
      elapsedSeconds: Math.max(1, Math.round(effectiveSeconds || 1)),
      displaySeconds: remainingSeconds,
      isCountdown: this.timeLimitSeconds > 0,
      progressPercent,
      currentLineNumber: this.startLineNumber + activeLineRel - 1,
      totalLines: this.totalLines,
      typedChars: this.index,
      totalChars: this.text.length,
      errorMap: { ...this.errorMap }
    };
  }

  _emitMetrics() {
    this.onProgress(this.getMetrics());
  }

  _finish() {
    if (this.isFinished) return;
    this.isFinished = true;
    this.stopTimer();
    const metrics = this.getMetrics();
    this.onProgress(metrics);
    this.onNextChar("");
    this.onComplete(metrics);
  }

  _playTone(isCorrect) {
    if (!this.soundEnabled) return;
    try {
      if (!this.audioCtx) {
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        if (AudioContextCls) this.audioCtx = new AudioContextCls();
      }
      if (!this.audioCtx) return;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = isCorrect ? "sine" : "triangle";
      osc.frequency.value = isCorrect ? 620 : 210;
      gain.gain.value = isCorrect ? 0.025 : 0.045;
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + (isCorrect ? 0.03 : 0.07));
    } catch {
      // Ignora restrições de áudio do navegador
    }
  }
}
