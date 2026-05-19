import { useState, useEffect, useRef } from "react";
import WorkButton from "./components/WorkButton";
import CoinFlipDialog from "./components/CoinFlipDialog";
import CrashDialog from "./components/CrashDialog";
import JackpotDialog from "./components/JackpotDialog";

function App() {
  const [vv, setVv] = useState<number>(0);
  const [showCoinFlip, setShowCoinFlip] = useState(false);
  const [showCrash, setShowCrash] = useState(false);
  const [gamblingUnlocked, setGamblingUnlocked] = useState(false);
  const [crashUnlocked, setCrashUnlocked] = useState(false);
  const [slotsUnlocked, setSlotsUnlocked] = useState(false);

  const [jackpots, setJackpots] = useState({ greedy: 0, greedier: 0, greediest: 0, lustful: 0, harpagon: 0 });
  const accBetsRef = useRef({ greedy: 0, greedier: 0, greediest: 0, lustful: 0 });
  const [wonJackpot, setWonJackpot] = useState<{name: string, amount: number} | null>(null);

  // Time tracker for Harpagon (every 24h = 86400s)
  const playtimeRef = useRef(0);
  useEffect(() => {
    const timer = setInterval(() => {
      playtimeRef.current += 1;
      if (playtimeRef.current >= 86400) {
        playtimeRef.current = 0;
        setJackpots(prev => {
           if (prev.harpagon > 0) {
             setTimeout(() => {
                setVv(v => Math.round((v + prev.harpagon) * 100) / 100);
                setWonJackpot({ name: 'Harpagon', amount: prev.harpagon });
             }, 0);
           }
           return { ...prev, harpagon: 0 };
        });
      }
    }, 1000); 
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (vv >= 1 && !gamblingUnlocked) {
      setGamblingUnlocked(true);
    }
    if (vv >= 10 && !crashUnlocked) {
      setCrashUnlocked(true);
    }
    if (vv >= 100 && !slotsUnlocked) {
      setSlotsUnlocked(true);
    }
  }, [vv, gamblingUnlocked, crashUnlocked, slotsUnlocked]);

  const addVv = (amount: number) => {
    setVv((prev) => Math.round((prev + amount) * 100) / 100);
  };

  const registerBet = (amount: number) => {
    setJackpots(prev => {
      const addition = (amount * 0.1) / 5;
      const next = {
        greedy: prev.greedy + addition,
        greedier: prev.greedier + addition,
        greediest: prev.greediest + addition,
        lustful: prev.lustful + addition,
        harpagon: prev.harpagon + addition,
      };

      let wonTotal = 0;
      let wonName = "";

      const roll = (tier: keyof typeof accBetsRef.current, threshold: number, chance: number) => {
        accBetsRef.current[tier] += amount;
        while (accBetsRef.current[tier] >= threshold) {
          accBetsRef.current[tier] -= threshold;
          if (Math.random() < chance) {
             wonTotal += next[tier];
             next[tier] = 0;
             if (!wonName) wonName = tier;
          }
        }
      };

      roll('greedy', 100, 0.01); // 100% chance for greedy
      roll('greedier', 1000, 0.01);
      roll('greediest', 10000, 0.01);
      roll('lustful', 1000000, 0.01);

      if (wonTotal > 0) {
         setTimeout(() => {
           setVv(v => Math.round((v + wonTotal) * 100) / 100);
           setWonJackpot({ name: wonName, amount: wonTotal });
         }, 0);
      }

      return next;
    });
  };

  const handleWork = () => addVv(1);

  const handleGameResult = (delta: number) => {
    if (delta < 0) {
      registerBet(Math.abs(delta));
    }
    setVv((s) => Math.round((s + delta) * 100) / 100);
  };

  return (
    // h-screen makes it fill the window. grid-cols and grid-rows define the sections.
    <div className="grid h-screen w-screen grid-cols-[200px_1fr_250px] grid-rows-[50px_1fr_300px] bg-[#050914] text-white border border-gray-800">
      {/* 1. TOP TICKER - Spans all 3 columns */}
      <div className="col-span-3 border-b border-[#1e293b] flex items-center bg-[#050510] text-sm overflow-hidden whitespace-nowrap">
        <div className="animate-marquee font-mono text-amber-500 font-bold uppercase tracking-widest flex gap-12 pr-12">
          <span>GREEDY: {jackpots.greedy.toFixed(4)}VV </span>
          <span>GREEDIER: {jackpots.greedier.toFixed(4)}VV </span>
          <span>GREEDIEST: {jackpots.greediest.toFixed(4)}VV </span>
          <span>LUSTFUL: {jackpots.lustful.toFixed(4)}VV </span>
          <span>HARPAGON: {jackpots.harpagon.toFixed(4)}VV </span>
        </div>
      </div>

      {/* 2. LEFT SIDEBAR */}
      <div className="border-r border-[#1e293b] p-4 text-xs">
      </div>

      {/* 3. CENTER HERO AREA */}
      <div className="flex flex-col items-center justify-center gap-4 bg-transparent">
        <div className="flex items-center gap-4">
          <h1 className="text-6xl font-black">{vv.toFixed(2)} VV</h1>
          <WorkButton onWork={handleWork} />
        </div>
      </div>

      {/* 4. RIGHT SIDEBAR */}
      <div className="border-l border-[#1e293b] p-4 text-xs">
        {/* Empty for later systems */}
      </div>

      {/* BOTTOM SECTIONS - Spans all 3 columns */}
      <div className="col-span-3 grid grid-cols-2 border-t border-[#1e293b] bg-[#0b0f19]">
        <div className="border-r border-[#1e293b] p-4">
          {!gamblingUnlocked && <div className="text-gray-500">place for current functions...</div>}
          <div className="flex gap-4">
            {gamblingUnlocked && (
              <button 
                onClick={() => setShowCoinFlip(true)} 
                className="px-6 py-2 bg-zinc-800 border border-zinc-700 font-bold text-gray-300 rounded hover:bg-zinc-700 hover:text-white transition-colors uppercase text-sm"
              >
                Coinflip
              </button>
            )}
            {crashUnlocked && (
              <button 
                onClick={() => setShowCrash(true)} 
                className="px-6 py-2 bg-zinc-800 border border-zinc-700 font-bold text-gray-300 rounded hover:bg-zinc-700 hover:text-white transition-colors uppercase text-sm"
              >
                Crash
              </button>
            )}
          </div>
        </div>
        <div className="p-4 flex gap-4 items-start">
          {gamblingUnlocked && (
            <button className="px-6 py-2 bg-zinc-800 border border-zinc-700 font-bold text-gray-300 rounded hover:bg-zinc-700 hover:text-white transition-colors uppercase text-sm">
              Casual
            </button>
          )}
          {slotsUnlocked && (
            <button className="px-6 py-2 bg-zinc-800 border border-zinc-700 font-bold text-gray-300 rounded hover:bg-zinc-700 hover:text-white transition-colors uppercase text-sm">
              Slots
            </button>
          )}
        </div>
      </div>

      <CoinFlipDialog
        open={showCoinFlip}
        onClose={() => setShowCoinFlip(false)}
        onResult={handleGameResult}
        balance={vv}
      />

      <CrashDialog
        open={showCrash}
        onClose={() => setShowCrash(false)}
        onResult={handleGameResult}
        balance={vv}
      />

      <JackpotDialog 
        data={wonJackpot} 
        onClose={() => setWonJackpot(null)} 
      />
    </div>
  );
}

export default App;