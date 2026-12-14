/**
 * Naučné moduly 1.20.0 — seznam modulů, výklad, aktivity
 * (max. 3 odpovědi + „Nevím"), portfolio dovedností a klidné
 * doporučení další aktivity. Integrace do App/HomeScreen dělá
 * koordinátor; komponenta je samostatná a ukládá pokrok jen
 * lokálně per profil (lib/learning).
 *
 * Přístupnost: velké cíle (třída .btn má min. 56 px), viditelné
 * „✕ Ukončit" na každé obrazovce, zpětná vazba v aria-live,
 * předčítání přes existující speakSystem (lib/tts) v jazyce
 * aplikace. Předškolní režim: s dospělým, bez AI a bez
 * skutečného volání — v modulu žádný odkaz na volání není,
 * Linka bezpečí 116 111 je jen informace v textu.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { AppLanguage } from "../types";
import { LEARNING_MODULES } from "../data/learningModules";
import { ModuleIcon } from "./TopicIcons";
import {
  LEARNING_MODE_CONFIGS,
  SKILL_LEVEL_LABELS,
  clearLearningResume,
  loadLearningProgress,
  loadLearningResume,
  localized,
  portfolioSummary,
  recommendNextActivity,
  recordActivityResult,
  saveLearningProgress,
  saveLearningResume,
  skillRecord,
  type LearningMode,
  type LearningModule,
  type LearningOutcome,
  type LearningProfileProgress,
} from "../lib/learning";
import { speechLang } from "../lib/i18n";
import ActivityImage from "./learning/ActivityImage";
import type { ActivityImageSource } from "../lib/activityImages";
import { speakSystem } from "../lib/tts";

export interface LearningModulesProps {
  /** Id profilu, ke kterému se ukládá pokrok (per profil). */
  profileId: string;
  /** Režim podle potřeb; žádná horní věková hranice. */
  mode: LearningMode;
  language: AppLanguage;
  /** Viditelné ukončení ze seznamu modulů. */
  onBack: () => void;
  /** Volitelné oznámení změny pokroku (např. pro sync integraci). */
  onProgress?: (progress: LearningProfileProgress) => void;
  /** Přímé otevření modulu z Domova (pokračování učení). */
  initialModuleId?: string;
  /** Aktivní modul pro tematický vzhled podle světa. */
  onModuleChange?: (moduleId: string | null) => void;
  /** Zdroj obrázků otázek z nastavení; výchozí vlastní offline. */
  imageSource?: ActivityImageSource;
}

/** Karta modulu pro domovskou obrazovku. */
export interface LearningModuleCard {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  ageHint: string;
  /** Obsah čeká na odbornou revizi. */
  reviewPending: true;
}

/** Seznam modulů pro domovskou obrazovku (volitelně dle režimu). */
export function learningModuleCards(
  language: AppLanguage,
  mode?: LearningMode,
): LearningModuleCard[] {
  return LEARNING_MODULES.filter(
    (module) => !mode || module.modes.includes(mode),
  ).map((module) => ({
    id: module.id,
    icon: module.icon,
    title: localized(module.title, language),
    subtitle: localized(module.subtitle, language),
    ageHint: localized(module.ageHint, language),
    reviewPending: true as const,
  }));
}

export { LEARNING_MODULES };

const UI = {
  cs: {
    title: "Naučné moduly",
    subtitle: "Klidné učení bez spěchu. Bez horní věkové hranice.",
    back: "Zpět",
    quit: "✕ Ukončit",
    quitModule: "✕ Ukončit modul",
    readAloud: "Přečíst nahlas",
    start: "Začít modul",
    next: "Další",
    finish: "Dokončit",
    hint: "Nápověda",
    unknown: "Nevím",
    recommended: "Doporučená další aktivita",
    openRecommended: "Otevřít doporučenou aktivitu",
    portfolio: "Přehled dovedností",
    skillsIndependent: "dovedností samostatně nebo jistě",
    withAdult:
      "Předškolní režim: používat společně s dospělým. Bez AI a bez skutečného volání.",
    lesson: "Výklad",
    activity: "Aktivita",
    doneTitle: "Modul je projitý",
    doneText:
      "Dovednosti lze kdykoli klidně zopakovat. Opakování je nabídka, ne povinnost.",
    backToModules: "Zpět na moduly",
    reviewPending: "Čeká na odbornou revizi",
  },
  sk: {
    title: "Náučné moduly",
    subtitle: "Pokojné učenie bez náhlenia. Bez hornej vekovej hranice.",
    back: "Späť",
    quit: "✕ Ukončiť",
    quitModule: "✕ Ukončiť modul",
    readAloud: "Prečítať nahlas",
    start: "Začať modul",
    next: "Ďalej",
    finish: "Dokončiť",
    hint: "Nápoveda",
    unknown: "Neviem",
    recommended: "Odporúčaná ďalšia aktivita",
    openRecommended: "Otvoriť odporúčanú aktivitu",
    portfolio: "Prehľad zručností",
    skillsIndependent: "zručností samostatne alebo isto",
    withAdult:
      "Predškolský režim: používať spoločne s dospelým. Bez AI a bez skutočného volania.",
    lesson: "Výklad",
    activity: "Aktivita",
    doneTitle: "Modul je prejdený",
    doneText:
      "Zručnosti možno kedykoľvek pokojne zopakovať. Opakovanie je ponuka, nie povinnosť.",
    backToModules: "Späť na moduly",
    reviewPending: "Čaká na odbornú revíziu",
  },
} as const;

type View =
  | { kind: "list" }
  | { kind: "module"; moduleId: string; step: number };

export default function LearningModules({
  profileId,
  mode,
  language,
  onBack,
  onProgress,
  initialModuleId,
  onModuleChange,
  imageSource = "generated",
}: LearningModulesProps) {
  const t = UI[language];
  const modeConfig = LEARNING_MODE_CONFIGS[mode];
  const [progress, setProgress] = useState<LearningProfileProgress>(() =>
    loadLearningProgress(profileId),
  );
  const [view, setView] = useState<View>(() => {
    const initial =
      initialModuleId &&
      LEARNING_MODULES.find(
        (m) => m.id === initialModuleId && m.modes.includes(mode),
      );
    if (!initial) return { kind: "list" };
    // Rozpracovaný krok se obnoví i po opuštění modulu
    // (QA C-20261214-03, FAIL-2); závěr se neobnovuje.
    const resume = loadLearningResume(profileId, initial.id);
    const total = 1 + initial.lessons.length + initial.activities.length + 1;
    const step =
      resume && resume.step < total - 1 ? resume.step : 0;
    return { kind: "module", moduleId: initial.id, step };
  });
  const [selected, setSelected] = useState<string | null>(() => {
    if (!initialModuleId) return null;
    return loadLearningResume(profileId, initialModuleId)?.selected ?? null;
  });
  const [hintShown, setHintShown] = useState<boolean>(() => {
    if (!initialModuleId) return false;
    return loadLearningResume(profileId, initialModuleId)?.hintShown ?? false;
  });
  const nextActionRef = useRef<HTMLDivElement>(null);

  /* Po odpovědi musí být Další/Dokončit vidět nad spodní
     navigací i na šířku, kde je karta vyšší než obrazovka
     (QA C-20261214-03, FAIL-2): sticky lišta (.module-actions)
     ji drží nad navigací a doscrollování ji ukáže celou. */
  useEffect(() => {
    if (!selected) return;
    nextActionRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  useEffect(() => {
    onModuleChange?.(view.kind === "module" ? view.moduleId : null);
  }, [view, onModuleChange]);

  const modules = useMemo(
    () => LEARNING_MODULES.filter((module) => module.modes.includes(mode)),
    [mode],
  );
  const portfolio = useMemo(
    () => portfolioSummary(modules, progress),
    [modules, progress],
  );
  const recommendation = useMemo(
    () => recommendNextActivity(modules, progress),
    [modules, progress],
  );

  const readAloud = (text: string) =>
    speakSystem(text, {
      lang: speechLang(language),
      rate: modeConfig.pictureFirst ? 0.85 : 0.9,
    });

  const openModule = (moduleId: string, activityId?: string) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    if (activityId) {
      // Doporučená aktivita se otevírá přímo, rozpracovaný
      // krok jiného průchodu se tím nemaže.
      const index = module.activities.findIndex((a) => a.id === activityId);
      const step = index >= 0 ? 1 + module.lessons.length + index : 0;
      setSelected(null);
      setHintShown(false);
      setView({ kind: "module", moduleId, step });
      return;
    }
    // Bez cíle se obnoví rozpracovaný krok vč. zvolené odpovědi,
    // aby se aktivita po návratu nepočítala podruhé.
    const resume = loadLearningResume(profileId, moduleId);
    const total = 1 + module.lessons.length + module.activities.length + 1;
    if (resume && resume.step > 0 && resume.step < total - 1) {
      setSelected(resume.selected);
      setHintShown(resume.hintShown);
      setView({ kind: "module", moduleId, step: resume.step });
      return;
    }
    setSelected(null);
    setHintShown(false);
    setView({ kind: "module", moduleId, step: 0 });
  };

  /** Uloží rozpracovaný krok; závěr modulu resume maže. */
  const persistResume = (
    module: LearningModule,
    step: number,
    nextSelected: string | null,
    nextHintShown: boolean,
  ) => {
    const total = 1 + module.lessons.length + module.activities.length + 1;
    if (step >= total - 1) {
      clearLearningResume(profileId, module.id);
    } else if (step > 0) {
      saveLearningResume(profileId, module.id, {
        step,
        selected: nextSelected,
        hintShown: nextHintShown,
      });
    }
  };

  const answer = (
    module: LearningModule,
    skillId: string,
    outcome: LearningOutcome,
    optionId: string,
  ) => {
    if (selected) return;
    setSelected(optionId);
    if (view.kind === "module") {
      persistResume(module, view.step, optionId, hintShown);
    }
    const next = recordActivityResult(progress, module.id, skillId, outcome);
    setProgress(next);
    saveLearningProgress(profileId, next);
    onProgress?.(next);
  };

  const fontSize = modeConfig.largeTargets ? 19 : 17;

  if (view.kind === "list") {
    return (
      <section aria-label={t.title} style={{ fontSize }}>
        <div className="quit-row">
          <button type="button" className="btn ghost small" onClick={onBack}>
            {t.quit}
          </button>
        </div>
        <h1>{t.title}</h1>
        <p className="sub">{t.subtitle}</p>
        <p className="sub">
          {localized(modeConfig.label, language)} —{" "}
          {localized(modeConfig.ageHint, language)}
        </p>
        {modeConfig.withAdult && (
          <p className="notice" role="note">
            {t.withAdult}
          </p>
        )}
        {recommendation && (
          <div className="card">
            <h2>{t.recommended}</h2>
            <p>{localized(recommendation.reason, language)}</p>
            <button
              type="button"
              className="btn"
              onClick={() =>
                openModule(recommendation.moduleId, recommendation.activityId)
              }
            >
              {t.openRecommended}
            </button>
          </div>
        )}
        {modules.map((module) => {
          const summary = portfolio.modules.find(
            (m) => m.moduleId === module.id,
          );
          const independent =
            (summary?.byLevel[2] ?? 0) + (summary?.byLevel[3] ?? 0);
          return (
            <button
              key={module.id}
              type="button"
              className="scen"
              onClick={() => openModule(module.id)}
              aria-label={`${localized(module.title, language)}. ${localized(module.subtitle, language)}`}
            >
              <span aria-hidden="true">
                <ModuleIcon id={module.id} size={34} />
              </span>
              <span className="scen-text">
                <span className="scen-title">
                  {localized(module.title, language)}
                </span>
                <small>{localized(module.subtitle, language)}</small>
                {(() => {
                  const resume = loadLearningResume(profileId, module.id);
                  const total =
                    1 + module.lessons.length + module.activities.length + 1;
                  return resume && resume.step > 0 && resume.step < total - 1 ? (
                    <small>
                      {language === "sk"
                        ? `Rozpracované — pokračovať krokom ${resume.step + 1} / ${total}`
                        : `Rozpracováno — pokračovat krokem ${resume.step + 1} / ${total}`}
                    </small>
                  ) : null;
                })()}
                <small>
                  {independent}/{module.skills.length} {t.skillsIndependent} ·{" "}
                  {t.reviewPending}
                </small>
              </span>
              <span className="chev" aria-hidden="true">
                ›
              </span>
            </button>
          );
        })}
        <div className="card">
          <h2>{t.portfolio}</h2>
          {modules.map((module) => (
            <div key={module.id}>
              <h3>{localized(module.title, language)}</h3>
              <ul>
                {module.skills.map((skill) => {
                  const record = skillRecord(progress, module.id, skill.id);
                  return (
                    <li key={skill.id}>
                      {localized(skill.title, language)}:{" "}
                      {localized(SKILL_LEVEL_LABELS[record.level], language)}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <button type="button" className="btn ghost" onClick={onBack}>
          {t.back}
        </button>
      </section>
    );
  }

  const module = modules.find((m) => m.id === view.moduleId);
  if (!module) {
    return (
      <section aria-label={t.title}>
        <button type="button" className="btn ghost" onClick={() => setView({ kind: "list" })}>
          {t.backToModules}
        </button>
      </section>
    );
  }

  const totalSteps = 1 + module.lessons.length + module.activities.length + 1;
  const step = Math.min(view.step, totalSteps - 1);
  const goStep = (nextStep: number) => {
    setSelected(null);
    setHintShown(false);
    persistResume(module, nextStep, null, false);
    setView({ kind: "module", moduleId: module.id, step: nextStep });
  };

  const header = (
    <>
      <div className="quit-row">
        <button
          type="button"
          className="btn ghost small"
          onClick={() => setView({ kind: "list" })}
        >
          {t.quitModule}
        </button>
      </div>
      <h1>
        <ModuleIcon id={module.id} size={30} /> 
        {localized(module.title, language)}
      </h1>
      <p className="sub" aria-label={`${step + 1} / ${totalSteps}`}>
        {step + 1} / {totalSteps}
      </p>
    </>
  );

  if (step === 0) {
    const introText = [
      localized(module.goal, language),
      localized(module.ageHint, language),
      modeConfig.dignifiedTone
        ? localized(module.adultNote, language)
        : "",
      localized(module.reviewNote, language),
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <section aria-label={localized(module.title, language)} style={{ fontSize }}>
        {header}
        <div className="card">
          <p>{localized(module.goal, language)}</p>
          <p>{localized(module.ageHint, language)}</p>
          {modeConfig.withAdult && (
            <p className="notice" role="note">
              {t.withAdult}
            </p>
          )}
          {modeConfig.dignifiedTone && (
            <p>{localized(module.adultNote, language)}</p>
          )}
          <p className="notice" role="note">
            {t.reviewPending}: {localized(module.reviewNote, language)}
          </p>
          <button
            type="button"
            className="call-read-btn"
            onClick={() => readAloud(introText)}
          >
            {t.readAloud}
          </button>
        </div>
        <div className="module-actions">
          <button type="button" className="btn" onClick={() => goStep(1)}>
            {t.start}
          </button>
        </div>
      </section>
    );
  }

  const lessonIndex = step - 1;
  if (lessonIndex < module.lessons.length) {
    const lesson = module.lessons[lessonIndex];
    const lessonText = [
      localized(lesson.title, language),
      ...lesson.body.map((paragraph) => localized(paragraph, language)),
    ].join(" ");
    return (
      <section aria-label={localized(lesson.title, language)} style={{ fontSize }}>
        {header}
        <div className="card">
          <p className="sub">{t.lesson}</p>
          <h2>{localized(lesson.title, language)}</h2>
          {lesson.body.map((paragraph, index) => (
            <p key={index}>{localized(paragraph, language)}</p>
          ))}
          <button
            type="button"
            className="call-read-btn"
            onClick={() => readAloud(lessonText)}
          >
            {t.readAloud}
          </button>
        </div>
        <div className="module-actions">
          <button type="button" className="btn" onClick={() => goStep(step + 1)}>
            {t.next}
          </button>
        </div>
      </section>
    );
  }

  const activityIndex = step - 1 - module.lessons.length;
  if (activityIndex < module.activities.length) {
    const activity = module.activities[activityIndex];
    const answeredOption = activity.options.find((o) => o.id === selected);
    const feedback =
      selected === "unknown"
        ? localized(activity.unknownFeedback, language)
        : answeredOption
          ? localized(answeredOption.feedback, language)
          : null;
    const activityText = [
      activity.situation ? localized(activity.situation, language) : "",
      localized(activity.prompt, language),
      ...activity.options.map((o) => localized(o.text, language)),
      t.unknown,
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <section aria-label={t.activity} style={{ fontSize }}>
        {header}
        <div className="card">
          <p className="sub">{t.activity}</p>
          <ActivityImage activityId={activity.id} language={language} mode={mode} source={imageSource} />
          {activity.situation && (
            <p>{localized(activity.situation, language)}</p>
          )}
          <h2>{localized(activity.prompt, language)}</h2>
          <button
            type="button"
            className="call-read-btn"
            onClick={() => readAloud(activityText)}
          >
            {t.readAloud}
          </button>
          <div role="group" aria-label={localized(activity.prompt, language)}>
            {activity.options.slice(0, modeConfig.maxAnswers).map((option) => (
              <button
                key={option.id}
                type="button"
                className="btn ghost"
                aria-pressed={selected === option.id}
                disabled={selected !== null}
                onClick={() =>
                  answer(
                    module,
                    activity.skillId,
                    option.correct
                      ? hintShown
                        ? "correct-with-help"
                        : "correct-independent"
                      : "incorrect",
                    option.id,
                  )
                }
              >
                {localized(option.text, language)}
              </button>
            ))}
            <button
              type="button"
              className="btn ghost"
              aria-pressed={selected === "unknown"}
              disabled={selected !== null}
              onClick={() =>
                answer(module, activity.skillId, "unsure", "unknown")
              }
            >
              {t.unknown}
            </button>
          </div>
          {!selected && !hintShown && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setHintShown(true);
                persistResume(module, step, selected, true);
              }}
            >
              {t.hint}
            </button>
          )}
          {hintShown && !selected && (
            <p className="notice" role="note">
              {localized(activity.hint, language)}
            </p>
          )}
          {feedback && (
            <div aria-live="polite" role="status">
              <p className="notice">{feedback}</p>
              <button
                type="button"
                className="call-read-btn"
                onClick={() => readAloud(feedback)}
              >
                {t.readAloud}
              </button>
            </div>
          )}
        </div>
        {selected && (
          <div className="module-actions" ref={nextActionRef}>
            <button type="button" className="btn" onClick={() => goStep(step + 1)}>
              {activityIndex + 1 < module.activities.length ? t.next : t.finish}
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section aria-label={t.doneTitle} style={{ fontSize }}>
      {header}
      <div className="card" aria-live="polite">
        <h2>{t.doneTitle}</h2>
        <p>{t.doneText}</p>
        <ul>
          {module.skills.map((skill) => {
            const record = skillRecord(progress, module.id, skill.id);
            return (
              <li key={skill.id}>
                {localized(skill.title, language)}:{" "}
                {localized(SKILL_LEVEL_LABELS[record.level], language)}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="module-actions">
        <button
          type="button"
          className="btn"
          onClick={() => setView({ kind: "list" })}
        >
          {t.backToModules}
        </button>
        <button type="button" className="btn ghost" onClick={onBack}>
          {t.quit}
        </button>
      </div>
    </section>
  );
}
