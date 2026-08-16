"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AVATAR_SOURCES,
  LAYER_LABEL,
  MAX_EQUIPPED,
  SKILLS,
  STATES,
  type PatternChoice,
  type Skill,
} from "../../lib/lab-model";
import { loadLab, saveLab } from "../../lib/lab-storage";
import {
  playBreathIn,
  playBreathOut,
  playComplete,
  playEquip,
  playState,
  playTick,
  resumeSound,
} from "../../lib/lab-sound";
import { bluetoothSupported, connectHeartRate } from "../../lib/lab-bluetooth";

const CAPSULES = [
  { title: "Капсула: Опора", text: "2–3 мин с орбом. Тело-скан + Дыхание." },
  { title: "Капсула: Ясность", text: "1 петля. Факт или история? Наблюдатель." },
  { title: "Капсула: Род", text: "«У нас так принято» — оставить / изменить / отпустить." },
];

type BreathMode = "slow" | "normal" | "fast";
type PatternRow = { note: string; choice: PatternChoice; at: string };

export default function LabClient() {
  const titleId = useId();
  const [equipped, setEquipped] = useState<string[]>(["observe", "breath", "pattern"]);
  const [state, setState] = useState("Ясность");
  const [xp, setXp] = useState(34);
  const [patterns, setPatterns] = useState<PatternRow[]>([]);
  const [patternNote, setPatternNote] = useState("");
  const [patternChoice, setPatternChoice] = useState<PatternChoice | "">("");
  const [ready, setReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [breathMode, setBreathMode] = useState<BreathMode>("normal");
  const [bioOn, setBioOn] = useState(false);
  const [bpm, setBpm] = useState<number | null>(null);
  const [bpmSource, setBpmSource] = useState<"mock" | "ble" | null>(null);
  const [hrStatus, setHrStatus] = useState("");
  const [sessionSec, setSessionSec] = useState(0);
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);
  const phaseRef = useRef<"in" | "out">("in");
  const disconnectRef = useRef<null | (() => void)>(null);

  useEffect(() => {
    const saved = loadLab();
    if (saved) {
      if (Array.isArray(saved.equipped) && saved.equipped.length) setEquipped(saved.equipped);
      if (saved.state) setState(saved.state);
      if (typeof saved.xp === "number") setXp(saved.xp);
      if (Array.isArray(saved.patterns)) setPatterns(saved.patterns.slice(-12).reverse());
    }
    setReady(true);
    return () => {
      disconnectRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      const prev = loadLab();
      saveLab({
        equipped,
        state,
        xp,
        patterns: prev?.patterns ?? [],
      });
    } catch {
      /* ignore */
    }
  }, [equipped, state, xp, ready]);

  useEffect(() => {
    if (!bioOn) return;
    const id = window.setInterval(() => setSessionSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [bioOn]);

  useEffect(() => {
    if (!bioOn || !soundOn || bpmSource === "ble") return;
    const ms = breathMode === "fast" ? 2000 : breathMode === "slow" ? 6000 : 4000;
    const id = window.setInterval(() => {
      phaseRef.current = phaseRef.current === "in" ? "out" : "in";
      if (phaseRef.current === "in") playBreathIn();
      else playBreathOut();
      setBpm((b) => {
        const cur = b ?? 72;
        const target = breathMode === "slow" ? 62 : breathMode === "fast" ? 88 : 72;
        return Math.round(cur + (target - cur) * 0.15 + (Math.random() * 2 - 1));
      });
      setBpmSource("mock");
    }, ms);
    return () => window.clearInterval(id);
  }, [bioOn, breathMode, soundOn, bpmSource]);

  async function enableSound() {
    await resumeSound();
    setSoundOn(true);
    playTick();
  }

  function sfx(fn: () => void) {
    if (soundOn) fn();
  }

  function persist(partial: {
    equipped?: string[];
    state?: string;
    xp?: number;
    patterns?: PatternRow[];
  }) {
    const base = loadLab();
    saveLab({
      equipped: partial.equipped ?? equipped,
      state: partial.state ?? state,
      xp: partial.xp ?? xp,
      patterns: partial.patterns ?? base?.patterns ?? [],
    });
  }

  async function onConnectHr() {
    disconnectRef.current?.();
    const stop = await connectHeartRate({
      onBpm: (v) => {
        setBpm(v);
        setBpmSource("ble");
      },
      onStatus: (m) => setHrStatus(m),
      onError: (m) => setHrStatus(m),
    });
    disconnectRef.current = stop;
  }

  function toggleSkill(id: string) {
    setEquipped((prev) => {
      if (prev.includes(id)) {
        sfx(playTick);
        const next = prev.filter((x) => x !== id);
        setActiveSkill(SKILLS.find((s) => s.id === id) || null);
        return next;
      }
      if (prev.length >= MAX_EQUIPPED) {
        sfx(playTick);
        return prev;
      }
      sfx(playEquip);
      const next = [...prev, id];
      const xp2 = Math.min(100, xp + 3);
      setXp(xp2);
      persist({ equipped: next, xp: xp2 });
      setActiveSkill(SKILLS.find((s) => s.id === id) || null);
      return next;
    });
  }

  function completePattern() {
    if (!patternNote.trim() || !patternChoice) return;
    sfx(playComplete);
    const row: PatternRow = {
      note: patternNote.trim(),
      choice: patternChoice,
      at: new Date().toISOString(),
    };
    const prev = loadLab()?.patterns ?? [];
    const nextPatterns = [...prev, row];
    const nextXp = Math.min(100, xp + 8);
    setXp(nextXp);
    setPatterns([...nextPatterns].slice(-12).reverse());
    persist({ xp: nextXp, patterns: nextPatterns });
    setPatternNote("");
    setPatternChoice("");
  }

  const orbClass =
    breathMode === "fast" ? "breath-orb fast" : breathMode === "slow" ? "breath-orb slow" : "breath-orb";
  const sessionMin = Math.floor(sessionSec / 60);
  const sessionRem = sessionSec % 60;

  return (
    <div className="lab-hero" aria-labelledby={titleId}>
      <span
        id={titleId}
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}
      >
        Avatar Lab
      </span>

      <div>
        <div className="lab-stage">
          <button
            type="button"
            className="sound-toggle"
            aria-pressed={soundOn}
            onClick={() => (soundOn ? setSoundOn(false) : enableSound())}
          >
            {soundOn ? "Sound · on" : "Sound · off"}
          </button>
          <div className="ring" aria-hidden />
          <div className="figure-wrap" aria-hidden>
            <div className="figure-inner">
              <div className="head" />
              <div className="body" />
            </div>
          </div>
          <div className="stage-label">
            <span className="live-dot" aria-hidden /> {equipped.length}/{MAX_EQUIPPED} навыков
          </div>
        </div>

        <div style={{ marginTop: 12 }} className="card">
          <div className="panel-top">
            <span>Индивидуальность</span>
            <b style={{ color: "var(--green)" }}>{xp} XP</b>
          </div>
          <div
            className="xp-bar"
            style={{ ["--xp" as string]: `${xp}%` }}
            role="progressbar"
            aria-valuenow={xp}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i />
          </div>
          {activeSkill && (
            <div className="practice-panel" role="status">
              <strong>
                {activeSkill.title} · {LAYER_LABEL[activeSkill.layer]}
              </strong>
              <p className="note">{activeSkill.practiceHint}</p>
            </div>
          )}
        </div>

        <div style={{ marginTop: 12 }} className="card">
          <span className="tag">Biofeedback</span>
          <h3>Дыхание · HR</h3>
          <p className="note" style={{ marginBottom: 8 }}>
            Старт с коротких сессий (3–5 мин). Орб — пейсинг; HR — опционально BLE.
          </p>
          <div className={orbClass} aria-hidden />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
            {(
              [
                ["slow", "Медленно"],
                ["normal", "База"],
                ["fast", "Активно"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`state-chip${breathMode === id ? " on" : ""}`}
                aria-pressed={breathMode === id}
                onClick={() => {
                  setBreathMode(id);
                  sfx(playTick);
                }}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={`state-chip${bioOn ? " on" : ""}`}
              aria-pressed={bioOn}
              onClick={() => {
                setBioOn((v) => {
                  if (!v) setSessionSec(0);
                  return !v;
                });
                sfx(playState);
              }}
            >
              {bioOn ? "Сессия · on" : "Сессия · off"}
            </button>
            {bluetoothSupported() && (
              <button type="button" className="state-chip" onClick={() => void onConnectHr()}>
                HR · Bluetooth
              </button>
            )}
          </div>
          <p className="note" style={{ marginTop: 10, textAlign: "center" }}>
            {bioOn && (
              <>
                Сессия {sessionMin}:{String(sessionRem).padStart(2, "0")}
                {bpm != null && (
                  <>
                    {" "}
                    · {bpm} BPM ({bpmSource === "ble" ? "BLE" : "mock"})
                  </>
                )}
              </>
            )}
            {hrStatus && (
              <>
                <br />
                {hrStatus}
              </>
            )}
            {!bluetoothSupported() && (
              <>
                <br />
                BLE HR: Chrome/Android. iOS — только пейсинг.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="grid" style={{ gap: 12 }}>
        <article className="card">
          <span className="tag">3D</span>
          <h3>Аватар</h3>
          <div className="grid" style={{ gap: 8 }}>
            {AVATAR_SOURCES.map((s) => (
              <a key={s.name} className="slot on" href={s.url} target="_blank" rel="noreferrer">
                <b>{s.name}</b>
                <span>{s.note}</span>
              </a>
            ))}
          </div>
        </article>
        <article className="card">
          <span className="tag">MCP</span>
          <h3>Руки</h3>
          <div className="mcp-row">
            <span className="mcp-pill">Notion</span>
            <span className="mcp-pill">n8n</span>
            <span className="mcp-pill">TTS</span>
            <span className="mcp-pill">HR stream</span>
          </div>
          <p className="note" style={{ marginTop: 10 }}>
            BPM/journal → HTTP tool → n8n → память. Не плодим мозги.
          </p>
        </article>
        <article className="card">
          <span className="tag">State</span>
          <h3>Чувства</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {STATES.map((s) => (
              <button
                key={s}
                type="button"
                className={`state-chip${state === s ? " on" : ""}`}
                aria-pressed={state === s}
                onClick={() => {
                  setState(s);
                  sfx(playState);
                  persist({ state: s });
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </article>
      </div>

      <section className="section" style={{ gridColumn: "1 / -1", marginTop: 8 }}>
        <div className="slot-grid">
          {SKILLS.map((sk) => (
            <button
              key={sk.id}
              type="button"
              className={`slot${equipped.includes(sk.id) ? " on" : ""}`}
              aria-pressed={equipped.includes(sk.id)}
              title={sk.practiceHint}
              onClick={() => toggleSkill(sk.id)}
            >
              <b>
                {sk.title} · {LAYER_LABEL[sk.layer]}
              </b>
              <span>{sk.blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="section" style={{ gridColumn: "1 / -1" }}>
        <div className="grid cols-3">
          {CAPSULES.map((c) => (
            <article key={c.title} className="capsule">
              <h4>{c.title}</h4>
              <p className="note">{c.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" style={{ gridColumn: "1 / -1" }}>
        <div className="card pattern-flow">
          <h3 style={{ marginBottom: 8 }}>Источник паттерна</h3>
          <label className="field">
            Паттерн
            <textarea
              value={patternNote}
              onChange={(e) => setPatternNote(e.target.value)}
              placeholder="Кратко"
            />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {(
              [
                ["keep", "Оставить"],
                ["change", "Изменить"],
                ["release", "Отпустить"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`state-chip${patternChoice === id ? " on" : ""}`}
                aria-pressed={patternChoice === id}
                onClick={() => {
                  setPatternChoice(id);
                  sfx(playTick);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" type="button" onClick={completePattern}>
            Зафиксировать (+XP)
          </button>
          {patterns.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <strong style={{ fontSize: "0.9rem" }}>Журнал</strong>
              {patterns.map((p) => (
                <div key={p.at + p.note} className="journal-item">
                  <div>{p.note}</div>
                  <time dateTime={p.at}>
                    {p.choice} · {new Date(p.at).toLocaleString()}
                  </time>
                </div>
              ))}
            </div>
          )}
          <div className="disclaimer">
            Не мед.изделие и не терапия. BLE HR только в поддерживаемых браузерах. Кризис — очная
            помощь.
          </div>
        </div>
      </section>
    </div>
  );
}
