/**
 * Serviço de E-mails do StepDigita — Prof. Stepherson Fontoura
 *
 * Suporta:
 * 1. E-mail automático a cada lição superada (resumo do que foi estudado + orientação da próxima lição)
 * 2. E-mail de lembrete de estudos enviado pelo Professor (individual ou em lote)
 * 3. Canais de entrega:
 *    - Google Apps Script (gratuito usando o Gmail do próprio professor)
 *    - EmailJS (plano gratuito direto do navegador)
 *    - Extensão Firebase "Trigger Email from Firestore" (fila nativa na coleção `mail`)
 *    - Abertura rápida no Gmail Web (fallback manual de 1 clique)
 */

import { TOTAL_LESSONS, getLessonByNumber } from "./curriculum.js";

export const PROFESSOR_EMAIL = "stepherson.licetti@gmail.com";

export function isProfessorUser(user) {
  return Boolean(user?.email && String(user.email).trim().toLowerCase() === PROFESSOR_EMAIL);
}

export const DEFAULT_EMAIL_CONFIG = {
  provider: "none", // 'none' | 'apps_script' | 'emailjs' | 'firebase_extension'
  autoSendOnLessonPass: true,
  appsScriptUrl: "",
  emailjsServiceId: "",
  emailjsTemplateId: "",
  emailjsPublicKey: "",
  senderName: "Prof. Stepherson Fontoura — StepDigita",
  replyTo: PROFESSOR_EMAIL
};

/**
 * Código pronto do Google Apps Script (100% gratuito com Gmail) para o professor publicar em 2 minutos
 */
export const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    GmailApp.sendEmail(data.to, data.subject, data.text, {
      htmlBody: data.html,
      name: data.senderName || "Prof. Stepherson Fontoura — StepDigita",
      replyTo: data.replyTo || "${PROFESSOR_EMAIL}"
    });
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

/**
 * Monta o e-mail automático de resumo de lição superada + orientação da próxima lição
 */
export function buildLessonCompletedEmail({ studentName, studentEmail, lessonNumber, metrics }) {
  const passedLesson = getLessonByNumber(lessonNumber);
  const hasNext = lessonNumber < TOTAL_LESSONS;
  const nextLesson = hasNext ? getLessonByNumber(lessonNumber + 1) : null;
  const firstName = String(studentName || "Aluno").trim().split(/\s+/)[0];

  const subject = hasNext
    ? `StepDigita: Parabéns pela Lição ${lessonNumber}! Veja o resumo e a Lição ${lessonNumber + 1}`
    : `StepDigita: Parabéns! Você concluiu todas as ${TOTAL_LESSONS} lições e liberou seu Certificado!`;

  const keysStudied = passedLesson.keys.map((k) => k.toUpperCase()).join(", ");
  const nextSectionText = hasNext
    ? [
        `PRÓXIMA ETAPA LIBERADA — LIÇÃO ${nextLesson.number} (${nextLesson.level}):`,
        `• Tema: ${nextLesson.title}`,
        `• Foco: ${nextLesson.subtitle}`,
        `• Teclas / Recursos: ${nextLesson.keys.map((k) => k.toUpperCase()).join(", ")}`,
        `• Dica do Professor: ${nextLesson.techniqueTip}`,
        `• Meta do Teste: mínimo de ${nextLesson.targetWpm} PPM e ${nextLesson.targetAccuracy}% de precisão (15 linhas práticas + teste).`
      ].join("\n")
    : [
        `CERTIFICADO DIGITAL LIBERADO!`,
        `Você completou todas as ${TOTAL_LESSONS} lições (450 linhas práticas) do método brasileiro ABNT2.`,
        `Acesse a aba "Certificado" no StepDigita para imprimir ou salvar seu Certificado Oficial em PDF.`
      ].join("\n");

  const text = [
    `Olá, ${firstName}!`,
    ``,
    `Parabéns pela aprovação na Lição ${passedLesson.number} do curso StepDigita!`,
    ``,
    `SEU DESEMPENHO NO TESTE:`,
    `• Velocidade: ${metrics.wpm} PPM (meta: ≥ ${passedLesson.targetWpm} PPM)`,
    `• Precisão: ${metrics.accuracy}% (meta: ≥ ${passedLesson.targetAccuracy}%)`,
    `• Erros: ${metrics.errors}`,
    ``,
    `RESUMO DO QUE VOCÊ ESTUDOU NA LIÇÃO ${passedLesson.number}:`,
    `• Título: ${passedLesson.title}`,
    `• Conteúdo: ${passedLesson.subtitle}`,
    `• Teclas trabalhadas: ${keysStudied}`,
    `• Técnica consolidada: ${passedLesson.techniqueTip}`,
    ``,
    nextSectionText,
    ``,
    `Continue praticando 15 minutos por dia sem olhar para o teclado!`,
    `Um abraço,`,
    `Prof. Stepherson Fontoura — StepDigita (Portal dos Alunos)`
  ].join("\n");

  const nextSectionHtml = hasNext
    ? `
      <div style="background:#ebf3fc;border-left:4px solid #004489;padding:16px 18px;border-radius:8px;margin:18px 0;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:800;color:#004489;text-transform:uppercase;letter-spacing:0.06em;">
          Próxima Lição Desbloqueada · Lição ${nextLesson.number} (${escapeHtml(nextLesson.level)})
        </p>
        <h3 style="margin:0 0 6px;color:#0f253e;font-size:17px;">${escapeHtml(nextLesson.title)}</h3>
        <p style="margin:0 0 8px;color:#3b4f68;font-size:14px;">${escapeHtml(nextLesson.subtitle)}</p>
        <p style="margin:0 0 6px;color:#3b4f68;font-size:13px;"><strong>Teclas:</strong> ${escapeHtml(nextLesson.keys.map((k) => k.toUpperCase()).join(", "))}</p>
        <p style="margin:0 0 6px;color:#3b4f68;font-size:13px;"><strong>Orientação técnica:</strong> ${escapeHtml(nextLesson.techniqueTip)}</p>
        <p style="margin:0;color:#004489;font-size:13px;font-weight:700;">Meta de aprovação: ≥ ${nextLesson.targetWpm} PPM e ≥ ${nextLesson.targetAccuracy}% de precisão</p>
      </div>
    `
    : `
      <div style="background:#ecfdf5;border-left:4px solid #059669;padding:16px 18px;border-radius:8px;margin:18px 0;">
        <h3 style="margin:0 0 6px;color:#047857;font-size:17px;">🏆 Certificado Digital Oficial Liberado!</h3>
        <p style="margin:0;color:#065f46;font-size:14px;">
          Você concluiu todas as <strong>${TOTAL_LESSONS} lições (450 linhas práticas)</strong> do curso StepDigita.
          Acesse a aba <strong>Certificado</strong> no sistema para imprimir ou salvar seu certificado em PDF!
        </p>
      </div>
    `;

  const html = wrapEmailHtml({
    badge: `LIÇÃO ${passedLesson.number} SUPERADA`,
    heading: `Parabéns, ${firstName}!`,
    bodyHtml: `
      <p style="margin:0 0 14px;color:#3b4f68;font-size:15px;">
        Você conquistou aprovação no Teste da <strong>Lição ${passedLesson.number} — ${escapeHtml(passedLesson.title)}</strong> no curso <strong>StepDigita</strong>.
      </p>
      <table role="presentation" style="width:100%;border-collapse:collapse;margin:14px 0 18px;">
        <tr>
          <td style="background:#f3f6fa;padding:12px;border-radius:8px;text-align:center;width:33%;">
            <div style="font-size:11px;font-weight:700;color:#60748c;text-transform:uppercase;">Velocidade</div>
            <div style="font-size:20px;font-weight:800;color:#004489;">${metrics.wpm} PPM</div>
          </td>
          <td style="width:10px;"></td>
          <td style="background:#f3f6fa;padding:12px;border-radius:8px;text-align:center;width:33%;">
            <div style="font-size:11px;font-weight:700;color:#60748c;text-transform:uppercase;">Precisão</div>
            <div style="font-size:20px;font-weight:800;color:#059669;">${metrics.accuracy}%</div>
          </td>
          <td style="width:10px;"></td>
          <td style="background:#f3f6fa;padding:12px;border-radius:8px;text-align:center;width:33%;">
            <div style="font-size:11px;font-weight:700;color:#60748c;text-transform:uppercase;">Erros</div>
            <div style="font-size:20px;font-weight:800;color:#0f253e;">${metrics.errors}</div>
          </td>
        </tr>
      </table>
      <div style="background:#ffffff;border:1px solid #dce5f0;padding:14px 16px;border-radius:8px;margin-bottom:14px;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:800;color:#60748c;text-transform:uppercase;">Resumo do que foi estudado</p>
        <p style="margin:0 0 6px;font-size:14px;color:#0f253e;"><strong>${escapeHtml(passedLesson.title)}</strong> — ${escapeHtml(passedLesson.subtitle)}</p>
        <p style="margin:0 0 6px;font-size:13px;color:#3b4f68;"><strong>Teclas trabalhadas:</strong> ${escapeHtml(keysStudied)}</p>
        <p style="margin:0;font-size:13px;color:#3b4f68;"><strong>Técnica aplicada:</strong> ${escapeHtml(passedLesson.techniqueTip)}</p>
      </div>
      ${nextSectionHtml}
    `
  });

  return { to: studentEmail, subject, text, html };
}

/**
 * Monta o e-mail de lembrete de estudo enviado pelo Professor
 */
export function buildStudyReminderEmail({ student, customSubject, customBody }) {
  const firstName = String(student.name || "Aluno").trim().split(/\s+/)[0];
  const lesson = getLessonByNumber(student.unlockedLesson || 1);

  const subject =
    customSubject?.trim() ||
    `StepDigita: Lembrete de estudo — Lição ${lesson.number} esperando por você!`;

  const defaultBody = [
    `Olá, ${firstName}!`,
    ``,
    `Passando para lembrar da sua prática de digitação no StepDigita (Portal dos Alunos).`,
    `Atualmente você está na Lição ${lesson.number} de ${TOTAL_LESSONS}: "${lesson.title}" (Nível ${student.currentLevel || lesson.level}).`,
    ``,
    `Dica para o treino de hoje:`,
    `${lesson.techniqueTip}`,
    ``,
    `Apenas 15 minutos por dia fazendo as 15 linhas de exercício já garantem grande evolução na sua velocidade (PPM) e precisão no padrão ABNT2!`,
    ``,
    `Bons estudos!`,
    `Prof. Stepherson Fontoura — StepDigita`
  ].join("\n");

  const text = customBody?.trim() || defaultBody;
  const paragraphsHtml = text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 12px;color:#3b4f68;font-size:14.5px;line-height:1.6;">${escapeHtml(p).replaceAll("\n", "<br>")}</p>`)
    .join("");

  const html = wrapEmailHtml({
    badge: "LEMBRETE DE ESTUDO · STEPDIGITA",
    heading: `Vamos praticar hoje, ${firstName}?`,
    bodyHtml: `
      ${paragraphsHtml}
      <div style="background:#fffbeb;border-left:4px solid #f5a623;padding:12px 16px;border-radius:8px;margin-top:16px;">
        <strong style="color:#0f253e;font-size:13px;">Sua meta atual — Lição ${lesson.number}:</strong>
        <span style="color:#3b4f68;font-size:13px;"> ≥ ${lesson.targetWpm} PPM e ≥ ${lesson.targetAccuracy}% de precisão.</span>
      </div>
    `
  });

  return { to: student.email, subject, text, html };
}

/**
 * Executa o envio real pelo canal configurado (Apps Script ou EmailJS),
 * retornando { deliveryChannel, deliveryStatus, errorMessage }.
 */
export async function dispatchEmailViaConfiguredProvider(emailConfig, { to, subject, text, html }) {
  const cfg = { ...DEFAULT_EMAIL_CONFIG, ...(emailConfig || {}) };

  if (cfg.provider === "apps_script" && cfg.appsScriptUrl) {
    try {
      // Apps Script Web Apps aceitam POST com text/plain para evitar bloqueio CORS preflight
      await fetch(cfg.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          to,
          subject,
          text,
          html,
          senderName: cfg.senderName,
          replyTo: cfg.replyTo || PROFESSOR_EMAIL
        })
      });
      return { deliveryChannel: "apps_script", deliveryStatus: "sent" };
    } catch (err) {
      return { deliveryChannel: "apps_script", deliveryStatus: "failed", errorMessage: err.message };
    }
  }

  if (cfg.provider === "emailjs" && cfg.emailjsServiceId && cfg.emailjsTemplateId && cfg.emailjsPublicKey) {
    try {
      const resp = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: cfg.emailjsServiceId,
          template_id: cfg.emailjsTemplateId,
          user_id: cfg.emailjsPublicKey,
          template_params: {
            to_email: to,
            subject,
            message_text: text,
            message_html: html,
            reply_to: cfg.replyTo || PROFESSOR_EMAIL,
            from_name: cfg.senderName
          }
        })
      });
      if (!resp.ok) {
        const body = await resp.text();
        return { deliveryChannel: "emailjs", deliveryStatus: "failed", errorMessage: body || `HTTP ${resp.status}` };
      }
      return { deliveryChannel: "emailjs", deliveryStatus: "sent" };
    } catch (err) {
      return { deliveryChannel: "emailjs", deliveryStatus: "failed", errorMessage: err.message };
    }
  }

  // Fallback padrão: fica registrado na coleção `mail` do Firestore
  // (enviado automaticamente caso a extensão Firebase "Trigger Email" esteja ativa)
  return { deliveryChannel: "firestore_queue", deliveryStatus: "queued" };
}

/**
 * Abre janela de rascunho pronta no Gmail Web para envio manual de 1 clique
 */
export function buildGmailComposeUrl({ to, subject, text }) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: to || "",
    su: subject || "",
    body: text || ""
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

function wrapEmailHtml({ badge, heading, bodyHtml }) {
  return `
    <div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;background:#f3f6fa;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dce5f0;">
        <div style="background:#004489;border-bottom:4px solid #c8102e;padding:20px 26px;color:#ffffff;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#fbbf24;text-transform:uppercase;">${escapeHtml(badge)}</div>
          <h2 style="margin:6px 0 0;font-size:22px;color:#ffffff;">${escapeHtml(heading)}</h2>
        </div>
        <div style="padding:24px 26px;">
          ${bodyHtml}
        </div>
        <div style="background:#edf2f8;padding:14px 26px;font-size:12px;color:#60748c;text-align:center;">
          StepDigita · Portal dos Alunos · Prof. Stepherson Fontoura (Padrão Brasileiro ABNT2)
        </div>
      </div>
    </div>
  `.trim();
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
