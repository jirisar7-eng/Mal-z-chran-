import { useEffect, useState } from "react";
import StepsBar from "./components/StepsBar";
import AddressQuiz from "./components/AddressQuiz";
import CallScreen from "./components/CallScreen";
import ChangelogScreen from "./components/ChangelogScreen";
import HelpScreen from "./components/HelpScreen";
import CustomEditor from "./components/CustomEditor";
import CustomList from "./components/CustomList";
import Dialer from "./components/Dialer";
import ScenarioList from "./components/ScenarioList";
import ScoreScreen from "./components/ScoreScreen";
import SettingsScreen from "./components/SettingsScreen";
import { SCENARIOS } from "./data/scenarios";
import { APP_VERSION } from "./data/changelog";
import {
  loadCustomScenarios,
  loadProgress,
  loadSettings,
  saveCustomScenarios,
  saveProgress,
  saveSettings,
} from "./lib/storage";
import { stopSpeaking } from "./lib/tts";
import type { Progress, Scenario, Screen, Settings, StepResult } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [customScenarios, setCustomScenarios] = useState<Scenario[]>(loadCustomScenarios);
  const [lastStars, setLastStars] = useState(0);

  /* Klidný režim: třída na body vypne všechny animace/přechody (viz styles.css). */
  useEffect(() => {
    document.body.classList.toggle("calm", settings.calmMode ?? true);
  }, [settings.calmMode]);

  /** Aktivní krok pro StepsBar: domov/nastavení/kvíz/vlastní = 0, číselník = 1, hovor = 2, hodnocení = 3. */
  const activeStep: 0 | 1 | 2 | 3 =
    screen.name === "dial" ? 1 : screen.name === "call" ? 2 : screen.name === "score" ? 3 : 0;

  /** Vestavěné + vlastní situace, stejně jako v Android aplikaci. */
  const allScenarios = [...SCENARIOS, ...customScenarios];

  const goHome = () => {
    stopSpeaking();
    setScreen({ name: "home" });
  };

  const handleSaveSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
    goHome();
  };

  const handleSaveCustom = (scenario: Scenario) => {
    const next = customScenarios.some((s) => s.id === scenario.id)
      ? customScenarios.map((s) => (s.id === scenario.id ? scenario : s))
      : [...customScenarios, scenario];
    setCustomScenarios(next);
    saveCustomScenarios(next);
    setScreen({ name: "custom" });
  };

  const handleDeleteCustom = (scenario: Scenario) => {
    const next = customScenarios.filter((s) => s.id !== scenario.id);
    setCustomScenarios(next);
    saveCustomScenarios(next);
  };

  /** Po ukončení hovoru spočítá hvězdičky, uloží pokrok a ukáže hodnocení. */
  const handleFinishCall = (scenario: Scenario, results: StepResult[]) => {
    stopSpeaking();
    const badCount = results.filter((r) => !r.ok).length;
    const stars = badCount === 0 ? 3 : badCount === 1 ? 2 : 1;
    setLastStars(stars);
    const prev = progress[scenario.id] ?? { stars: 0, count: 0 };
    const next = {
      ...progress,
      [scenario.id]: { stars: Math.max(prev.stars, stars), count: prev.count + 1 },
    };
    setProgress(next);
    saveProgress(next);
    setScreen({ name: "score", scenario, results });
  };

  return (
    <div className="wrap">
      <StepsBar active={activeStep} />
      {screen.name === "home" && (
        <ScenarioList
          scenarios={allScenarios}
          progress={progress}
          onSelect={(scenario) => setScreen({ name: "dial", scenario })}
          onRandom={() =>
            setScreen({
              name: "dial",
              scenario: allScenarios[Math.floor(Math.random() * allScenarios.length)],
            })
          }
          onSettings={() => setScreen({ name: "settings" })}
          onAddress={() => setScreen({ name: "address" })}
          onCustom={() => setScreen({ name: "custom" })}
        />
      )}
      {screen.name === "changelog" && <ChangelogScreen onBack={goHome} />}
      {screen.name === "help" && (
        <HelpScreen onBack={goHome} onChangelog={() => setScreen({ name: "changelog" })} />
      )}
      {screen.name === "settings" && (
        <SettingsScreen settings={settings} onSave={handleSaveSettings} onBack={goHome} />
      )}
      {screen.name === "address" && <AddressQuiz settings={settings} onBack={goHome} />}
      {screen.name === "custom" && (
        <CustomList
          customScenarios={customScenarios}
          onPlay={(scenario) => setScreen({ name: "dial", scenario })}
          onCreate={() => setScreen({ name: "customEditor", existing: null })}
          onEdit={(scenario) => setScreen({ name: "customEditor", existing: scenario })}
          onDelete={handleDeleteCustom}
          onBack={goHome}
        />
      )}
      {screen.name === "customEditor" && (
        <CustomEditor
          existing={screen.existing}
          onSave={handleSaveCustom}
          onBack={() => setScreen({ name: "custom" })}
        />
      )}
      {screen.name === "dial" && (
        <Dialer
          scenario={screen.scenario}
          onCall={() => setScreen({ name: "call", scenario: screen.scenario })}
          onBack={goHome}
        />
      )}
      {screen.name === "call" && (
        <CallScreen
          scenario={screen.scenario}
          settings={settings}
          onFinish={(results) => handleFinishCall(screen.scenario, results)}
          onQuit={goHome}
        />
      )}
      {screen.name === "score" && (
        <ScoreScreen
          scenario={screen.scenario}
          settings={settings}
          results={screen.results}
          stars={lastStars}
          onRetry={() => setScreen({ name: "dial", scenario: screen.scenario })}
          onOther={goHome}
        />
      )}

      <div className="card parents">
        <h3>Pro rodiče</h3>
        <p>
          Aplikace učí děti celý postup volání na tísňovou linku: vytočit správné
          číslo, říct co se stalo, říct kde jsou a poslouchat dispečera. Všechno je
          to jen simulace — hovor nikam nevede.
        </p>
        <p style={{ marginTop: 8 }}>
          Nejdůležitější je, aby dítě znalo svou adresu — proto je tu i kvíz „Nauč
          se svou adresu" a nastavení, kde adresu vyplníte. Nácvik je klidný, bez
          časového tlaku a bez známek. Všechno zůstává jen v tomto prohlížeči na
          tomto zařízení — nesynchronizuje se s Android aplikací.
        </p>
      </div>

      {screen.name === "home" && (
        <footer className="app-footer">
          Malý záchranář • verze {APP_VERSION} •{" "}
          <button
            type="button"
            className="footer-link"
            onClick={() => setScreen({ name: "changelog" })}
          >
            Co je nového
          </button> •{" "}
          <button
            type="button"
            className="footer-link"
            onClick={() => setScreen({ name: "help" })}
          >
            Nápověda
          </button>
        </footer>
      )}
    </div>
  );
}
