import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "efha-games";

const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === "add") { osc.frequency.value = 880; gain.gain.value = 0.08; osc.start(); osc.stop(ctx.currentTime + 0.08); }
    else if (type === "win") { osc.frequency.value = 523; gain.gain.value = 0.1; osc.start(); setTimeout(() => { osc.frequency.value = 659; }, 100); setTimeout(() => { osc.frequency.value = 784; }, 200); osc.stop(ctx.currentTime + 0.35); }
    else if (type === "click") { osc.frequency.value = 600; gain.gain.value = 0.04; osc.start(); osc.stop(ctx.currentTime + 0.04); }
  } catch (e) {}
};

const TILE_COLORS = ["#E63946", "#5B9BD5", "#2A9D8F", "#E9C46A"];
const MAX_ROUNDS = 17;

const OkeyTile = ({ number, color = "#E63946", small = false }) => {
  const size = small ? 28 : 38;
  const fontSize = small ? 14 : 18;
  return (
    <div style={{
      width: size, height: size * 1.35, borderRadius: 6,
      background: "#F5EBCF",
      border: "2px solid #D4C5A0",
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Playfair Display', serif", fontWeight: 800,
      fontSize, color, boxShadow: "2px 3px 6px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.6)",
      userSelect: "none", flexShrink: 0,
    }}>{number}</div>
  );
};

const TileRow = ({ numbers }) => (
  <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
    {numbers.map((n, i) => <OkeyTile key={i} number={n} color={TILE_COLORS[i % 4]} small />)}
  </div>
);

const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
  @keyframes confettiFall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
  input:focus { border-color: #D4A853 !important; }
  input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(240,228,200,0.2); border-radius: 4px; }
`;

const st = {
  app: {
    minHeight: "100vh",
    background: "#0F2832",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    color: "#F0E4C8", maxWidth: 480, margin: "0 auto",
    position: "relative", overflow: "hidden",
  },
  header: {
    padding: "16px 16px 10px", textAlign: "center",
    borderBottom: "1px solid rgba(240,228,200,0.1)",
    position: "sticky", top: 0, zIndex: 10,
    background: "#0F2832",
  },
  title: {
    fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 800,
    color: "#D4A853",
    margin: 0, letterSpacing: 1,
  },
  subtitle: { fontSize: 11, color: "rgba(240,228,200,0.5)", textTransform: "uppercase", letterSpacing: 3, marginTop: 4 },
  btn: (primary) => ({
    padding: "14px 24px", borderRadius: 12,
    border: primary ? "none" : "1.5px solid rgba(240,228,200,0.25)",
    background: primary ? "#D4A853" : "rgba(240,228,200,0.06)",
    color: primary ? "#0B1D26" : "#F0E4C8",
    fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 700,
    cursor: "pointer", transition: "all 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    width: "100%", boxSizing: "border-box",
  }),
  card: {
    background: "rgba(240,228,200,0.05)", borderRadius: 16, padding: 16,
    border: "1px solid rgba(240,228,200,0.08)", backdropFilter: "blur(5px)",
  },
  input: {
    width: "100%", padding: "12px 14px", borderRadius: 10,
    border: "1.5px solid rgba(240,228,200,0.15)",
    background: "rgba(0,0,0,0.25)", color: "#F0E4C8",
    fontFamily: "'DM Sans', sans-serif", fontSize: 15,
    outline: "none", boxSizing: "border-box",
  },
  scoreInput: {
    width: "100%", padding: "8px 4px", borderRadius: 8,
    border: "1.5px solid rgba(240,228,200,0.15)",
    background: "rgba(0,0,0,0.3)", color: "#F0E4C8",
    fontFamily: "'DM Sans', sans-serif", fontSize: 16,
    fontWeight: 700, textAlign: "center", outline: "none", boxSizing: "border-box",
  },
  badge: (color) => ({
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "3px 10px", borderRadius: 20,
    background: `${color}22`, color, fontSize: 11, fontWeight: 700,
  }),
};

const Confetti = () => {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i, left: Math.random() * 100, delay: Math.random() * 2,
    color: TILE_COLORS[i % 4], size: 6 + Math.random() * 8,
  }));
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 999 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: "absolute", left: `${p.left}%`, top: -20,
          width: p.size, height: p.size, borderRadius: p.size > 10 ? "50%" : 2,
          background: p.color, opacity: 0.9,
          animation: `confettiFall 3s ${p.delay}s ease-in forwards`,
        }} />
      ))}
    </div>
  );
};

export default function EfhaApp() {
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState("tek");
  const [names, setNames] = useState(["", "", "", ""]);
  const [teamNames, setTeamNames] = useState(["", ""]);
  const [scores, setScores] = useState([]);
  const [players, setPlayers] = useState([]);
  const [currentGameName, setCurrentGameName] = useState("");
  const [showRoundModal, setShowRoundModal] = useState(false);
  const [roundInputs, setRoundInputs] = useState([]);
  const [editingRound, setEditingRound] = useState(null);
  const [games, setGames] = useState([]);
  const [winner, setWinner] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [activeTab, setActiveTab] = useState("scores");
  const scrollRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setGames(JSON.parse(saved));
    } catch (e) {}
  }, []);

  const saveGames = (g) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(g)); } catch (e) {}
  };

  const goHome = () => { setScreen("home"); setPlayers([]); setScores([]); setWinner(null); setShowConfetti(false); };

  const beginGame = () => {
    let p;
    if (mode === "esli") {
      p = [teamNames[0].trim() || "Takım 1", teamNames[1].trim() || "Takım 2"];
    } else {
      p = names.slice(0, 4).map((n, i) => n.trim() || `Oyuncu ${i + 1}`);
    }
    setPlayers(p);
    setScores([]);
    setCurrentGameName(p.join(" vs "));
    setWinner(null);
    setScreen("game");
    playSound("click");
  };

  const getTotal = (pi, sl = scores) => sl.reduce((sum, r) => sum + (r.entries[pi]?.game || 0) + (r.entries[pi]?.penalty || 0), 0);
  const getGameTotal = (pi, sl = scores) => sl.reduce((sum, r) => sum + (r.entries[pi]?.game || 0), 0);
  const getPenaltyTotal = (pi, sl = scores) => sl.reduce((sum, r) => sum + (r.entries[pi]?.penalty || 0), 0);

  const openRoundModal = () => {
    setRoundInputs(players.map(() => ({ game: "", penalty: "" })));
    setEditingRound(null);
    setShowRoundModal(true);
  };

  const openEditRound = (ri) => {
    setRoundInputs(scores[ri].entries.map(e => ({ game: String(e.game || 0), penalty: String(e.penalty || 0) })));
    setEditingRound(ri);
    setShowRoundModal(true);
  };

  const saveRound = () => {
    const parsed = roundInputs.map(inp => ({
      game: parseInt(inp.game) || 0,
      penalty: parseInt(inp.penalty) || 0,
    }));
    let newScores;
    if (editingRound !== null) {
      newScores = scores.map((r, i) => i === editingRound ? { ...r, entries: parsed } : r);
    } else {
      newScores = [...scores, { round: scores.length + 1, entries: parsed }];
    }
    setScores(newScores);
    setShowRoundModal(false);
    playSound("add");

    if (newScores.length >= MAX_ROUNDS && !winner) {
      const totals = players.map((_, pi) => getTotal(pi, newScores));
      const minScore = Math.min(...totals);
      const winIdx = totals.indexOf(minScore);
      setWinner(players[winIdx]);
      setShowConfetti(true);
      playSound("win");
      const gameData = {
        id: Date.now(), name: currentGameName, mode,
        date: new Date().toLocaleDateString("tr-TR"),
        players: [...players], scores: newScores, winner: players[winIdx],
      };
      const ng = [gameData, ...games];
      setGames(ng);
      saveGames(ng);
    }
    setTimeout(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, 100);
  };

  const deleteRound = (idx) => {
    const ns = scores.filter((_, i) => i !== idx).map((r, i) => ({ ...r, round: i + 1 }));
    setScores(ns);
    if (winner && ns.length < MAX_ROUNDS) { setWinner(null); setShowConfetti(false); }
    playSound("click");
  };

  const finishAndSave = () => {
    if (scores.length === 0) return;
    const totals = players.map((_, pi) => getTotal(pi));
    const minScore = Math.min(...totals);
    const winIdx = totals.indexOf(minScore);
    const gameData = {
      id: Date.now(), name: currentGameName, mode,
      date: new Date().toLocaleDateString("tr-TR"),
      players: [...players], scores: [...scores], winner: players[winIdx],
    };
    const ng = [gameData, ...games];
    setGames(ng);
    saveGames(ng);
    playSound("click");
    goHome();
  };

  const deleteGame = (id) => { const ng = games.filter(g => g.id !== id); setGames(ng); saveGames(ng); };

  const loadGame = (game) => {
    setPlayers(game.players); setScores(game.scores); setCurrentGameName(game.name);
    setMode(game.mode || "tek"); setWinner(game.winner || null); setScreen("game");
  };

  // ==================== HOME ====================
  if (screen === "home") {
    return (
      <div style={st.app}>
        <style>{globalCSS}</style>
        <div style={{ padding: "60px 24px 24px", textAlign: "center" }}>
          <div style={{ marginBottom: 12 }}><TileRow numbers={["E", "F", "H", "A"]} /></div>
          <h1 style={{ ...st.title, fontSize: 46, marginBottom: 2, letterSpacing: 6 }}>EFHA</h1>
          <p style={st.subtitle}>Okey Puan Takip</p>

          <div style={{ marginTop: 40, animation: "fadeUp 0.5s ease" }}>
            <button style={st.btn(true)} onClick={() => { playSound("click"); setScreen("setup"); setMode("tek"); setNames(["","","",""]); setTeamNames(["",""]); }}>
              Yeni Oyun Başlat
            </button>
          </div>

          {games.length > 0 && (
            <div style={{ marginTop: 40, textAlign: "left" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16, color: "rgba(240,228,200,0.6)", fontWeight: 600 }}>Geçmiş Oyunlar</h3>
                <span style={{ fontSize: 12, color: "rgba(240,228,200,0.3)" }}>{games.length} oyun</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {games.map(game => (
                  <div key={game.id} style={{ ...st.card, display: "flex", alignItems: "center", justifyContent: "space-between", animation: "fadeUp 0.3s ease" }}>
                    <div style={{ flex: 1, cursor: "pointer" }} onClick={() => loadGame(game)}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{game.players.join(", ")}</div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, color: "rgba(240,228,200,0.4)" }}>{game.date}</span>
                        <span style={st.badge("#2A9D8F")}>{game.winner}</span>
                        <span style={st.badge("#D4A853")}>{game.mode === "esli" ? "Eşli" : "Tek"}</span>
                        <span style={st.badge("#5B9BD5")}>{game.scores.length} el</span>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); deleteGame(game.id); }} style={{ background: "none", border: "none", color: "rgba(240,228,200,0.25)", cursor: "pointer", fontSize: 18, padding: 8 }}>×</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== SETUP ====================
  if (screen === "setup") {
    return (
      <div style={st.app}>
        <style>{globalCSS}</style>
        <div style={st.header}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={goHome} style={{ background: "none", border: "none", color: "#F0E4C8", fontSize: 24, cursor: "pointer", padding: 4 }}>←</button>
            <h2 style={{ ...st.title, fontSize: 20 }}>Yeni Oyun</h2>
            <div style={{ width: 32 }} />
          </div>
        </div>

        <div style={{ padding: 20, animation: "fadeUp 0.4s ease" }}>
          {/* Mode */}
          <div style={{ ...st.card, marginBottom: 16 }}>
            <label style={{ fontSize: 13, color: "rgba(240,228,200,0.5)", fontWeight: 600, display: "block", marginBottom: 10 }}>Oyun Türü</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[{ key: "tek", label: "Tek", icon: "1", desc: "4 Kişi" }, { key: "esli", label: "Eşli", icon: "2", desc: "2 Takım" }].map(opt => (
                <button key={opt.key} onClick={() => setMode(opt.key)} style={{
                  flex: 1, padding: "16px 8px", borderRadius: 14,
                  border: mode === opt.key ? "2px solid #D4A853" : "1.5px solid rgba(240,228,200,0.12)",
                  background: mode === opt.key ? "rgba(212,168,83,0.15)" : "transparent",
                  color: mode === opt.key ? "#D4A853" : "rgba(240,228,200,0.5)",
                  cursor: "pointer", transition: "all 0.2s", textAlign: "center",
                }}>
                  <div style={{ fontSize: 28, marginBottom: 4 }}>{opt.icon}</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 800 }}>{opt.label}</div>
                  <div style={{ fontSize: 11, marginTop: 2, opacity: 0.7 }}>{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Names */}
          <div style={{ ...st.card, marginBottom: 16 }}>
            <label style={{ fontSize: 13, color: "rgba(240,228,200,0.5)", fontWeight: 600, display: "block", marginBottom: 12 }}>
              {mode === "esli" ? "Takım İsimleri" : "Oyuncu İsimleri"}
            </label>
            {mode === "esli" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[0, 1].map(i => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <OkeyTile number={i + 1} color={TILE_COLORS[i]} small />
                    <input style={st.input} placeholder={`Takım ${i + 1}`} value={teamNames[i]}
                      onChange={(e) => { const t = [...teamNames]; t[i] = e.target.value; setTeamNames(t); }} />
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[0, 1, 2, 3].map(i => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <OkeyTile number={i + 1} color={TILE_COLORS[i]} small />
                    <input style={st.input} placeholder={`Oyuncu ${i + 1}`} value={names[i]}
                      onChange={(e) => { const n = [...names]; n[i] = e.target.value; setNames(n); }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ ...st.card, marginBottom: 24, background: "rgba(212,168,83,0.06)", borderColor: "rgba(212,168,83,0.15)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#D4A853" }}>17 El Oynanacak</div>
                <div style={{ fontSize: 12, color: "rgba(240,228,200,0.5)", marginTop: 2 }}>Her elde oyun puanı ve ceza puanı girilir</div>
              </div>
            </div>
          </div>

          <button style={st.btn(true)} onClick={beginGame}>
            Oyuna Başla
          </button>
        </div>
      </div>
    );
  }

  // ==================== GAME ====================
  if (screen === "game") {
    const totals = players.map((_, pi) => getTotal(pi));
    const gameTotals = players.map((_, pi) => getGameTotal(pi));
    const penaltyTotals = players.map((_, pi) => getPenaltyTotal(pi));
    const sortedIdx = totals.map((_, i) => i).sort((a, b) => totals[a] - totals[b]);
    const leaderIdx = scores.length > 0 ? sortedIdx[0] : -1;
    const roundsLeft = MAX_ROUNDS - scores.length;
    const progress = (scores.length / MAX_ROUNDS) * 100;

    return (
      <div style={st.app}>
        <style>{globalCSS}</style>
        {showConfetti && <Confetti />}

        <div style={st.header}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={goHome} style={{ background: "none", border: "none", color: "#F0E4C8", fontSize: 24, cursor: "pointer", padding: 4 }}>←</button>
            <div>
              <h2 style={{ ...st.title, fontSize: 20, margin: 0 }}>EFHA</h2>
              <p style={{ fontSize: 10, color: "rgba(240,228,200,0.4)", margin: 0, letterSpacing: 2, textTransform: "uppercase" }}>
                {mode === "esli" ? "Eşli" : "Tek"} • {scores.length}/{MAX_ROUNDS} El
              </p>
            </div>
            <button onClick={finishAndSave} style={{ background: "none", border: "none", color: "#D4A853", fontSize: 13, cursor: "pointer", fontWeight: 600, fontFamily: "'DM Sans',sans-serif" }}>Kaydet</button>
          </div>
          <div style={{ marginTop: 8, height: 3, borderRadius: 2, background: "rgba(240,228,200,0.08)" }}>
            <div style={{ height: "100%", borderRadius: 2, width: `${progress}%`, background: "#D4A853", transition: "width 0.4s ease" }} />
          </div>
        </div>

        {/* Winner */}
        {winner && (
          <div style={{
            margin: "12px 16px", padding: "16px 20px", borderRadius: 16,
            background: "rgba(212,168,83,0.12)",
            border: "1.5px solid rgba(212,168,83,0.3)", textAlign: "center", animation: "fadeUp 0.5s ease",
          }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 800, color: "#D4A853" }}>{winner} Kazandı!</div>
            <div style={{ fontSize: 12, color: "rgba(240,228,200,0.5)", marginTop: 4 }}>17 el tamamlandı</div>
          </div>
        )}

        {/* Score Cards */}
        <div style={{ padding: "12px 16px 0", display: "grid", gridTemplateColumns: `repeat(${players.length}, 1fr)`, gap: 8 }}>
          {players.map((p, i) => {
            const isLeader = i === leaderIdx;
            return (
              <div key={i} style={{
                ...st.card, textAlign: "center",
                borderColor: isLeader ? "rgba(212,168,83,0.3)" : "rgba(240,228,200,0.08)",
                background: isLeader ? "rgba(212,168,83,0.08)" : "rgba(240,228,200,0.04)",
                padding: "10px 6px",
              }}>
                {isLeader && <div style={{ fontSize: 12, marginBottom: 2, color: "#D4A853", fontWeight: 800 }}>★</div>}
                <div style={{ fontSize: 12, fontWeight: 700, color: TILE_COLORS[i], marginBottom: 4, wordBreak: "break-word", lineHeight: 1.3 }}>{p}</div>
                <div style={{
                  fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 900,
                  color: isLeader ? "#D4A853" : "#F0E4C8",
                  animation: isLeader ? "pulse 2s infinite" : "none",
                }}>{totals[i]}</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 6 }}>
                  <div style={{ fontSize: 10 }}>
                    <span style={{ color: "rgba(240,228,200,0.4)", marginRight: 2 }}>O:</span>
                    <span style={{ color: "#2A9D8F", fontWeight: 700 }}>{gameTotals[i]}</span>
                  </div>
                  <div style={{ fontSize: 10 }}>
                    <span style={{ color: "rgba(240,228,200,0.4)", marginRight: 2 }}>C:</span>
                    <span style={{ color: "#E63946", fontWeight: 700 }}>{penaltyTotals[i]}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", margin: "12px 16px 0", borderRadius: 10, overflow: "hidden", border: "1px solid rgba(240,228,200,0.08)" }}>
          {[{ key: "scores", label: "El Detayları" }, { key: "table", label: "Genel Tablo" }].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              flex: 1, padding: "10px 0", border: "none", cursor: "pointer",
              background: activeTab === tab.key ? "rgba(212,168,83,0.15)" : "rgba(240,228,200,0.03)",
              color: activeTab === tab.key ? "#D4A853" : "rgba(240,228,200,0.4)",
              fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans',sans-serif",
            }}>{tab.label}</button>
          ))}
        </div>

        {/* Content */}
        <div ref={scrollRef} style={{ padding: "8px 16px", flex: 1, overflowY: "auto", maxHeight: "calc(100vh - 380px)" }}>
          {activeTab === "scores" && (
            <>
              {scores.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "rgba(240,228,200,0.3)" }}>
                  <p style={{ fontSize: 14, margin: 0 }}>İlk eli eklemek için aşağıdaki butona bas</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px" }}>
                    <div style={{ minWidth: 28 }} />
                    <div style={{ flex: 1, display: "grid", gridTemplateColumns: `repeat(${players.length}, 1fr)`, gap: 4 }}>
                      {players.map((p, i) => (
                        <div key={i} style={{ textAlign: "center", fontSize: 9, fontWeight: 600, color: TILE_COLORS[i], opacity: 0.6 }}>
                          {p}
                        </div>
                      ))}
                    </div>
                    <div style={{ width: 52 }} />
                  </div>

                  {scores.map((round, ri) => (
                    <div key={ri} style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "8px 10px", borderRadius: 12,
                      background: "rgba(240,228,200,0.03)", border: "1px solid rgba(240,228,200,0.05)",
                      animation: "fadeUp 0.3s ease",
                    }}>
                      <div style={{
                        minWidth: 28, height: 28, borderRadius: 8,
                        background: "rgba(212,168,83,0.12)", display: "flex",
                        alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 700, color: "#D4A853",
                      }}>{round.round}</div>

                      <div style={{ flex: 1, display: "grid", gridTemplateColumns: `repeat(${players.length}, 1fr)`, gap: 4 }}>
                        {round.entries.map((entry, ei) => {
                          const total = (entry.game || 0) + (entry.penalty || 0);
                          return (
                            <div key={ei} style={{ textAlign: "center" }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: total === 0 ? "#2A9D8F" : "#F0E4C8" }}>
                                {total === 0 ? "—" : total > 0 ? `+${total}` : total}
                              </div>
                              <div style={{ fontSize: 9, color: "rgba(240,228,200,0.35)", marginTop: 1 }}>
                                {entry.game || 0}{entry.penalty ? <span style={{ color: "#E63946" }}>+{entry.penalty}</span> : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: "flex", gap: 2 }}>
                        <button onClick={() => openEditRound(ri)} style={{ background: "none", border: "none", color: "rgba(240,228,200,0.3)", cursor: "pointer", fontSize: 13, padding: 4 }}>düzenle</button>
                        <button onClick={() => deleteRound(ri)} style={{ background: "none", border: "none", color: "rgba(240,228,200,0.2)", cursor: "pointer", fontSize: 13, padding: 4 }}>×</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "table" && (
            <div style={{ overflowX: "auto", marginTop: 4 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr>
                    <th style={{ padding: "8px 6px", textAlign: "left", color: "rgba(240,228,200,0.4)", fontWeight: 600, borderBottom: "1px solid rgba(240,228,200,0.1)" }}>El</th>
                    {players.map((p, i) => (
                      <th key={i} colSpan={1} style={{ padding: "8px 4px", textAlign: "center", color: TILE_COLORS[i], fontWeight: 700, borderBottom: "1px solid rgba(240,228,200,0.1)", fontSize: 11 }}>{p}</th>
                    ))}
                  </tr>
                  <tr>
                    <th style={{ padding: "4px 6px", borderBottom: "1px solid rgba(240,228,200,0.06)" }} />
                    {players.map((_, i) => (
                      <th key={i} style={{ padding: "4px 2px", textAlign: "center", fontSize: 8, color: "rgba(240,228,200,0.3)", borderBottom: "1px solid rgba(240,228,200,0.06)", fontWeight: 600 }}>
                        <span style={{ color: "#2A9D8F" }}>oyun</span>{" / "}<span style={{ color: "#E63946" }}>ceza</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scores.map((round, ri) => (
                    <tr key={ri}>
                      <td style={{ padding: "6px", color: "#D4A853", fontWeight: 700, borderBottom: "1px solid rgba(240,228,200,0.05)" }}>{round.round}</td>
                      {round.entries.map((entry, ei) => (
                        <td key={ei} style={{ padding: "6px 4px", textAlign: "center", borderBottom: "1px solid rgba(240,228,200,0.05)" }}>
                          <span style={{ color: "#2A9D8F", fontWeight: 600 }}>{entry.game || 0}</span>
                          <span style={{ color: "rgba(240,228,200,0.2)", margin: "0 2px" }}>/</span>
                          <span style={{ color: entry.penalty ? "#E63946" : "rgba(240,228,200,0.2)", fontWeight: 600 }}>{entry.penalty || 0}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                  {scores.length > 0 && (
                    <>
                      <tr>
                        <td style={{ padding: "8px 6px", fontWeight: 800, color: "rgba(240,228,200,0.5)", borderTop: "2px solid rgba(240,228,200,0.1)" }}>Oyun</td>
                        {gameTotals.map((t, i) => (
                          <td key={i} style={{ padding: "6px 4px", textAlign: "center", fontWeight: 800, color: "#2A9D8F", borderTop: "2px solid rgba(240,228,200,0.1)" }}>{t}</td>
                        ))}
                      </tr>
                      <tr>
                        <td style={{ padding: "6px", fontWeight: 800, color: "rgba(240,228,200,0.5)" }}>Ceza</td>
                        {penaltyTotals.map((t, i) => (
                          <td key={i} style={{ padding: "6px 4px", textAlign: "center", fontWeight: 800, color: "#E63946" }}>{t}</td>
                        ))}
                      </tr>
                      <tr>
                        <td style={{ padding: "8px 6px", fontWeight: 900, color: "#D4A853", fontSize: 14, fontFamily: "'Playfair Display',serif", borderTop: "2px solid rgba(212,168,83,0.2)" }}>Σ</td>
                        {totals.map((t, i) => (
                          <td key={i} style={{ padding: "8px 4px", textAlign: "center", fontWeight: 900, fontSize: 16, fontFamily: "'Playfair Display',serif", color: i === leaderIdx ? "#D4A853" : "#F0E4C8", borderTop: "2px solid rgba(212,168,83,0.2)" }}>{t}</td>
                        ))}
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Round Button */}
        {!winner && scores.length < MAX_ROUNDS && (
          <div style={{ padding: "12px 16px 24px", position: "sticky", bottom: 0, background: "#0F2832" }}>
            <button style={st.btn(true)} onClick={openRoundModal}>
              <span style={{ fontSize: 18 }}>+</span> El {scores.length + 1} Ekle
              <span style={{ fontSize: 11, opacity: 0.7 }}>({roundsLeft} el kaldı)</span>
            </button>
          </div>
        )}

        {/* Round Modal */}
        {showRoundModal && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)",
            display: "flex", alignItems: "flex-end", justifyContent: "center",
            zIndex: 100, animation: "fadeUp 0.2s ease",
          }} onClick={(e) => { if (e.target === e.currentTarget) setShowRoundModal(false); }}>
            <div style={{
              width: "100%", maxWidth: 480, padding: "24px 20px 32px",
              background: "#0F2832",
              borderRadius: "24px 24px 0 0",
              border: "1px solid rgba(240,228,200,0.1)", borderBottom: "none",
              maxHeight: "85vh", overflowY: "auto",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#D4A853" }}>
                  {editingRound !== null ? `El ${editingRound + 1} Düzenle` : `El ${scores.length + 1}`}
                </h3>
                <button onClick={() => setShowRoundModal(false)} style={{ background: "none", border: "none", color: "rgba(240,228,200,0.4)", fontSize: 22, cursor: "pointer" }}>×</button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, paddingLeft: 42 }}>
                <div style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: 700, color: "#2A9D8F" }}>Oyun Puanı</div>
                <div style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: 700, color: "#E63946" }}>Ceza Puanı</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {players.map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ minWidth: 32 }}>
                      <OkeyTile number={p.charAt(0).toUpperCase()} color={TILE_COLORS[i]} small />
                    </div>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ fontSize: 12, color: "rgba(240,228,200,0.5)", fontWeight: 600 }}>{p}</div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input type="number" inputMode="numeric"
                          style={{ ...st.scoreInput, borderColor: "rgba(42,157,143,0.3)" }}
                          placeholder="0"
                          value={roundInputs[i]?.game || ""}
                          onChange={(e) => { const next = [...roundInputs]; next[i] = { ...next[i], game: e.target.value }; setRoundInputs(next); }}
                        />
                        <input type="number" inputMode="numeric"
                          style={{ ...st.scoreInput, borderColor: "rgba(230,57,70,0.3)" }}
                          placeholder="0"
                          value={roundInputs[i]?.penalty || ""}
                          onChange={(e) => { const next = [...roundInputs]; next[i] = { ...next[i], penalty: e.target.value }; setRoundInputs(next); }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button style={{ ...st.btn(true), marginTop: 20 }} onClick={saveRound}>
                {editingRound !== null ? "Güncelle" : "Ekle"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
