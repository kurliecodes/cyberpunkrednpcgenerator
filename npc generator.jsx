import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dice1, Plus, RefreshCw, Trash2, Copy, Download, Upload, Settings, Dices, Minus, Save } from "lucide-react";

// Utility: localStorage helpers
const LS_KEY = "cpr_npc_roster_v1";
const loadRoster = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};
const saveRoster = (data) => localStorage.setItem(LS_KEY, JSON.stringify(data));

// Default stat names for Cyberpunk RED
const STAT_KEYS = ["INT", "REF", "DEX", "TECH", "COOL", "WILL", "LUCK", "MOVE", "BODY", "EMP"];

// Cyberpunk RED skills (governing stat; x2 means double-cost skills)
const SKILL_LIST = [
  { name: "Accounting", stat: "INT" },
  { name: "Acting", stat: "COOL" },
  { name: "Air Vehicle Tech", stat: "TECH" },
  { name: "Animal Handling", stat: "INT" },
  { name: "Archery", stat: "REF" },
  { name: "Athletics", stat: "DEX" },
  { name: "Autofire", stat: "REF", x2: true },
  { name: "Basic Tech", stat: "TECH" },
  { name: "Brawling", stat: "DEX" },
  { name: "Bribery", stat: "COOL" },
  { name: "Bureaucracy", stat: "INT" },
  { name: "Business", stat: "INT" },
  { name: "Composition", stat: "INT" },
  { name: "Conceal & Reveal Object", stat: "INT" },
  { name: "Concentration", stat: "WILL" },
  { name: "Contortionist", stat: "DEX" },
  { name: "Conversation", stat: "EMP" },
  { name: "Criminology", stat: "INT" },
  { name: "Cryptography", stat: "INT" },
  { name: "Cybertech", stat: "TECH" },
  { name: "Dance", stat: "DEX" },
  { name: "Deduction", stat: "INT" },
  { name: "Demolitions", stat: "TECH", x2: true },
  { name: "Drive Land Vehicle", stat: "REF" },
  { name: "Education", stat: "INT" },
  { name: "Electronics Security Tech", stat: "TECH", x2: true },
  { name: "Endurance", stat: "WILL" },
  { name: "Evasion", stat: "DEX" },
  { name: "First Aid", stat: "TECH" },
  { name: "Forgery", stat: "TECH" },
  { name: "Gamble", stat: "INT" },
  { name: "Handgun", stat: "REF" },
  { name: "Heavy Weapons", stat: "REF", x2: true },
  { name: "Human Perception", stat: "EMP" },
  { name: "Interrogation", stat: "COOL" },
  { name: "Land Vehicle Tech", stat: "TECH" },
  { name: "Language", stat: "INT" },
  { name: "Library Search", stat: "INT" },
  { name: "Lip Reading", stat: "INT" },
  { name: "Local Expert", stat: "INT" },
  { name: "Martial Arts", stat: "DEX", x2: true },
  { name: "Medical Tech", stat: "TECH" },
  { name: "Melee Weapon", stat: "DEX" },
  { name: "Paint Draw Sculpt", stat: "TECH" },
  { name: "Paramedic", stat: "TECH", x2: true },
  { name: "Perception", stat: "INT" },
  { name: "Personal Grooming", stat: "COOL" },
  { name: "Persuasion", stat: "COOL" },
  { name: "Photography/Film", stat: "TECH" },
  { name: "Pick Lock", stat: "TECH" },
  { name: "Pick Pocket", stat: "TECH" },
  { name: "Pilot Air", stat: "REF", x2: true },
  { name: "Pilot Sea", stat: "REF" },
  { name: "Play Instrument", stat: "TECH" },
  { name: "Resist Torture & Drugs", stat: "WILL" },
  { name: "Riding", stat: "REF" },
  { name: "Science", stat: "INT" },
  { name: "Sea Vehicle Tech", stat: "TECH" },
  { name: "Shoulder Arms", stat: "REF" },
  { name: "Stealth", stat: "DEX" },
  { name: "Streetwise", stat: "COOL" },
  { name: "Surgery", stat: "TECH" },
  { name: "Tactics", stat: "INT" },
  { name: "Tracking", stat: "INT" },
  { name: "Trading", stat: "COOL" },
  { name: "Wardrobe & Style", stat: "COOL" },
  { name: "Weapons Tech", stat: "TECH" },
  { name: "Wilderness Survival", stat: "INT" },
];

// Default ranges (you can tweak in Settings)
const DEFAULT_RANGES = {
  INT: [2, 8],
  REF: [2, 8],
  DEX: [2, 8],
  TECH: [2, 8],
  COOL: [2, 8],
  WILL: [2, 8],
  LUCK: [2, 8],
  MOVE: [2, 8],
  BODY: [2, 8],
  EMP: [2, 8],
};

// Simple name/role pools
const ROLES = [
  "Solo",
  "Netrunner",
  "Tech",
  "Medtech",
  "Rockerboy",
  "Media",
  "Exec",
  "Lawman",
  "Fixer",
  "Nomad",
];
const FIRST = ["Ash", "Blu", "Cam", "Dex", "Echo", "Flux", "Grit", "Haze", "Ion", "Jax", "Kade", "Lynx", "Mako", "Nyx", "Orion", "Pax", "Quill", "Raze", "Sable", "Talon", "Vex", "Wraith", "Zero"]; 
const LAST = ["Black", "Chrome", "Cipher", "Violet", "Neon", "Voss", "Byte", "Straylight", "Sable", "Kestrel", "Vector", "Noir", "Graves", "Nova", "Jett", "Hollow", "Blight", "Arc", "Sprawl", "Zen", "Ghost", "Crow"];

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[rand(0, arr.length - 1)];

function weightedStat(min, max) {
  // Skew toward middle values by averaging two uniform draws
  const a = rand(min, max);
  const b = rand(min, max);
  return Math.round((a + b) / 2);
}

function genStats(ranges) {
  const stats = {};
  for (const k of STAT_KEYS) {
    const [lo, hi] = ranges[k] || [2, 8];
    stats[k] = weightedStat(lo, hi);
  }
  return stats;
}

function genSkills(min = 0, max = 6) {
  const skills = {};
  for (const s of SKILL_LIST) {
    const a = rand(min, max);
    const b = rand(min, max);
    skills[s.name] = Math.round((a + b) / 2); // mild center bias
  }
  return skills;
}


function genNPC(ranges) {
  return {
    id: crypto.randomUUID(),
    name: `${pick(FIRST)} ${pick(LAST)}`,
    role: pick(ROLES),
    stats: genStats(ranges),
    skills: genSkills(),
    notes: "",
  };
}

function rollD(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function rollNdX(n, sides) {
  const rolls = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const r = rollD(sides);
    rolls.push(r);
    total += r;
  }
  return { total, rolls };
}

function cyberpunkD10WithCrits() {
  // CPRED: 1 = Critical Failure (subtract extra d10), 10 = Critical Success (add extra d10)
  // Keeps chaining if you roll more 1s or 10s.
  const rolls = [];
  let total = 0;
  let cont = true;
  let modifier = 0;
  while (cont) {
    const r = rollD(10);
    rolls.push(r);
    if (r === 10) {
      total += r;
      // explode positively
    } else if (r === 1) {
      total += r;
      // will subtract an extra d10
      const pen = rollD(10);
      rolls.push(-pen); // denote negative
      total -= pen;
    } else {
      total += r;
      cont = false;
    }
    if (r !== 1 && r !== 10) cont = false;
  }
  return { total, rolls };
}

function formatRolls(rolls) {
  return rolls
    .map((r) => (typeof r === "number" && r < 0 ? `(-${Math.abs(r)})` : `${r}`))
    .join(" + ");
}

export default function App() {
  const [roster, setRoster] = useState(() => loadRoster());
  const [ranges, setRanges] = useState(DEFAULT_RANGES);
  const [showSettings, setShowSettings] = useState(false);
  const [critRules, setCritRules] = useState(true);
  const [globalLog, setGlobalLog] = useState([]);

  useEffect(() => {
    saveRoster(roster);
  }, [roster]);

  function addNPC() {
    const npc = genNPC(ranges);
    setRoster((r) => [npc, ...r]);
  }

  function addEmptyNPC() {
    const blank = {
      id: crypto.randomUUID(),
      name: "New NPC",
      role: "",
      stats: STAT_KEYS.reduce((acc, k) => ({ ...acc, [k]: 5 }), {}),
      skills: SKILL_LIST.reduce((acc, s) => ({ ...acc, [s.name]: 0 }), {}),
      notes: "",
    };
    setRoster((r) => [blank, ...r]);
  }

  function rerollNPC(id) {
    setRoster((r) =>
      r.map((n) => (n.id === id ? { ...n, stats: genStats(ranges) } : n))
    );
  }

  function duplicateNPC(id) {
    setRoster((r) => {
      const found = r.find((n) => n.id === id);
      if (!found) return r;
      const copy = { ...found, id: crypto.randomUUID(), name: found.name + " (copy)" };
      return [copy, ...r];
    });
  }

  function removeNPC(id) {
    setRoster((r) => r.filter((n) => n.id !== id));
  }

  function clearAll() {
    if (confirm("Clear all NPCs?")) setRoster([]);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify({ roster, ranges }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cpr_npcs_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.roster)) setRoster(data.roster);
        if (data.ranges) setRanges(data.ranges);
      } catch (e) {
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function logRoll(entry) {
    setGlobalLog((prev) => [{ id: crypto.randomUUID(), time: new Date().toLocaleTimeString(), ...entry }, ...prev].slice(0, 50));
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <Dices className="h-6 w-6" />
            <h1 className="text-xl font-bold tracking-tight">Cyberpunk RED — NPC Generator & Dice Roller</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={addNPC} className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 px-3 py-2 hover:bg-slate-800"><Plus className="h-4 w-4"/>Generate NPC</button>
            <button onClick={addEmptyNPC} className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 px-3 py-2 hover:bg-slate-800"><Plus className="h-4 w-4"/>Add Empty</button>
            <button onClick={() => setShowSettings(true)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 px-3 py-2 hover:bg-slate-800"><Settings className="h-4 w-4"/>Settings</button>
            <button onClick={exportJSON} className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 px-3 py-2 hover:bg-slate-800"><Download className="h-4 w-4"/>Export</button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-700 px-3 py-2 hover:bg-slate-800">
              <Upload className="h-4 w-4"/>
              <span>Import</span>
              <input type="file" className="hidden" accept="application/json" onChange={(e) => e.target.files?.[0] && importJSON(e.target.files[0])} />
            </label>
            <button onClick={clearAll} className="inline-flex items-center gap-2 rounded-2xl border border-red-800 px-3 py-2 text-red-300 hover:bg-red-950/40"><Trash2 className="h-4 w-4"/>Clear All</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {roster.map((npc) => (
            <motion.div
              key={npc.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 shadow-lg"
            >
              <div className="flex items-start justify-between gap-4 p-4">
                <div className="w-full">
                  <input
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-lg font-semibold outline-none focus:ring-2 focus:ring-cyan-500"
                    value={npc.name}
                    onChange={(e) =>
                      setRoster((r) => r.map((n) => (n.id === npc.id ? { ...n, name: e.target.value } : n)))
                    }
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-cyan-500"
                      placeholder="Role (Solo, Netrunner, etc.)"
                      value={npc.role}
                      onChange={(e) =>
                        setRoster((r) => r.map((n) => (n.id === npc.id ? { ...n, role: e.target.value } : n)))
                      }
                    />
                    <button onClick={() => rerollNPC(npc.id)} title="Reroll stats" className="rounded-xl border border-slate-700 p-2 hover:bg-slate-800"><RefreshCw className="h-4 w-4"/></button>
                    <button onClick={() => duplicateNPC(npc.id)} title="Duplicate" className="rounded-xl border border-slate-700 p-2 hover:bg-slate-800"><Copy className="h-4 w-4"/></button>
                    <button onClick={() => removeNPC(npc.id)} title="Delete" className="rounded-xl border border-red-800 p-2 text-red-300 hover:bg-red-950/40"><Trash2 className="h-4 w-4"/></button>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4">
                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-900/70">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Stat</th>
                        <th className="px-3 py-2 text-left font-semibold">Value</th>
                        <th className="px-3 py-2 text-left font-semibold">Roll</th>
                      </tr>
                    </thead>
                    <tbody>
                      {STAT_KEYS.map((k) => (
                        <tr key={k} className="odd:bg-slate-950/40">
                          <td className="px-3 py-2 font-medium">{k}</td>
                          <td className="px-3 py-2">
                            <input
                              className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center outline-none focus:ring-2 focus:ring-cyan-500"
                              type="number"
                              value={npc.stats[k]}
                              onChange={(e) =>
                                setRoster((r) => r.map((n) => (n.id === npc.id ? { ...n, stats: { ...n.stats, [k]: Number(e.target.value) } } : n)))
                              }
                            />
                          </td>
                          <td className="px-3 py-2">
                            <RollButton
                              label="d10 + stat"
                              onRoll={() => {
                                const base = critRules ? cyberpunkD10WithCrits() : rollNdX(1, 10);
                                const total = (critRules ? base.total : base.total) + (npc.stats[k] || 0);
                                const txt = critRules
                                  ? `d10(crits): ${formatRolls(base.rolls)} + ${npc.stats[k]} = ${total}`
                                  : `d10: ${base.rolls.join(" ")} + ${npc.stats[k]} = ${total}`;
                                logRoll({ who: npc.name, what: `${k} check`, detail: txt, total });
                              }}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3">
                  <textarea
                    className="min-h-[70px] w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="Notes, gear, skills…"
                    value={npc.notes}
                    onChange={(e) =>
                      setRoster((r) => r.map((n) => (n.id === npc.id ? { ...n, notes: e.target.value } : n)))
                    }
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <QuickRoller onLog={logRoll} who={npc.name} />
                  <QuickRoller onLog={logRoll} who={npc.name} preset="1d6" />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Global log */}
      <section className="mx-auto max-w-6xl p-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40">
          <div className="flex items-center justify-between border-b border-slate-800 p-3">
            <h2 className="text-lg font-semibold">Roll Log</h2>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm opacity-80">
                <input type="checkbox" className="h-4 w-4" checked={critRules} onChange={(e) => setCritRules(e.target.checked)} />
                Use Cyberpunk crits (1/10 chains)
              </label>
              <button onClick={() => setGlobalLog([])} className="rounded-xl border border-slate-700 px-3 py-1 text-sm hover:bg-slate-800">Clear</button>
              <button
                onClick={() => {
                  const text = globalLog
                    .slice()
                    .reverse()
                    .map((g) => `[${g.time}] ${g.who}: ${g.what} → ${g.detail}`)
                    .join("\n");
                  navigator.clipboard.writeText(text);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-1 text-sm hover:bg-slate-800"
              >
                <Copy className="h-4 w-4" /> Copy log
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-auto p-3 text-sm">
            {globalLog.length === 0 ? (
              <p className="opacity-70">No rolls yet. Use the buttons on each NPC or the quick roller.</p>
            ) : (
              <ul className="space-y-1">
                {globalLog.map((g) => (
                  <li key={g.id} className="font-mono">
                    <span className="opacity-60">[{g.time}]</span> <span className="font-semibold">{g.who}</span>: {g.what} → {g.detail}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Settings modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Generator Settings</h3>
                <button onClick={() => setShowSettings(false)} className="rounded-xl border border-slate-700 px-2 py-1 text-sm hover:bg-slate-800">Close</button>
              </div>
              <p className="mb-3 text-sm opacity-80">Adjust the random range for each stat (min–max). Typical mooks 2–8, elites up to 10.</p>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {STAT_KEYS.map((k) => (
                  <div key={k} className="rounded-xl border border-slate-800 p-3">
                    <div className="mb-2 text-sm font-semibold">{k}</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-center outline-none focus:ring-2 focus:ring-cyan-500"
                        value={ranges[k]?.[0] ?? 2}
                        min={1}
                        max={10}
                        onChange={(e) => setRanges((rg) => ({ ...rg, [k]: [Number(e.target.value), rg[k]?.[1] ?? 8] }))}
                      />
                      <span>to</span>
                      <input
                        type="number"
                        className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-center outline-none focus:ring-2 focus:ring-cyan-500"
                        value={ranges[k]?.[1] ?? 8}
                        min={1}
                        max={10}
                        onChange={(e) => setRanges((rg) => ({ ...rg, [k]: [rg[k]?.[0] ?? 2, Number(e.target.value)] }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <button
                  className="rounded-xl border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
                  onClick={() => setRanges(DEFAULT_RANGES)}
                >
                  Reset to defaults
                </button>
                <div className="text-right text-sm opacity-80">Ranges save automatically.</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mx-auto max-w-6xl p-6 text-center text-xs opacity-60">
        Tip: Click a stat's "d10 + stat" to roll with Cyberpunk crit rules. Use Quick Roller for ad‑hoc rolls (e.g. 2d6+3).
      </footer>
    </div>
  );
}

function RollButton({ label, onRoll }) {
  return (
    <button onClick={onRoll} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800">
      <Dice1 className="h-4 w-4" /> {label}
    </button>
  );
}

function parseDice(expr) {
  // returns {n, sides, mod}
  const m = /^\s*(\d*)d(\d+)([+\-]\d+)?\s*$/i.exec(expr);
  if (!m) return null;
  const n = Number(m[1] || 1);
  const sides = Number(m[2]);
  const mod = m[3] ? Number(m[3]) : 0;
  return { n, sides, mod };
}

function QuickRoller({ onLog, who = "(unassigned)", preset = "1d10" }) {
  const [expr, setExpr] = useState(preset);
  const [last, setLast] = useState(null);

  function doRoll() {
    const p = parseDice(expr);
    if (!p) {
      alert("Use format like 1d10, 2d6+3, 4d8-1");
      return;
    }
    const res = rollNdX(p.n, p.sides);
    const total = res.total + p.mod;
    const detail = `${p.n}d${p.sides}: ${res.rolls.join(", ")}${p.mod ? (p.mod > 0 ? ` + ${p.mod}` : ` - ${Math.abs(p.mod)}`) : ""} = ${total}`;
    setLast({ ...p, ...res, total });
    onLog?.({ who, what: `${expr} roll`, detail, total });
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
      <div className="mb-2 text-sm font-semibold">Quick Roller</div>
      <div className="flex items-center gap-2">
        <input
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. 1d10, 2d6+3"
        />
        <button onClick={doRoll} className="rounded-xl border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">Roll</button>
      </div>
      {last && (
        <div className="mt-2 rounded-lg border border-slate-800 bg-slate-950 p-2 text-xs font-mono">
          Last: {last.rolls.join(", ")} → {last.total}
        </div>
      )}
    </div>
  );
}
