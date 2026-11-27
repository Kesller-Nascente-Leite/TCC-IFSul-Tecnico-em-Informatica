import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  Check,
  Clock3,
  Pause,
  Play,
  RotateCcw,
  Sunrise,
  TimerReset,
} from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { Header } from "react-aria-components";

const STORAGE_KEY = "estuda-facil-pomodoro";
const MIN_CUSTOM_MINUTES = 1;
const MAX_CUSTOM_MINUTES = 240;

type TimerStatus = "idle" | "running" | "paused" | "finished";
type TimerMode = "focus" | "break";

interface SavedTimer {
  mode: TimerMode;
  durationSeconds: number;
  remainingSeconds: number;
  endAt: number | null;
  status: TimerStatus;
}

const PRESETS = [
  { label: "Pouco tempo", minutes: 25, detail: "Uma sessão rápida" },
  { label: "Médio tempo", minutes: 35, detail: "Para avançar com calma" },
  { label: "Muito tempo", minutes: 45, detail: "Uma sessão concentrada" },
];

const BREAK_PRESETS = [
  { label: "Pouco tempo", minutes: 5, detail: "Respire e se alongue" },
  { label: "Médio tempo", minutes: 10, detail: "Descanse a mente" },
  { label: "Muito tempo", minutes: 15, detail: "Recarregue as energias" },
];

function readSavedTimer(): SavedTimer {
  const fallback: SavedTimer = {
    mode: "focus",
    durationSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    endAt: null,
    status: "idle",
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return fallback;

    const parsed = JSON.parse(saved) as Partial<SavedTimer>;
    if (
      parsed.mode !== undefined &&
      parsed.mode !== "focus" &&
      parsed.mode !== "break"
    ) {
      return fallback;
    }
    if (
      typeof parsed.durationSeconds !== "number" ||
      typeof parsed.remainingSeconds !== "number" ||
      !["idle", "running", "paused", "finished"].includes(
        parsed.status ?? "",
      )
    ) {
      return fallback;
    }

    const remainingSeconds =
      parsed.status === "running" && typeof parsed.endAt === "number"
        ? Math.max(0, Math.ceil((parsed.endAt - Date.now()) / 1000))
        : Math.max(0, parsed.remainingSeconds);

    return {
      mode: parsed.mode ?? "focus",
      durationSeconds: Math.max(60, parsed.durationSeconds),
      remainingSeconds,
      endAt: parsed.endAt ?? null,
      status:
        parsed.status === "running" && remainingSeconds === 0
          ? "finished"
          : parsed.status,
    } as SavedTimer;
  } catch {
    return fallback;
  }
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function playFinishedSound() {
  try {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.setValueAtTime(880, context.currentTime + 0.16);
    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, context.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.5);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.5);
    oscillator.addEventListener("ended", () => void context.close());
  } catch {
    // O navegador pode bloquear áudio dependendo das permissões da sessão.
  }
}

export function PomodoroPage() {
  const [timer, setTimer] = useState<SavedTimer>(() => readSavedTimer());
  const [customMinutes, setCustomMinutes] = useState(50);
  const hasPlayedSound = useRef(timer.status === "finished");

  const { durationSeconds, remainingSeconds, status, mode } = timer;
  const isBreak = mode === "break";
  const presets = isBreak ? BREAK_PRESETS : PRESETS;
  const progress =
    durationSeconds > 0
      ? Math.min(100, Math.max(0, (remainingSeconds / durationSeconds) * 100))
      : 0;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timer));
  }, [timer]);

  useEffect(() => {
    if (status !== "running") return;

    const interval = window.setInterval(() => {
      setTimer((current) => {
        if (current.status !== "running" || current.endAt === null) {
          return current;
        }

        const nextRemaining = Math.max(
          0,
          Math.ceil((current.endAt - Date.now()) / 1000),
        );
        if (nextRemaining > 0) {
          return { ...current, remainingSeconds: nextRemaining };
        }

        if (!hasPlayedSound.current) {
          playFinishedSound();
          hasPlayedSound.current = true;
        }
        return { ...current, remainingSeconds: 0, endAt: null, status: "finished" };
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [status]);

  const selectDuration = (minutes: number, selectedMode = mode) => {
    const seconds = minutes * 60;
    hasPlayedSound.current = false;
    setTimer({
      mode: selectedMode,
      durationSeconds: seconds,
      remainingSeconds: seconds,
      endAt: null,
      status: "idle",
    });
  };

  const startTimer = () => {
    if (remainingSeconds <= 0) return;
    hasPlayedSound.current = false;
    setTimer((current) => ({
      ...current,
      endAt: Date.now() + current.remainingSeconds * 1000,
      status: "running",
    }));
  };

  const pauseTimer = () => {
    setTimer((current) => ({
      ...current,
      remainingSeconds:
        current.endAt === null
          ? current.remainingSeconds
          : Math.max(0, Math.ceil((current.endAt - Date.now()) / 1000)),
      endAt: null,
      status: "paused",
    }));
  };

  const resetTimer = () => {
    hasPlayedSound.current = false;
    setTimer((current) => ({
      ...current,
      remainingSeconds: current.durationSeconds,
      endAt: null,
      status: "idle",
    }));
  };

  const changeMode = (nextMode: TimerMode) => {
    if (nextMode === mode) return;
    selectDuration(nextMode === "break" ? 5 : 25, nextMode);
  };

  const returnToPomodoro = () => {
    changeMode("focus");
  };

  const goToBreak = () => {
    changeMode("break");
  };

  const statusLabel = {
    idle: "Pronto para começar",
    running: "Sessão em andamento",
    paused: "Sessão pausada",
    finished: "Tempo finalizado",
  }[status];

  return (
    <div className="space-y-6">
      <Header>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          {isBreak ? "Pausa consciente" : "Foco e concentração"}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          {isBreak ? "Tempo de descanso" : "Pomodoro"}
        </h1>
        <p className="mt-2 max-w-2xl text-text-secondary">
          {isBreak
            ? "Escolha uma pausa para recuperar a energia antes de voltar aos estudos."
            : "Escolha uma duração e reserve este momento para estudar sem distrações."}{" "}
          Seu progresso fica salvo neste dispositivo.
        </p>
      </Header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <section className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-10">
          <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              {isBreak ? (
                <Sunrise size={14} aria-hidden="true" />
              ) : (
                <Clock3 size={14} aria-hidden="true" />
              )}
              {statusLabel}
            </div>

            <div
              className="relative flex h-64 w-64 items-center justify-center rounded-full sm:h-80 sm:w-80"
              role="timer"
              aria-label={`Tempo restante: ${formatTime(remainingSeconds)}`}
              style={{
                background: `conic-gradient(var(--accent-color) ${progress}%, var(--color-border-light) ${progress}% 100%)`,
              }}
            >
              <div className="flex h-[calc(100%-18px)] w-[calc(100%-18px)] flex-col items-center justify-center rounded-full bg-surface">
                <span className="font-mono text-6xl font-bold tracking-tight text-text-primary sm:text-7xl">
                  {formatTime(remainingSeconds)}
                </span>
                <span className="mt-2 text-sm text-text-secondary">
                  {status === "finished" ? "Bom trabalho" : "tempo restante"}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {status === "running" ? (
                <ButtonComponent type="button" variant="outline" onPress={pauseTimer}>
                  <Pause size={17} aria-hidden="true" />
                  Pausar
                </ButtonComponent>
              ) : (
                <ButtonComponent
                  type="button"
                  onPress={startTimer}
                  isDisabled={remainingSeconds === 0}
                >
                  <Play size={17} aria-hidden="true" />
                  {status === "paused" ? "Retomar" : "Começar"}
                </ButtonComponent>
              )}
              <ButtonComponent type="button" variant="ghost" onPress={resetTimer}>
                <RotateCcw size={17} aria-hidden="true" />
                Zerar
              </ButtonComponent>
            </div>

            {status === "finished" && (
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
                <BellRing size={17} aria-hidden="true" />
                {isBreak
                  ? "Descanso concluído. Está na hora de voltar ao foco."
                  : "Sessão concluída. Está na hora de descansar."}
              </div>
            )}

            {status === "finished" && (
              <ButtonComponent
                type="button"
                className="mt-4"
                onPress={isBreak ? returnToPomodoro : goToBreak}
              >
                <TimerReset size={17} aria-hidden="true" />
                {isBreak ? "Voltar ao Pomodoro" : "Ir para o descanso"}
              </ButtonComponent>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-start justify-baseline   gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
              <TimerReset size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">
                {isBreak ? "Escolha o descanso" : "Escolha o ritmo"}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Você pode trocar a duração antes de iniciar.
              </p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-xl bg-bg-main p-1">
            <button
              type="button"
              onClick={() => changeMode("focus")}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                !isBreak
                  ? "bg-surface text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              aria-pressed={!isBreak}
            >
              Pomodoro
            </button>
            <button
              type="button"
              onClick={() => changeMode("break")}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isBreak
                  ? "bg-surface text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              aria-pressed={isBreak}
            >
              Descanso
            </button>
          </div>

          <div className="space-y-3">
            {presets.map((preset) => {
              const isSelected = durationSeconds === preset.minutes * 60;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => selectDuration(preset.minutes)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-bg-main"
                  }`}
                >
                  <span>
                    <span className="block font-semibold text-text-primary">{preset.label}</span>
                    <span className="mt-1 block text-xs text-text-secondary">{preset.detail}</span>
                  </span>
                  <span className="flex items-center gap-2 text-sm font-bold text-primary">
                    {preset.minutes} min
                    {isSelected && <Check size={16} aria-hidden="true" />}
                  </span>
                </button>
              );
            })}

            <div className="rounded-2xl border border-dashed border-border p-4">
              <label htmlFor="custom-minutes" className="block font-semibold text-text-primary">
                Personalizado
              </label>
              <div className="mt-3 flex gap-2">
                <input
                  id="custom-minutes"
                  type="number"
                  min={MIN_CUSTOM_MINUTES}
                  max={MAX_CUSTOM_MINUTES}
                  value={customMinutes}
                  onChange={(event) => setCustomMinutes(Number(event.target.value))}
                  className="min-w-0 flex-1 rounded-lg border border-border bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                  aria-label="Tempo personalizado em minutos"
                />
                <ButtonComponent
                  type="button"
                  variant="outline"
                  onPress={() => {
                    const minutes = Math.min(
                      MAX_CUSTOM_MINUTES,
                      Math.max(MIN_CUSTOM_MINUTES, customMinutes || MIN_CUSTOM_MINUTES),
                    );
                    setCustomMinutes(minutes);
                    selectDuration(minutes);
                  }}
                >
                  Aplicar
                </ButtonComponent>
              </div>
              <p className="mt-2 text-xs text-text-tertiary">De 1 a 240 minutos.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}