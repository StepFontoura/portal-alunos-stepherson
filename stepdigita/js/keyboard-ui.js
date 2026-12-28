/**
 * Componente Interativo de Teclado ABNT2 + Diagrama SVG das Mãos e Dedos
 * Segue o padrão oficial das escolas brasileiras de digitação.
 */

export const FINGER_INFO = {
  l5: { id: "l5", name: "Mindinho Esquerdo", hand: "Mão Esquerda", homeKey: "A", color: "#e11d48", bg: "#ffe4e6" },
  l4: { id: "l4", name: "Anelar Esquerdo", hand: "Mão Esquerda", homeKey: "S", color: "#d97706", bg: "#fef3c7" },
  l3: { id: "l3", name: "Médio Esquerdo", hand: "Mão Esquerda", homeKey: "D", color: "#059669", bg: "#d1fae5" },
  l2: { id: "l2", name: "Indicador Esquerdo", hand: "Mão Esquerda", homeKey: "F", color: "#0284c7", bg: "#e0f2fe" },
  thumb: { id: "thumb", name: "Polegares (Espaço)", hand: "Ambas as Mãos", homeKey: "Espaço", color: "#475569", bg: "#f1f5f9" },
  r2: { id: "r2", name: "Indicador Direito", hand: "Mão Direita", homeKey: "J", color: "#4f46e5", bg: "#e0e7ff" },
  r3: { id: "r3", name: "Médio Direito", hand: "Mão Direita", homeKey: "K", color: "#0d9488", bg: "#ccfbf1" },
  r4: { id: "r4", name: "Anelar Direito", hand: "Mão Direita", homeKey: "L", color: "#7c3aed", bg: "#ede9fe" },
  r5: { id: "r5", name: "Mindinho Direito", hand: "Mão Direita", homeKey: "Ç", color: "#db2777", bg: "#fce7f3" }
};

/**
 * Layout Brasileiro ABNT2 completo
 */
export const ABNT2_ROWS = [
  [
    { id: "'", label: "'", sub: '"', finger: "l5" },
    { id: "1", label: "1", sub: "!", finger: "l5" },
    { id: "2", label: "2", sub: "@", finger: "l4" },
    { id: "3", label: "3", sub: "#", finger: "l3" },
    { id: "4", label: "4", sub: "$", finger: "l2" },
    { id: "5", label: "5", sub: "%", finger: "l2" },
    { id: "6", label: "6", sub: "¨", finger: "r2" },
    { id: "7", label: "7", sub: "&", finger: "r2" },
    { id: "8", label: "8", sub: "*", finger: "r3" },
    { id: "9", label: "9", sub: "(", finger: "r4" },
    { id: "0", label: "0", sub: ")", finger: "r5" },
    { id: "-", label: "-", sub: "_", finger: "r5" },
    { id: "=", label: "=", sub: "+", finger: "r5" },
    { id: "Backspace", label: "⌫", finger: "r5", cls: "wide-md" }
  ],
  [
    { id: "Tab", label: "Tab", finger: "l5", cls: "wide-sm" },
    { id: "q", label: "Q", finger: "l5" },
    { id: "w", label: "W", finger: "l4" },
    { id: "e", label: "E", finger: "l3" },
    { id: "r", label: "R", finger: "l2" },
    { id: "t", label: "T", finger: "l2" },
    { id: "y", label: "Y", finger: "r2" },
    { id: "u", label: "U", finger: "r2" },
    { id: "i", label: "I", finger: "r3" },
    { id: "o", label: "O", finger: "r4" },
    { id: "p", label: "P", finger: "r5" },
    { id: "´", label: "´", sub: "`", finger: "r5" },
    { id: "[", label: "[", sub: "{", finger: "r5" },
    { id: "Enter", label: "Enter ↵", finger: "r5", cls: "wide-sm" }
  ],
  [
    { id: "CapsLock", label: "Fixa", finger: "l5", cls: "wide-md" },
    { id: "a", label: "A", finger: "l5" },
    { id: "s", label: "S", finger: "l4" },
    { id: "d", label: "D", finger: "l3" },
    { id: "f", label: "F", finger: "l2", bump: true },
    { id: "g", label: "G", finger: "l2" },
    { id: "h", label: "H", finger: "r2" },
    { id: "j", label: "J", finger: "r2", bump: true },
    { id: "k", label: "K", finger: "r3" },
    { id: "l", label: "L", finger: "r4" },
    { id: "ç", label: "Ç", finger: "r5" },
    { id: "~", label: "~", sub: "^", finger: "r5" },
    { id: "]", label: "]", sub: "}", finger: "r5" }
  ],
  [
    { id: "ShiftLeft", label: "Shift ⇧", finger: "l5", cls: "wide-md" },
    { id: "\\", label: "\\", sub: "|", finger: "l5" },
    { id: "z", label: "Z", finger: "l5" },
    { id: "x", label: "X", finger: "l4" },
    { id: "c", label: "C", finger: "l3" },
    { id: "v", label: "V", finger: "l2" },
    { id: "b", label: "B", finger: "l2" },
    { id: "n", label: "N", finger: "r2" },
    { id: "m", label: "M", finger: "r2" },
    { id: ",", label: ",", sub: "<", finger: "r3" },
    { id: ".", label: ".", sub: ">", finger: "r4" },
    { id: ";", label: ";", sub: ":", finger: "r5" },
    { id: "/", label: "/", sub: "?", finger: "r5" },
    { id: "ShiftRight", label: "⇧ Shift", finger: "r5", cls: "wide-md" }
  ],
  [
    { id: " ", label: "Barra de Espaço", finger: "thumb", cls: "spacebar" }
  ]
];

// Mapa rápido tecla -> fingerId
const KEY_TO_FINGER = {};
for (const row of ABNT2_ROWS) {
  for (const key of row) {
    KEY_TO_FINGER[key.id] = key.finger;
  }
}

const SHIFTED_SYMBOLS = {
  "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "¨": "6",
  "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=",
  '"': "'", "{": "[", "}": "]", "|": "\\", "<": ",", ">": ".",
  ":": ";", "?": "/"
};

const ACCENT_MAP = {
  "á": { base: "a", dead: "´", deadShift: false, combo: "´ + a" },
  "é": { base: "e", dead: "´", deadShift: false, combo: "´ + e" },
  "í": { base: "i", dead: "´", deadShift: false, combo: "´ + i" },
  "ó": { base: "o", dead: "´", deadShift: false, combo: "´ + o" },
  "ú": { base: "u", dead: "´", deadShift: false, combo: "´ + u" },
  "ã": { base: "a", dead: "~", deadShift: false, combo: "~ + a" },
  "õ": { base: "o", dead: "~", deadShift: false, combo: "~ + o" },
  "â": { base: "a", dead: "~", deadShift: true, combo: "Shift + ~ (^) + a" },
  "ê": { base: "e", dead: "~", deadShift: true, combo: "Shift + ~ (^) + e" },
  "ô": { base: "o", dead: "~", deadShift: true, combo: "Shift + ~ (^) + o" },
  "à": { base: "a", dead: "´", deadShift: true, combo: "Shift + ´ (`) + a" },
  "Á": { base: "a", dead: "´", deadShift: false, upper: true, combo: "´ + Shift + A" },
  "É": { base: "e", dead: "´", deadShift: false, upper: true, combo: "´ + Shift + E" },
  "Í": { base: "i", dead: "´", deadShift: false, upper: true, combo: "´ + Shift + I" },
  "Ó": { base: "o", dead: "´", deadShift: false, upper: true, combo: "´ + Shift + O" },
  "Ú": { base: "u", dead: "´", deadShift: false, upper: true, combo: "´ + Shift + U" },
  "Ã": { base: "a", dead: "~", deadShift: false, upper: true, combo: "~ + Shift + A" },
  "Õ": { base: "o", dead: "~", deadShift: false, upper: true, combo: "~ + Shift + O" },
  "Â": { base: "a", dead: "~", deadShift: true, upper: true, combo: "Shift + ~ + Shift + A" },
  "Ê": { base: "e", dead: "~", deadShift: true, upper: true, combo: "Shift + ~ + Shift + E" },
  "Ô": { base: "o", dead: "~", deadShift: true, upper: true, combo: "Shift + ~ + Shift + O" },
  "À": { base: "a", dead: "´", deadShift: true, upper: true, combo: "Shift + ´ + Shift + A" }
};

function isLeftHandFinger(finger) {
  return finger === "l5" || finger === "l4" || finger === "l3" || finger === "l2";
}

/**
 * Retorna orientação completa para o caractere alvo no teclado ABNT2.
 */
export function getKeyGuidance(char) {
  if (!char) {
    return {
      keyIds: [],
      shiftKey: null,
      fingers: [],
      hintText: "Aguardando início da digitação"
    };
  }

  if (char === "\n") {
    return {
      keyIds: ["Enter"],
      shiftKey: null,
      fingers: ["r5"],
      fingerName: FINGER_INFO.r5.name,
      color: "#0f253e",
      bg: "#fef3c7",
      hintText: "Fim da linha — pressione Enter (mindinho direito) ou Espaço para a próxima linha"
    };
  }

  if (char === " ") {
    return {
      keyIds: [" "],
      shiftKey: null,
      fingers: ["thumb"],
      fingerName: FINGER_INFO.thumb.name,
      color: FINGER_INFO.thumb.color,
      bg: FINGER_INFO.thumb.bg,
      hintText: "Espaço — Polegar (mão esquerda ou direita)"
    };
  }

  if (ACCENT_MAP[char]) {
    const info = ACCENT_MAP[char];
    const baseFinger = KEY_TO_FINGER[info.base] || "l5";
    const shiftKey = info.deadShift || info.upper ? "ShiftLeft" : null;
    return {
      keyIds: [info.dead, info.base],
      shiftKey,
      fingers: ["r5", baseFinger],
      fingerName: `Mindinho Direito (${info.dead}) + ${FINGER_INFO[baseFinger].name}`,
      color: FINGER_INFO[baseFinger].color,
      bg: FINGER_INFO[baseFinger].bg,
      hintText: `Acento ABNT2 "${char}": pressione ${info.combo}`
    };
  }

  if (SHIFTED_SYMBOLS[char]) {
    const baseKey = SHIFTED_SYMBOLS[char];
    const finger = KEY_TO_FINGER[baseKey] || "r5";
    const shiftKey = isLeftHandFinger(finger) ? "ShiftRight" : "ShiftLeft";
    const shiftFinger = shiftKey === "ShiftRight" ? "r5" : "l5";
    return {
      keyIds: [baseKey],
      shiftKey,
      fingers: [finger, shiftFinger],
      fingerName: `${FINGER_INFO[finger].name} + ${shiftKey === "ShiftRight" ? "Shift Direito" : "Shift Esquerdo"}`,
      color: FINGER_INFO[finger].color,
      bg: FINGER_INFO[finger].bg,
      hintText: `Símbolo "${char}": segure ${shiftKey === "ShiftRight" ? "Shift Direito" : "Shift Esquerdo"} + tecla ${baseKey}`
    };
  }

  const lower = char.toLowerCase();
  const isUpper = char !== lower && char === char.toUpperCase();
  const finger = KEY_TO_FINGER[lower] || "r2";
  const fInfo = FINGER_INFO[finger];

  if (isUpper) {
    const shiftKey = isLeftHandFinger(finger) ? "ShiftRight" : "ShiftLeft";
    const shiftFinger = shiftKey === "ShiftRight" ? "r5" : "l5";
    return {
      keyIds: [lower],
      shiftKey,
      fingers: [finger, shiftFinger],
      fingerName: `${fInfo.name} + ${shiftKey === "ShiftRight" ? "Shift Direito" : "Shift Esquerdo"}`,
      color: fInfo.color,
      bg: fInfo.bg,
      hintText: `Maiúscula "${char}": ${shiftKey === "ShiftRight" ? "Shift Direito (mindinho dir.)" : "Shift Esquerdo (mindinho esq.)"} + ${lower.toUpperCase()}`
    };
  }

  return {
    keyIds: [lower],
    shiftKey: null,
    fingers: [finger],
    fingerName: fInfo.name,
    color: fInfo.color,
    bg: fInfo.bg,
    hintText: `Tecla "${char.toUpperCase()}" — ${fInfo.name} (posição base: ${fInfo.homeKey})`
  };
}

/**
 * Gera o HTML do Teclado Virtual ABNT2
 */
export function renderKeyboardHTML() {
  const rowsHtml = ABNT2_ROWS.map((row) => {
    const keysHtml = row
      .map((k) => {
        const classes = ["kb-key", `f-${k.finger}`];
        if (k.cls) classes.push(k.cls);
        if (k.bump) classes.push("home-bump");
        const subHtml = k.sub ? `<span class="sub-char">${escapeHtml(k.sub)}</span>` : "";
        return `<div class="${classes.join(" ")}" data-key="${escapeAttr(k.id)}" title="${escapeAttr(FINGER_INFO[k.finger].name)}">${subHtml}<span>${escapeHtml(k.label)}</span></div>`;
      })
      .join("");
    return `<div class="kb-row">${keysHtml}</div>`;
  }).join("");

  return `<div class="abnt2-keyboard" aria-label="Teclado virtual padrão brasileiro ABNT2">${rowsHtml}</div>`;
}

/**
 * Gera o SVG interativo das Duas Mãos com cores ergonômicas por dedo
 * e legenda da Fileira Guia (A S D F | Espaço | J K L Ç).
 */
export function renderHandsSvgHTML(idPrefix = "hands") {
  return `
    <div class="hands-svg-wrap">
      <svg class="hands-svg" viewBox="0 0 640 215" role="img" aria-label="Diagrama da posição correta das mãos e dos dez dedos no teclado ABNT2">
        <!-- MÃO ESQUERDA -->
        <g transform="translate(22, 10)">
          <text x="132" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">MÃO ESQUERDA (A S D F)</text>
          <!-- Palma esquerda -->
          <path d="M52,115 Q50,188 128,190 Q198,190 214,142 Q220,115 198,108 L66,105 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>
          <!-- Mindinho Esquerdo (L5 - A) -->
          <g class="hand-finger" data-finger="l5" id="${idPrefix}-l5">
            <rect x="44" y="48" width="28" height="72" rx="14" fill="#ffe4e6" stroke="#e11d48" stroke-width="2.5"/>
            <text x="58" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#e11d48">A</text>
            <text x="58" y="106" text-anchor="middle" font-size="9" font-weight="700" fill="#9f1239">Mín.</text>
          </g>
          <!-- Anelar Esquerdo (L4 - S) -->
          <g class="hand-finger" data-finger="l4" id="${idPrefix}-l4">
            <rect x="80" y="30" width="30" height="86" rx="15" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
            <text x="95" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="#d97706">S</text>
            <text x="95" y="102" text-anchor="middle" font-size="9" font-weight="700" fill="#92400e">Anel.</text>
          </g>
          <!-- Médio Esquerdo (L3 - D) -->
          <g class="hand-finger" data-finger="l3" id="${idPrefix}-l3">
            <rect x="118" y="22" width="31" height="92" rx="15" fill="#d1fae5" stroke="#059669" stroke-width="2.5"/>
            <text x="133" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">D</text>
            <text x="133" y="100" text-anchor="middle" font-size="9" font-weight="700" fill="#065f46">Méd.</text>
          </g>
          <!-- Indicador Esquerdo (L2 - F) -->
          <g class="hand-finger" data-finger="l2" id="${idPrefix}-l2">
            <rect x="157" y="34" width="31" height="84" rx="15" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
            <text x="172" y="66" text-anchor="middle" font-size="14" font-weight="800" fill="#0284c7">F</text>
            <rect x="165" y="72" width="14" height="3" rx="1.5" fill="#0284c7"/>
            <text x="172" y="104" text-anchor="middle" font-size="9" font-weight="700" fill="#075985">Ind.</text>
          </g>
          <!-- Polegar Esquerdo (Espaço) -->
          <g class="hand-finger" data-finger="thumb" id="${idPrefix}-thumb-l">
            <rect x="196" y="114" width="62" height="28" rx="14" transform="rotate(14 196 114)" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/>
            <text x="225" y="139" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">ESPAÇO</text>
          </g>
        </g>

        <!-- Divisória central -->
        <line x1="320" y1="30" x2="320" y2="195" stroke="#cbd5e1" stroke-dasharray="5 5" stroke-width="1.5"/>

        <!-- MÃO DIREITA -->
        <g transform="translate(342, 10)">
          <text x="142" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">MÃO DIREITA (J K L Ç)</text>
          <!-- Palma direita -->
          <path d="M76,108 Q54,115 60,142 Q76,190 146,190 Q224,188 222,115 L208,105 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>
          <!-- Polegar Direito (Espaço) -->
          <g class="hand-finger" data-finger="thumb" id="${idPrefix}-thumb-r">
            <rect x="16" y="128" width="62" height="28" rx="14" transform="rotate(-14 16 128)" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/>
            <text x="49" y="139" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">ESPAÇO</text>
          </g>
          <!-- Indicador Direito (R2 - J) -->
          <g class="hand-finger" data-finger="r2" id="${idPrefix}-r2">
            <rect x="86" y="34" width="31" height="84" rx="15" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2.5"/>
            <text x="101" y="66" text-anchor="middle" font-size="14" font-weight="800" fill="#4f46e5">J</text>
            <rect x="94" y="72" width="14" height="3" rx="1.5" fill="#4f46e5"/>
            <text x="101" y="104" text-anchor="middle" font-size="9" font-weight="700" fill="#3730a3">Ind.</text>
          </g>
          <!-- Médio Direito (R3 - K) -->
          <g class="hand-finger" data-finger="r3" id="${idPrefix}-r3">
            <rect x="125" y="22" width="31" height="92" rx="15" fill="#ccfbf1" stroke="#0d9488" stroke-width="2.5"/>
            <text x="140" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#0d9488">K</text>
            <text x="140" y="100" text-anchor="middle" font-size="9" font-weight="700" fill="#115e59">Méd.</text>
          </g>
          <!-- Anelar Direito (R4 - L) -->
          <g class="hand-finger" data-finger="r4" id="${idPrefix}-r4">
            <rect x="164" y="30" width="30" height="86" rx="15" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.5"/>
            <text x="179" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="#7c3aed">L</text>
            <text x="179" y="102" text-anchor="middle" font-size="9" font-weight="700" fill="#5b21b6">Anel.</text>
          </g>
          <!-- Mindinho Direito (R5 - Ç) -->
          <g class="hand-finger" data-finger="r5" id="${idPrefix}-r5">
            <rect x="202" y="48" width="28" height="72" rx="14" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>
            <text x="216" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#db2777">Ç</text>
            <text x="216" y="106" text-anchor="middle" font-size="9" font-weight="700" fill="#9d174d">Mín.</text>
          </g>
        </g>
      </svg>

      <div class="finger-legend-strip">
        <span class="finger-tag"><i style="background:#e11d48"></i>A Mindinho E</span>
        <span class="finger-tag"><i style="background:#d97706"></i>S Anelar E</span>
        <span class="finger-tag"><i style="background:#059669"></i>D Médio E</span>
        <span class="finger-tag"><i style="background:#0284c7"></i>F Indicador E (relevo)</span>
        <span class="finger-tag"><i style="background:#4f46e5"></i>J Indicador D (relevo)</span>
        <span class="finger-tag"><i style="background:#0d9488"></i>K Médio D</span>
        <span class="finger-tag"><i style="background:#7c3aed"></i>L Anelar D</span>
        <span class="finger-tag"><i style="background:#db2777"></i>Ç Mindinho D</span>
      </div>
    </div>
  `;
}

/**
 * Atualiza destaques do teclado e das mãos para o próximo caractere alvo.
 */
export function highlightKeyboardAndHands(containerEl, char) {
  if (!containerEl) return;

  containerEl.querySelectorAll(".kb-key.target-key, .kb-key.target-shift").forEach((el) => {
    el.classList.remove("target-key", "target-shift");
  });
  containerEl.querySelectorAll(".hand-finger.active-finger").forEach((el) => {
    el.classList.remove("active-finger");
  });

  const guidance = getKeyGuidance(char);

  for (const keyId of guidance.keyIds) {
    const keyEl = containerEl.querySelector(`.kb-key[data-key="${CSS.escape(keyId)}"]`);
    if (keyEl) keyEl.classList.add("target-key");
  }

  if (guidance.shiftKey) {
    const shiftEl = containerEl.querySelector(`.kb-key[data-key="${CSS.escape(guidance.shiftKey)}"]`);
    if (shiftEl) shiftEl.classList.add("target-shift");
  }

  for (const finger of guidance.fingers) {
    containerEl.querySelectorAll(`.hand-finger[data-finger="${CSS.escape(finger)}"]`).forEach((el) => {
      el.classList.add("active-finger");
    });
  }

  return guidance;
}

/**
 * Feedback instantâneo de tecla pressionada (correto ou errado)
 */
export function flashKeyFeedback(containerEl, keyChar, isCorrect) {
  if (!containerEl || !keyChar) return;
  const normalized = keyChar.length === 1 ? keyChar.toLowerCase() : keyChar;
  const keyEl = containerEl.querySelector(`.kb-key[data-key="${CSS.escape(normalized)}"]`);
  if (!keyEl) return;
  const cls = isCorrect ? "pressed-ok" : "pressed-wrong";
  keyEl.classList.add(cls);
  window.setTimeout(() => keyEl.classList.remove(cls), 180);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", "&#39;");
}
