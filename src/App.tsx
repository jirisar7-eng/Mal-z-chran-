import { useState } from "react";
import AddressQuiz from "./components/AddressQuiz";
import CallScreen from "./components/CallScreen";
import Dialer from "./components/Dialer";
import ScenarioList from "./components/ScenarioList";
import ScoreScreen from "./components/ScoreScreen";
import SettingsScreen from "./components/SettingsScreen";
import { loadProgress, loadSettings, saveProgress, saveSettings } from "./lib/storage";
import { stopSpeaking } from "./lib/tts";
import type { Progress, Scenario, Screen, Settings, StepResult } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [lastStars, setLastStars] = useState(0);

  const goHome = () => {
    stopSpeaking();
    setScreen({ name: "home" });
  };

  const handleSaveSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
    goHome();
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
      {screen.name === "home" && (
        <ScenarioList
          progress={progress}
          onSelect={(scenario) => setScreen({ name: "dial", scenario })}
          onSettings={() => setScreen({ name: "settings" })}
          onAddress={() => setScreen({ name: "address" })}
        />
      )}
      {screen.name === "settings" && (
        <SettingsScreen settings={settings} onSave={handleSaveSettings} onBack={goHome} />
      )}
      {screen.name === "address" && <AddressQuiz settings={settings} onBack={goHome} />}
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
          časového tlaku a bez známek.
        </p>
      </div>
    </div>
  );
}
