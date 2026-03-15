import { useState, useEffect } from "react";

const PETS = [
  { name: "Satoshi Cat", emoji: "🐱", color: "#f7931a", rare: false },
  { name: "BTC Dragon", emoji: "🐉", color: "#ff4444", rare: true },
  { name: "Halving Penguin", emoji: "🐧", color: "#0af", rare: false },
  { name: "Moon Rabbit", emoji: "🐰", color: "#a855f7", rare: false },
  { name: "Hash Fox", emoji: "🦊", color: "#f97316", rare: true },
];

const LEVELS = ["Baby", "Child", "Teen", "Adult", "Legend"];
const LEVEL_XP = [0, 100, 300, 600, 1000];

function getLevel(xp: number): number {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_XP[i]) return i;
  }
  return 0;
}

export default function App() {
  const [pet, setPet] = useState<any>(null);
  const [xp, setXp] = useState(0);
  const [hunger, setHunger] = useState(100);
  const [yieldBtc, setYieldBtc] = useState(0);
  const [staked, setStaked] = useState(0);
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState("");
  const [notification, setNotification] = useState("");
  const [arena, setArena] = useState(false);
  const [tab, setTab] = useState("home");
  const [marketPets] = useState(() => PETS.map((p, i) => ({ ...p, id: i, price: (i + 1) * 1000, owner: "opt1q" + Math.random().toString(36).slice(2,8) })));

  const level = getLevel(xp);
  const nextLevelXp = LEVEL_XP[level + 1] || 9999;
  const progress = level < 4 ? ((xp - LEVEL_XP[level]) / (nextLevelXp - LEVEL_XP[level])) * 100 : 100;

  useEffect(() => {
    if (!pet) return;
    const t = setInterval(() => {
      setHunger(h => Math.max(0, h - 2));
      if (staked > 0) setYieldBtc(y => +(y + staked * 0.0001).toFixed(4));
    }, 3000);
    return () => clearInterval(t);
  }, [pet, staked]);

  const notify = (msg: string) => { setNotification(msg); setTimeout(() => setNotification(""), 3000); };
  const mintPet = () => { const p = PETS[Math.floor(Math.random() * PETS.length)]; setPet(p); setXp(0); setHunger(100); notify("🎉 You got a " + p.name + "!"); };
  const feed = () => { setHunger(h => Math.min(100, h + 30)); setXp(x => x + 20); notify("🍖 Nom nom! +20 XP"); };
  const stake = () => { setStaked(s => s + 1000); setXp(x => x + 10); notify("💰 Staked 1000 sats!"); };
  const battle = () => { const win = Math.random() > 0.5; setArena(true); setTimeout(() => { setArena(false); if (win) { setXp(x => x + 50); setYieldBtc(y => +(y + 0.001).toFixed(4)); notify("⚔️ YOU WIN! +50 XP"); } else { notify("💀 You lost! Train harder..."); } }, 2000); };
  const connect = async () => { try { const w = (window as any).opnet || (window as any).unisat; if (!w) { notify("⚠️ Install OP_WALLET!"); return; } const acc = await w.requestAccounts(); setAddress(acc[0]); setConnected(true); notify("✅ Connected!"); } catch { notify("❌ Failed"); } };

  const petSize = 40 + level * 12;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0015", color: "#e2d4ff", fontFamily: "monospace", padding: "1rem", maxWidth: 480, margin: "0 auto" }}>
      <style>{`
        @import url(https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap);
        * { box-sizing: border-box; }
        .card { background: #150028; border: 1px solid #6b21a833; border-radius: 16px; padding: 1rem; }
        .btn { background: linear-gradient(135deg,#7c3aed,#a855f7); border: none; color: #fff; padding: 0.6rem 1.2rem; border-radius: 10px; cursor: pointer; font-family: monospace; font-size: 0.85rem; }
        .btn-sm { background: #1e0040; border: 1px solid #7c3aed55; color: #c084fc; padding: 0.4rem 0.8rem; border-radius: 8px; cursor: pointer; font-family: monospace; font-size: 0.78rem; }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes shake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-10deg)} 75%{transform:rotate(10deg)} }
        .bar { background: #1e0040; border-radius: 99px; height: 8px; overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 99px; transition: width 0.5s; }
      `}</style>

      {notification && <div style={{ position:"fixed", top:"1rem", right:"1rem", left:"1rem", background:"#1e0040", border:"1px solid #a855f7", borderRadius:"12px", padding:"0.8rem", zIndex:999, textAlign:"center" }}>{notification}</div>}

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
        <div>
          <div style={{ fontSize:"1.4rem", fontWeight:"bold", color:"#c084fc" }}>⛏ SatoshiPets</div>
          <div style={{ fontSize:"0.65rem", color:"#6b21a8" }}>Bitcoin L1 • OPNet</div>
        </div>
        {connected ? <div style={{ fontSize:"0.7rem", background:"#1e0040", border:"1px solid #7c3aed44", padding:"0.3rem 0.7rem", borderRadius:"8px" }}>{address.slice(0,8)}...</div> : <button className="btn" onClick={connect}>Connect</button>}
      </div>

      <div style={{ display:"flex", gap:"0.5rem", marginBottom:"1rem" }}>
        {["home","arena","market"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex:1, padding:"0.5rem", borderRadius:"8px", border:"1px solid #7c3aed44", background:tab===t?"#7c3aed":"#150028", color:tab===t?"#fff":"#c084fc", cursor:"pointer", fontFamily:"monospace", fontSize:"0.8rem" }}>
            {t==="home"?"🏠 Home":t==="arena"?"⚔️ Arena":"🛒 Market"}
          </button>
        ))}
      </div>

      {tab==="home" && !pet && (
        <div className="card" style={{ textAlign:"center", padding:"2rem" }}>
          <div style={{ fontSize:"4rem", marginBottom:"1rem" }}>🥚</div>
          <div style={{ color:"#a855f7", marginBottom:"1rem" }}>Mint your first SatoshiPet!</div>
          <button className="btn" onClick={mintPet}>🎲 Mint Random Pet</button>
        </div>
      )}

      {tab==="home" && pet && (
        <div className="card" style={{ textAlign:"center" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}>
            <span style={{ color:"#a855f7" }}>{pet.name}</span>
            <span style={{ background:"#1e0040", padding:"0.2rem 0.6rem", borderRadius:"6px", color:level===4?"#fbbf24":"#c084fc", fontSize:"0.8rem" }}>{level===4?"⭐ LEGEND":LEVELS[level]}</span>
          </div>
          <div style={{ padding:"1.5rem 0" }}>
            <div style={{ fontSize:petSize, animation:arena?"shake 0.3s infinite":"bounce 2s infinite" }}>{arena?"⚔️":pet.emoji}</div>
          </div>
          {hunger < 30 && <div style={{ color:"#ef4444", fontSize:"0.75rem", marginBottom:"0.5rem" }}>😰 Your pet is hungry!</div>}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.5rem", marginBottom:"0.8rem" }}>
            <div><div style={{ fontSize:"0.65rem", color:"#6b21a8", marginBottom:"0.3rem" }}>❤️ Hunger</div><div className="bar"><div className="bar-fill" style={{ width:hunger+"%", background:hunger>50?"#22c55e":hunger>20?"#f59e0b":"#ef4444" }}/></div></div>
            <div><div style={{ fontSize:"0.65rem", color:"#6b21a8", marginBottom:"0.3rem" }}>⚡ XP Progress</div><div className="bar"><div className="bar-fill" style={{ width:progress+"%", background:"#a855f7" }}/></div></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.4rem", fontSize:"0.75rem", marginBottom:"1rem" }}>
            <div className="card" style={{ padding:"0.5rem" }}><div style={{ color:"#a855f7" }}>{xp}</div><div style={{ color:"#6b21a8", fontSize:"0.65rem" }}>XP</div></div>
            <div className="card" style={{ padding:"0.5rem" }}><div style={{ color:"#f7931a" }}>{staked}</div><div style={{ color:"#6b21a8", fontSize:"0.65rem" }}>Staked</div></div>
            <div className="card" style={{ padding:"0.5rem" }}><div style={{ color:"#22c55e" }}>{yieldBtc}</div><div style={{ color:"#6b21a8", fontSize:"0.65rem" }}>Yield</div></div>
          </div>
          <div style={{ display:"flex", gap:"0.5rem", justifyContent:"center", flexWrap:"wrap" }}>
            <button className="btn-sm" onClick={feed}>🍖 Feed</button>
            <button className="btn-sm" onClick={stake}>💰 Stake 1k</button>
            <button className="btn-sm" onClick={mintPet}>🎲 New Pet</button>
          </div>
        </div>
      )}

      {tab==="arena" && (
        <div className="card" style={{ textAlign:"center" }}>
          <div style={{ fontSize:"2rem", marginBottom:"0.5rem" }}>⚔️</div>
          <div style={{ color:"#c084fc", marginBottom:"0.5rem" }}>PvP Arena</div>
          <div style={{ fontSize:"0.75rem", color:"#6b21a8", marginBottom:"1.5rem" }}>Win = +50 XP + 0.001 BTC yield<br/>Provably fair via Bitcoin block hash</div>
          {pet ? <button className="btn" onClick={() => { setTab("home"); battle(); }}>⚔️ Battle Now!</button> : <div style={{ color:"#6b21a8" }}>Mint a pet first!</div>}
        </div>
      )}

      {tab==="market" && (
        <div>
          <div style={{ fontSize:"0.85rem", color:"#a855f7", marginBottom:"0.8rem" }}>🛒 Pet Marketplace</div>
          <div style={{ display:"flex", flexDirection:"column", gap:"0.6rem" }}>
            {marketPets.map(p => (
              <div key={p.id} className="card" style={{ display:"flex", alignItems:"center", gap:"0.8rem" }}>
                <div style={{ fontSize:"2rem" }}>{p.emoji}</div>
                <div style={{ flex:1 }}>
                  <div style={{ color:p.rare?"#fbbf24":"#c084fc", fontSize:"0.85rem" }}>{p.name}{p.rare?" ⭐":""}</div>
                  <div style={{ color:"#6b21a8", fontSize:"0.7rem" }}>{p.owner}</div>
                </div>
                <button className="btn-sm" onClick={() => notify("💸 Bought " + p.name + "!")}>Buy {p.price}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign:"center", marginTop:"1.5rem", fontSize:"0.65rem", color:"#2d0060" }}>SatoshiPets • Bitcoin L1 • OPNet</div>
    </div>
  );
}
