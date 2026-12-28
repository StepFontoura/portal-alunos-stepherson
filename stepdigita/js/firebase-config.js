/**
 * Configuração do Firebase — StepDigita (Projeto: stepdigita)
 * Portal dos Alunos · Prof. Stepherson Fontoura
 */

export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyC-cn_zw9pGAqL2ZdCrl-LEQ3wd5P3Ov_E",
  authDomain: "stepdigita.firebaseapp.com",
  projectId: "stepdigita",
  storageBucket: "stepdigita.firebasestorage.app",
  messagingSenderId: "893953327353",
  appId: "1:893953327353:web:d0bb2e781def9297cfa228",
  measurementId: "G-Z1QXD9P67F"
};

const CUSTOM_CONFIG_KEY = "stepdigita_custom_firebase_config_v1";

export function getActiveFirebaseConfig() {
  try {
    const saved = localStorage.getItem(CUSTOM_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isFirebaseConfigValid(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignora erro de parse no localStorage
  }
  return DEFAULT_FIREBASE_CONFIG;
}

export function saveCustomFirebaseConfig(config) {
  if (!isFirebaseConfigValid(config)) {
    throw new Error("Configuração do Firebase inválida. Verifique apiKey, authDomain e projectId.");
  }
  localStorage.setItem(CUSTOM_CONFIG_KEY, JSON.stringify(config));
}

export function clearCustomFirebaseConfig() {
  localStorage.removeItem(CUSTOM_CONFIG_KEY);
}

export function isFirebaseConfigValid(config) {
  if (!config || typeof config !== "object") return false;
  const { apiKey, authDomain, projectId } = config;
  if (!apiKey || !authDomain || !projectId) return false;
  if (
    String(apiKey).includes("SUA_API_KEY") ||
    String(projectId).includes("SEU_PROJETO") ||
    String(authDomain).includes("SEU_PROJETO")
  ) {
    return false;
  }
  return true;
}
