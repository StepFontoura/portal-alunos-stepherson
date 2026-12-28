/**
 * Camada de Dados e Autenticação — StepDigita (Firebase Modular Web SDK v11)
 * Compatível 100% com firestore.rules (30 lições, progressão monotônica).
 * Quando firebase-config.js ainda tem valores de exemplo, ativa o Modo Demonstração Local (localStorage).
 */

import { getActiveFirebaseConfig, isFirebaseConfigValid } from "./firebase-config.js";
import { getLevelFromLesson, TOTAL_LESSONS } from "./curriculum.js";
import {
  DEFAULT_EMAIL_CONFIG,
  dispatchEmailViaConfiguredProvider,
  PROFESSOR_EMAIL
} from "./email-service.js";

const FIREBASE_CDN = "https://www.gstatic.com/firebasejs/11.3.1";
const DEMO_USERS_KEY = "stepdigita_demo_users_v1";
const DEMO_SESSION_KEY = "stepdigita_demo_session_v1";
const DEMO_DATA_PREFIX = "stepdigita_demo_data_v1_";
const DEMO_MAIL_KEY = "stepdigita_demo_mail_v1";
const DEMO_EMAIL_CFG_KEY = "stepdigita_demo_email_cfg_v1";

class FirebaseService {
  constructor() {
    this.mode = "demo";
    this.app = null;
    this.auth = null;
    this.db = null;
    this.sdk = null;
    this.authListeners = new Set();
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return this.mode;
    const config = getActiveFirebaseConfig();

    if (isFirebaseConfigValid(config)) {
      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${FIREBASE_CDN}/firebase-app.js`),
          import(`${FIREBASE_CDN}/firebase-auth.js`),
          import(`${FIREBASE_CDN}/firebase-firestore.js`)
        ]);

        this.sdk = { appMod, authMod, fsMod };
        this.app = appMod.initializeApp(config);
        this.auth = authMod.getAuth(this.app);
        this.db = fsMod.getFirestore(this.app);
        this.mode = "firebase";

        // Inicializa Analytics opcionalmente sem bloquear o carregamento
        if (config.measurementId) {
          import(`${FIREBASE_CDN}/firebase-analytics.js`)
            .then(async (analyticsMod) => {
              if (await analyticsMod.isSupported()) {
                this.analytics = analyticsMod.getAnalytics(this.app);
              }
            })
            .catch(() => {});
        }

        authMod.onAuthStateChanged(this.auth, (user) => {
          this._notifyAuth(user ? { uid: user.uid, email: user.email, displayName: user.displayName } : null);
        });

        this.initialized = true;
        return this.mode;
      } catch (err) {
        console.error("Falha ao inicializar Firebase SDK; ativando modo demonstração local:", err);
      }
    }

    this.mode = "demo";
    this.initialized = true;
    window.setTimeout(() => {
      this._notifyAuth(this._getDemoSession());
    }, 0);
    return this.mode;
  }

  isFirebaseConnected() {
    return this.mode === "firebase";
  }

  onAuthChange(cb) {
    this.authListeners.add(cb);
    if (this.initialized) {
      if (this.mode === "demo") {
        cb(this._getDemoSession());
      } else if (this.auth?.currentUser) {
        const u = this.auth.currentUser;
        cb({ uid: u.uid, email: u.email, displayName: u.displayName });
      }
    }
    return () => this.authListeners.delete(cb);
  }

  _notifyAuth(user) {
    this.authListeners.forEach((cb) => cb(user));
  }

  async registerStudent({ name, email, password, school = "", goal = "iniciante" }) {
    const cleanName = String(name || "").trim().slice(0, 100);
    const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 150);
    const cleanSchool = String(school || "").trim().slice(0, 100);
    const validGoal = ["iniciante", "concurso", "profissional", "escola"].includes(goal) ? goal : "iniciante";

    if (cleanName.length < 2) throw new Error("Informe seu nome completo (mínimo 2 caracteres).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Informe um e-mail válido.");
    if (!password || password.length < 6) throw new Error("A senha deve ter no mínimo 6 caracteres.");

    if (this.mode === "firebase") {
      try {
        const { createUserWithEmailAndPassword, updateProfile } = this.sdk.authMod;
        const { doc, setDoc, serverTimestamp } = this.sdk.fsMod;

        const cred = await createUserWithEmailAndPassword(this.auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });

        const profilePayload = {
          uid: cred.user.uid,
          name: cleanName,
          email: cleanEmail,
          school: cleanSchool,
          goal: validGoal,
          unlockedLesson: 1,
          currentLevel: "Iniciante",
          stats: this._emptyStats(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };

        await setDoc(doc(this.db, "students", cred.user.uid), profilePayload);
        return { uid: cred.user.uid, email: cleanEmail, displayName: cleanName };
      } catch (err) {
        throw new Error(this._translateAuthError(err));
      }
    }

    const users = this._readDemoUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error("Este e-mail já está cadastrado. Faça login para continuar.");
    }

    const uid = "demo_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
    const nowIso = new Date().toISOString();

    users.push({ uid, email: cleanEmail, password, displayName: cleanName });
    this._writeDemoUsers(users);

    const profile = {
      uid,
      name: cleanName,
      email: cleanEmail,
      school: cleanSchool,
      goal: validGoal,
      unlockedLesson: 1,
      currentLevel: "Iniciante",
      stats: this._emptyStats(),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    this._writeDemoBundle(uid, { profile, lessonProgress: {}, testAttempts: [] });
    const sessionUser = { uid, email: cleanEmail, displayName: cleanName };
    this._setDemoSession(sessionUser);
    this._notifyAuth(sessionUser);
    return sessionUser;
  }

  async loginStudent({ email, password }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) throw new Error("Preencha e-mail e senha para entrar.");

    if (this.mode === "firebase") {
      try {
        const { signInWithEmailAndPassword } = this.sdk.authMod;
        const cred = await signInWithEmailAndPassword(this.auth, cleanEmail, password);
        return { uid: cred.user.uid, email: cred.user.email, displayName: cred.user.displayName };
      } catch (err) {
        throw new Error(this._translateAuthError(err));
      }
    }

    const users = this._readDemoUsers();
    const found = users.find((u) => u.email === cleanEmail && u.password === password);
    if (!found) {
      throw new Error("E-mail ou senha incorretos no modo local. Cadastre-se ou use o acesso demonstração.");
    }
    const sessionUser = { uid: found.uid, email: found.email, displayName: found.displayName };
    this._setDemoSession(sessionUser);
    this._notifyAuth(sessionUser);
    return sessionUser;
  }

  async loginWithGoogle() {
    if (this.mode !== "firebase") {
      return this.loginDemoQuick();
    }

    try {
      const { signInWithPopup, GoogleAuthProvider } = this.sdk.authMod;
      const { doc, getDoc, setDoc, serverTimestamp } = this.sdk.fsMod;

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(this.auth, provider);
      const user = result.user;

      const ref = doc(this.db, "students", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          uid: user.uid,
          name: (user.displayName || "Aluno StepDigita").slice(0, 100),
          email: (user.email || "aluno@stepdigita.com.br").slice(0, 150),
          school: "",
          goal: "iniciante",
          unlockedLesson: 1,
          currentLevel: "Iniciante",
          stats: this._emptyStats(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      return { uid: user.uid, email: user.email, displayName: user.displayName };
    } catch (err) {
      throw new Error(this._translateAuthError(err));
    }
  }

  async loginDemoQuick() {
    const demoEmail = "aluno.demo@stepdigita.com.br";
    const users = this._readDemoUsers();
    let user = users.find((u) => u.email === demoEmail);
    if (!user) {
      const created = await this.registerStudent({
        name: "Aluno Demonstração",
        email: demoEmail,
        password: "demo1234",
        school: "Turma SENAI • Portal dos Alunos",
        goal: "escola"
      });
      return created;
    }
    const sessionUser = { uid: user.uid, email: user.email, displayName: user.displayName };
    this._setDemoSession(sessionUser);
    this._notifyAuth(sessionUser);
    return sessionUser;
  }

  async logoutStudent() {
    if (this.mode === "firebase") {
      const { signOut } = this.sdk.authMod;
      await signOut(this.auth);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    this._notifyAuth(null);
  }

  async loadStudentBundle(uid) {
    if (this.mode === "firebase") {
      const { doc, getDoc, setDoc, collection, getDocs, query, orderBy, limit, serverTimestamp } = this.sdk.fsMod;
      const studentRef = doc(this.db, "students", uid);
      let studentSnap = await getDoc(studentRef);

      if (!studentSnap.exists()) {
        const currentUser = this.auth.currentUser;
        const fallbackProfile = {
          uid,
          name: (currentUser?.displayName || "Aluno").slice(0, 100),
          email: (currentUser?.email || "aluno@stepdigita.com.br").slice(0, 150),
          school: "",
          goal: "iniciante",
          unlockedLesson: 1,
          currentLevel: "Iniciante",
          stats: this._emptyStats(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        await setDoc(studentRef, fallbackProfile);
        studentSnap = await getDoc(studentRef);
      }

      const profile = this._normalizeProfile(studentSnap.data());

      const progressSnap = await getDocs(collection(this.db, "students", uid, "lessonProgress"));
      const lessonProgress = {};
      progressSnap.forEach((d) => {
        lessonProgress[d.id] = this._normalizeLessonProgress(d.data());
      });

      const attemptsQ = query(
        collection(this.db, "students", uid, "testAttempts"),
        orderBy("createdAt", "desc"),
        limit(60)
      );
      const attemptsSnap = await getDocs(attemptsQ);
      const testAttempts = [];
      attemptsSnap.forEach((d) => {
        testAttempts.push(this._normalizeAttempt(d.id, d.data()));
      });

      return { profile, lessonProgress, testAttempts };
    }

    const bundle = this._readDemoBundle(uid);
    if (!bundle) {
      const session = this._getDemoSession();
      const fresh = {
        profile: {
          uid,
          name: session?.displayName || "Aluno",
          email: session?.email || "aluno@stepdigita.com.br",
          school: "",
          goal: "iniciante",
          unlockedLesson: 1,
          currentLevel: "Iniciante",
          stats: this._emptyStats(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        lessonProgress: {},
        testAttempts: []
      };
      this._writeDemoBundle(uid, fresh);
      return fresh;
    }
    return bundle;
  }

  async recordAttempt(uid, currentBundle, attemptInput) {
    const type = ["exercise", "lesson_test", "level_test"].includes(attemptInput.type)
      ? attemptInput.type
      : "exercise";

    const lessonNumber = clampInt(attemptInput.lessonNumber ?? 0, 0, TOTAL_LESSONS);
    const exerciseIndex = clampInt(attemptInput.exerciseIndex ?? 0, 0, 20);
    const wpm = clampInt(attemptInput.wpm ?? 0, 0, 300);
    const cpm = clampInt(attemptInput.cpm ?? 0, 0, 1500);
    const accuracy = clampInt(attemptInput.accuracy ?? 0, 0, 100);
    const errors = clampInt(attemptInput.errors ?? 0, 0, 100000);
    const durationSeconds = clampInt(attemptInput.durationSeconds ?? 1, 1, 3600);
    const passed = Boolean(attemptInput.passed);
    const requiredWpm = clampInt(attemptInput.requiredWpm ?? 0, 0, 300);
    const requiredAccuracy = clampInt(attemptInput.requiredAccuracy ?? 0, 0, 100);
    const title = String(attemptInput.title || "Prática de Digitação").slice(0, 140);
    const level = String(attemptInput.level || currentBundle.profile.currentLevel || "Iniciante").slice(0, 40);
    const errorMap = attemptInput.errorMap || {};

    const prevProfile = currentBundle.profile;
    const prevStats = prevProfile.stats || this._emptyStats();
    const isTest = type === "lesson_test" || type === "level_test";

    const totalExercises = prevStats.totalExercises + (type === "exercise" ? 1 : 0);
    const totalTests = prevStats.totalTests + (isTest ? 1 : 0);
    const passedTests = prevStats.passedTests + (isTest && passed ? 1 : 0);
    const totalCompleted = totalExercises + totalTests;
    const prevCompleted = prevStats.totalExercises + prevStats.totalTests;

    const avgWpm = clampInt(
      Math.round(((prevStats.avgWpm * prevCompleted) + wpm) / Math.max(1, totalCompleted)),
      0,
      300
    );
    const avgAccuracy = clampInt(
      Math.round(((prevStats.avgAccuracy * prevCompleted) + accuracy) / Math.max(1, totalCompleted)),
      0,
      100
    );
    const bestWpm = clampInt(Math.max(prevStats.bestWpm || 0, wpm), 0, 300);
    const totalPracticeSeconds = Math.max(0, (prevStats.totalPracticeSeconds || 0) + durationSeconds);

    const mergedErrors = { ...(prevStats.keyErrors || {}) };
    for (const [k, count] of Object.entries(errorMap)) {
      const safeKey = String(k).slice(0, 16);
      mergedErrors[safeKey] = clampInt((mergedErrors[safeKey] || 0) + Number(count || 0), 0, 100000);
    }
    const trimmedErrors = Object.fromEntries(
      Object.entries(mergedErrors)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 90)
    );

    let nextUnlockedLesson = clampInt(prevProfile.unlockedLesson || 1, 1, TOTAL_LESSONS);
    let unlockedNewLesson = false;
    if (
      type === "lesson_test" &&
      passed &&
      lessonNumber === nextUnlockedLesson &&
      nextUnlockedLesson < TOTAL_LESSONS
    ) {
      nextUnlockedLesson = nextUnlockedLesson + 1;
      unlockedNewLesson = true;
    }

    const nextLevel = getLevelFromLesson(nextUnlockedLesson);
    const nextStats = {
      totalExercises,
      totalTests,
      passedTests,
      bestWpm,
      avgWpm,
      avgAccuracy,
      totalPracticeSeconds,
      keyErrors: trimmedErrors
    };

    let lessonId = null;
    let nextLessonProg = null;
    if (lessonNumber >= 1 && lessonNumber <= TOTAL_LESSONS) {
      lessonId = `lesson_${lessonNumber}`;
      const existing = currentBundle.lessonProgress[lessonId] || {
        lessonNumber,
        completedExercises: [],
        testPassed: false,
        bestWpm: 0,
        bestAccuracy: 0,
        attempts: 0,
        lastPracticedAt: null,
        passedAt: null
      };

      const completedSet = new Set(existing.completedExercises || []);
      if (type === "exercise" && exerciseIndex > 0) {
        if (exerciseIndex === 4) {
          // Prática Completa (15 Linhas) marca todos os blocos 1, 2 e 3 concluídos
          completedSet.add(1);
          completedSet.add(2);
          completedSet.add(3);
        } else {
          completedSet.add(exerciseIndex);
        }
      }

      const willBePassed = Boolean(existing.testPassed || (type === "lesson_test" && passed));
      nextLessonProg = {
        lessonNumber,
        completedExercises: Array.from(completedSet).slice(0, 20),
        testPassed: willBePassed,
        bestWpm: clampInt(Math.max(existing.bestWpm || 0, wpm), 0, 300),
        bestAccuracy: clampInt(Math.max(existing.bestAccuracy || 0, accuracy), 0, 100),
        attempts: clampInt((existing.attempts || 0) + 1, 0, 100000),
        existingPassedAt: existing.passedAt || null,
        justPassedNow: !existing.testPassed && willBePassed
      };
    }

    if (this.mode === "firebase") {
      const { doc, setDoc, updateDoc, collection, addDoc, serverTimestamp } = this.sdk.fsMod;

      const attemptPayload = {
        type,
        lessonNumber,
        exerciseIndex,
        title,
        level,
        wpm,
        cpm,
        accuracy,
        errors,
        durationSeconds,
        passed,
        requiredWpm,
        requiredAccuracy,
        createdAt: serverTimestamp()
      };
      await addDoc(collection(this.db, "students", uid, "testAttempts"), attemptPayload);

      if (lessonId && nextLessonProg) {
        const lpRef = doc(this.db, "students", uid, "lessonProgress", lessonId);
        const lpPayload = {
          lessonNumber: nextLessonProg.lessonNumber,
          completedExercises: nextLessonProg.completedExercises,
          testPassed: nextLessonProg.testPassed,
          bestWpm: nextLessonProg.bestWpm,
          bestAccuracy: nextLessonProg.bestAccuracy,
          attempts: nextLessonProg.attempts,
          lastPracticedAt: serverTimestamp(),
          passedAt: nextLessonProg.justPassedNow
            ? serverTimestamp()
            : nextLessonProg.existingPassedAt
        };
        await setDoc(lpRef, lpPayload);
      }

      const studentRef = doc(this.db, "students", uid);
      await updateDoc(studentRef, {
        unlockedLesson: nextUnlockedLesson,
        currentLevel: nextLevel,
        stats: nextStats,
        updatedAt: serverTimestamp()
      });

      const refreshed = await this.loadStudentBundle(uid);
      return { bundle: refreshed, unlockedNewLesson, nextUnlockedLesson };
    }

    const nowIso = new Date().toISOString();
    const updatedBundle = {
      profile: {
        ...prevProfile,
        unlockedLesson: nextUnlockedLesson,
        currentLevel: nextLevel,
        stats: nextStats,
        updatedAt: nowIso
      },
      lessonProgress: { ...currentBundle.lessonProgress },
      testAttempts: [
        {
          id: "att_" + Date.now().toString(36),
          type,
          lessonNumber,
          exerciseIndex,
          title,
          level,
          wpm,
          cpm,
          accuracy,
          errors,
          durationSeconds,
          passed,
          requiredWpm,
          requiredAccuracy,
          createdAt: nowIso
        },
        ...(currentBundle.testAttempts || [])
      ].slice(0, 80)
    };

    if (lessonId && nextLessonProg) {
      updatedBundle.lessonProgress[lessonId] = {
        lessonNumber: nextLessonProg.lessonNumber,
        completedExercises: nextLessonProg.completedExercises,
        testPassed: nextLessonProg.testPassed,
        bestWpm: nextLessonProg.bestWpm,
        bestAccuracy: nextLessonProg.bestAccuracy,
        attempts: nextLessonProg.attempts,
        lastPracticedAt: nowIso,
        passedAt: nextLessonProg.justPassedNow ? nowIso : nextLessonProg.existingPassedAt
      };
    }

    this._writeDemoBundle(uid, updatedBundle);
    return { bundle: updatedBundle, unlockedNewLesson, nextUnlockedLesson };
  }

  // =========================================================================
  // Área Exclusiva do Professor (Listagem de Alunos, Detalhes e E-mails)
  // =========================================================================

  async listAllStudentsForProfessor() {
    if (this.mode === "firebase") {
      const { collection, getDocs } = this.sdk.fsMod;
      const snap = await getDocs(collection(this.db, "students"));
      const list = [];
      snap.forEach((d) => list.push(this._normalizeProfile(d.data())));
      list.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
      return list;
    }

    const users = this._readDemoUsers();
    const list = [];
    for (const u of users) {
      const bundle = this._readDemoBundle(u.uid);
      if (bundle?.profile) list.push(bundle.profile);
    }
    list.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    return list;
  }

  async loadStudentDetailsForProfessor(studentUid) {
    if (this.mode === "firebase") {
      const { doc, getDoc, collection, getDocs, query, orderBy, limit } = this.sdk.fsMod;
      const studentSnap = await getDoc(doc(this.db, "students", studentUid));
      if (!studentSnap.exists()) throw new Error("Aluno não encontrado.");
      const profile = this._normalizeProfile(studentSnap.data());

      const progressSnap = await getDocs(collection(this.db, "students", studentUid, "lessonProgress"));
      const lessonProgress = {};
      progressSnap.forEach((d) => {
        lessonProgress[d.id] = this._normalizeLessonProgress(d.data());
      });

      const attemptsQ = query(
        collection(this.db, "students", studentUid, "testAttempts"),
        orderBy("createdAt", "desc"),
        limit(80)
      );
      const attemptsSnap = await getDocs(attemptsQ);
      const testAttempts = [];
      attemptsSnap.forEach((d) => testAttempts.push(this._normalizeAttempt(d.id, d.data())));

      return { profile, lessonProgress, testAttempts };
    }

    const bundle = this._readDemoBundle(studentUid);
    if (!bundle) throw new Error("Aluno não encontrado no modo local.");
    return bundle;
  }

  async loadEmailConfig() {
    if (this.mode === "firebase") {
      try {
        const { doc, getDoc } = this.sdk.fsMod;
        const snap = await getDoc(doc(this.db, "settings", "emailConfig"));
        if (snap.exists()) {
          return { ...DEFAULT_EMAIL_CONFIG, ...snap.data() };
        }
      } catch {
        // Se ainda não houver regras/doc criado, usa padrão silenciosamente
      }
      return { ...DEFAULT_EMAIL_CONFIG };
    }

    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_EMAIL_CFG_KEY) || "null");
      return { ...DEFAULT_EMAIL_CONFIG, ...(saved || {}) };
    } catch {
      return { ...DEFAULT_EMAIL_CONFIG };
    }
  }

  async saveEmailConfig(cfgInput) {
    const provider = ["none", "apps_script", "emailjs", "firebase_extension"].includes(cfgInput.provider)
      ? cfgInput.provider
      : "none";

    const clean = {
      provider,
      autoSendOnLessonPass: Boolean(cfgInput.autoSendOnLessonPass),
      appsScriptUrl: String(cfgInput.appsScriptUrl || "").trim().slice(0, 500),
      emailjsServiceId: String(cfgInput.emailjsServiceId || "").trim().slice(0, 100),
      emailjsTemplateId: String(cfgInput.emailjsTemplateId || "").trim().slice(0, 100),
      emailjsPublicKey: String(cfgInput.emailjsPublicKey || "").trim().slice(0, 120),
      senderName: String(cfgInput.senderName || DEFAULT_EMAIL_CONFIG.senderName).trim().slice(0, 100),
      replyTo: String(cfgInput.replyTo || PROFESSOR_EMAIL).trim().slice(0, 150)
    };

    if (this.mode === "firebase") {
      const { doc, setDoc, serverTimestamp } = this.sdk.fsMod;
      await setDoc(doc(this.db, "settings", "emailConfig"), {
        ...clean,
        updatedAt: serverTimestamp()
      });
      return clean;
    }

    localStorage.setItem(DEMO_EMAIL_CFG_KEY, JSON.stringify({ ...clean, updatedAt: new Date().toISOString() }));
    return clean;
  }

  async queueAndSendEmail({
    kind = "reminder",
    studentUid,
    studentName,
    studentEmail,
    lessonNumber = 0,
    subject,
    text,
    html,
    sentBy,
    emailConfig = null,
    forceManualChannel = false
  }) {
    const cfg = emailConfig || (await this.loadEmailConfig());
    const validKind = kind === "lesson_completed" ? "lesson_completed" : "reminder";

    const to = String(studentEmail || "").trim().toLowerCase().slice(0, 150);
    const cleanSubject = String(subject || "StepDigita — Aviso").trim().slice(0, 200);
    const cleanText = String(text || "").trim().slice(0, 6000);
    const cleanHtml = String(html || cleanText).trim().slice(0, 12000);
    const cleanStudentUid = String(studentUid || "unknown").slice(0, 128);
    const cleanStudentName = String(studentName || "Aluno").trim().slice(0, 100);
    const cleanSentBy = String(sentBy || PROFESSOR_EMAIL).trim().slice(0, 150);
    const cleanLessonNum = clampInt(lessonNumber, 0, TOTAL_LESSONS);

    let delivery = { deliveryChannel: "gmail_manual", deliveryStatus: "manual_opened" };
    if (!forceManualChannel) {
      delivery = await dispatchEmailViaConfiguredProvider(cfg, {
        to,
        subject: cleanSubject,
        text: cleanText,
        html: cleanHtml
      });
    }

    const record = {
      to,
      message: {
        subject: cleanSubject,
        text: cleanText,
        html: cleanHtml
      },
      kind: validKind,
      studentUid: cleanStudentUid,
      studentName: cleanStudentName,
      lessonNumber: cleanLessonNum,
      sentBy: cleanSentBy,
      deliveryChannel: delivery.deliveryChannel,
      deliveryStatus: delivery.deliveryStatus
    };

    if (this.mode === "firebase") {
      try {
        const { collection, addDoc, serverTimestamp } = this.sdk.fsMod;
        await addDoc(collection(this.db, "mail"), {
          ...record,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        // Não bloqueia a progressão do aluno caso as regras da coleção `mail` ainda não tenham sido publicadas
        console.warn("Não foi possível registrar e-mail na coleção mail do Firestore:", err);
      }
      return delivery;
    }

    const logs = this._readDemoMail();
    logs.unshift({ id: "mail_" + Date.now().toString(36), ...record, createdAt: new Date().toISOString() });
    localStorage.setItem(DEMO_MAIL_KEY, JSON.stringify(logs.slice(0, 80)));
    return delivery;
  }

  async listMailLogsForProfessor() {
    if (this.mode === "firebase") {
      const { collection, getDocs, query, orderBy, limit } = this.sdk.fsMod;
      const q = query(collection(this.db, "mail"), orderBy("createdAt", "desc"), limit(60));
      const snap = await getDocs(q);
      const logs = [];
      snap.forEach((d) => {
        const data = d.data();
        logs.push({
          id: d.id,
          ...data,
          createdAt: data?.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data?.createdAt || new Date().toISOString()
        });
      });
      return logs;
    }

    return this._readDemoMail();
  }

  _readDemoMail() {
    try {
      return JSON.parse(localStorage.getItem(DEMO_MAIL_KEY) || "[]");
    } catch {
      return [];
    }
  }

  _emptyStats() {
    return {
      totalExercises: 0,
      totalTests: 0,
      passedTests: 0,
      bestWpm: 0,
      avgWpm: 0,
      avgAccuracy: 0,
      totalPracticeSeconds: 0,
      keyErrors: {}
    };
  }

  _normalizeProfile(data) {
    return {
      ...data,
      stats: { ...this._emptyStats(), ...(data?.stats || {}) },
      createdAt: data?.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data?.createdAt || new Date().toISOString(),
      updatedAt: data?.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data?.updatedAt || new Date().toISOString()
    };
  }

  _normalizeLessonProgress(data) {
    return {
      ...data,
      lastPracticedAt: data?.lastPracticedAt?.toDate ? data.lastPracticedAt.toDate().toISOString() : data?.lastPracticedAt || null,
      passedAt: data?.passedAt?.toDate ? data.passedAt.toDate().toISOString() : data?.passedAt || null
    };
  }

  _normalizeAttempt(id, data) {
    return {
      id,
      ...data,
      createdAt: data?.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data?.createdAt || new Date().toISOString()
    };
  }

  _translateAuthError(err) {
    const code = err?.code || "";
    const map = {
      "auth/email-already-in-use": "Este e-mail já está cadastrado. Tente entrar na sua conta.",
      "auth/invalid-email": "O formato do e-mail informado é inválido.",
      "auth/weak-password": "Senha muito fraca. Utilize pelo menos 6 caracteres.",
      "auth/user-not-found": "Nenhuma conta encontrada com este e-mail.",
      "auth/wrong-password": "Senha incorreta. Tente novamente.",
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/too-many-requests": "Muitas tentativas em sequência. Aguarde alguns instantes.",
      "auth/popup-closed-by-user": "O login com Google foi cancelado antes de concluir.",
      "auth/unauthorized-domain": "Domínio não autorizado no Firebase Auth. Adicione 127.0.0.1 e localhost em Authentication > Settings > Authorized domains.",
      "auth/operation-not-allowed": "O provedor E-mail/Senha ainda não foi ativado no Firebase Console (Authentication > Sign-in method).",
      "permission-denied": "Permissão negada no Cloud Firestore. Publique o arquivo firestore.rules em Firestore Database > Regras no Firebase Console."
    };
    return map[code] || err?.message || "Não foi possível concluir a autenticação. Tente novamente.";
  }

  _readDemoUsers() {
    try {
      return JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  _writeDemoUsers(users) {
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
  }

  _getDemoSession() {
    try {
      return JSON.parse(localStorage.getItem(DEMO_SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  _setDemoSession(session) {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  }

  _readDemoBundle(uid) {
    try {
      return JSON.parse(localStorage.getItem(DEMO_DATA_PREFIX + uid) || "null");
    } catch {
      return null;
    }
  }

  _writeDemoBundle(uid, bundle) {
    localStorage.setItem(DEMO_DATA_PREFIX + uid, JSON.stringify(bundle));
  }
}

function clampInt(val, min, max) {
  const n = Math.round(Number(val) || 0);
  return Math.max(min, Math.min(max, n));
}

export const firebaseService = new FirebaseService();
