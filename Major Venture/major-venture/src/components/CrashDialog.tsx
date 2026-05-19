import { useEffect, useState, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onResult: (delta: number) => void;
  balance: number;
};

type HistoryItem = {
  mult: number;
  won: boolean;
};

export default function CrashDialog({ open, onClose, onResult, balance }: Props) {
  const BET = 5;
  const [gameState, setGameState] = useState<"idle" | "playing" | "crashed">("idle");
  const [multiplier, setMultiplier] = useState(1.0);
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [payout, setPayout] = useState(0);

  const crashPointRef = useRef(1.0);
  const startTimeRef = useRef(0);
  const reqRef = useRef<number | null>(null);
  const hasCashedOutRef = useRef(false);

  useEffect(() => {
    if (!open) {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
      resetGame();
    }
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [open]);

  const resetGame = () => {
    setGameState("idle");
    setMultiplier(1.0);
    setHasCashedOut(false);
    hasCashedOutRef.current = false;
    setError(null);
    setPayout(0);
  };

  const startGame = () => {
    if (balance < BET) {
      setError("Insufficient funds (requires 5 VV)");
      return;
    }
    
    setError(null);
    onResult(-BET); // Deduct bet immediately

    // Generate crash point (house edge ~3% instant crash, otherwise typical distribution)
    const r = Math.random();
    crashPointRef.current = r < 0.03 ? 1.0 : 0.99 / r;

    setGameState("playing");
    setHasCashedOut(false);
    hasCashedOutRef.current = false;
    setMultiplier(1.0);
    setPayout(0);
    
    startTimeRef.current = performance.now();
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    reqRef.current = requestAnimationFrame(update);
  };

  const handleCashout = () => {
    // We bind directly to this handler
    if (gameState !== "playing" || hasCashedOut) return;
    
    setHasCashedOut(true);
    hasCashedOutRef.current = true;
    setPayout(BET * multiplier);
    onResult(BET * multiplier);
  };

  const update = (time: number) => {
    const elapsed = time - startTimeRef.current;
    
    // Scale curve slowly at first, accelerating over time
    const currentMult = Math.pow(Math.E, 0.00006 * elapsed);

    if (currentMult >= crashPointRef.current) {
      // Round ends
      setMultiplier(crashPointRef.current);
      setGameState("crashed");
      setHistory(prev => [{ mult: crashPointRef.current, won: hasCashedOutRef.current }, ...prev].slice(0, 7));
    } else {
      setMultiplier(currentMult);
      reqRef.current = requestAnimationFrame(update);
    }
  };

  if (!open) return null;

  const isPlaying = gameState === "playing";
  const isCrashed = gameState === "crashed";

  // Calculate Stake curve points mapping the current multiplier strictly
  const generateGraph = () => {
    if (gameState === "idle") return { path: "", tipX: 0, tipY: 100 };
    
    const elapsed = isPlaying || isCrashed ? performance.now() - startTimeRef.current : 0;
    
    // Scale X-axis up strictly to time (view bounds minimum 10s)
    const viewTime = Math.max(10000, elapsed);
    // Base max multiplier view on 2x, scaling up as needed
    const viewMult = Math.max(2.0, multiplier);
    
    const segments = 40;
    const points = [];
    let tipX = 0, tipY = 100;
    
    for (let i = 0; i <= segments; i++) {
      const pct = i / segments;
      const t = pct * elapsed;
      const m = Math.pow(Math.E, 0.00006 * t);
      
      const x = (t / viewTime) * 100;
      const yPercent = (m - 1) / (viewMult - 1); // 0.0 to 1.0 depending on current scale
      const y = 100 - (yPercent * 100);
      
      points.push(`${x},${y}`);
      if (i === segments) {
        tipX = x;
        tipY = y;
      }
    }
    return { path: points.join(" "), tipX, tipY };
  };
  const { path: pathData, tipX, tipY } = generateGraph();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center font-sans tracking-wide">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isPlaying && onClose()} />

      <div className="relative bg-[#0f172a] border border-[#1e293b] rounded-xl shadow-2xl p-6 w-[550px] text-white">
        
        {/* Header & History */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-200">Crash</h3>
          <div className="flex gap-2 text-xs font-bold w-1/2 justify-end overflow-hidden">
            {history.map((h, i) => (
              <span key={i} className={`px-2 py-1 rounded ${h.won ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-500'}`}>
                {h.mult.toFixed(2)}x
              </span>
            ))}
          </div>
        </div>

        {/* Graph Area */}
        <div className="relative w-full h-64 bg-[#0b0f19] rounded-lg border border-[#1e293b] flex flex-col items-center justify-center mb-6 overflow-hidden">
          {/* Main Huge Number */}
          <div className="z-10 flex flex-col items-center">
             <div className={`text-6xl font-black drop-shadow-lg transition-colors duration-100 ${
               isCrashed ? 'text-red-500' : (hasCashedOut ? 'text-green-500' : 'text-white')
             }`}>
               {multiplier.toFixed(2)}x
             </div>
             {hasCashedOut && !isCrashed && (
                <div className="text-green-400 font-bold mt-2 animate-pulse text-lg">
                  Cashed out {payout.toFixed(2)} VV!
                </div>
             )}
             {isCrashed && (
                <div className="text-red-500 font-bold mt-2 text-lg">
                  Crashed!
                </div>
             )}
          </div>

          {/* SVG Graph Drawing */}
          {gameState !== "idle" && (
            <svg 
              className="absolute bottom-0 left-0 w-full h-full pointer-events-none" 
              viewBox="0 0 100 100" 
              preserveAspectRatio="none"
            >
              <polygon
                points={`0,100 ${pathData} ${tipX},100`}
                fill={isCrashed ? "rgba(239, 68, 68, 0.1)" : "rgba(245, 158, 11, 0.5)"}
              />
              <polyline
                points={pathData}
                fill="none"
                stroke={isCrashed ? "#ef4444" : "#ffffff"}
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                className={isCrashed ? "opacity-30" : "opacity-100"}
              />
              <circle
                cx={tipX}
                cy={tipY}
                r="3"
                fill={isCrashed ? "#ef4444" : "#ffffff"}
                vectorEffect="non-scaling-stroke"
                className={isCrashed ? "opacity-30" : "opacity-100"}
              />
            </svg>
          )}
        </div>

        {/* Error messaging */}
        <div className="h-6 flex items-center justify-center mb-2">
            {error && <p className="text-red-400 font-semibold text-sm">{error}</p>}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center gap-4 bg-[#1e293b] p-3 rounded-lg">
          <button 
            onClick={onClose} 
            className="px-6 py-3 font-semibold text-gray-400 hover:text-white transition-colors"
            disabled={isPlaying}
          >
            Close
          </button>
          
          {isPlaying && !hasCashedOut ? (
            <button
              onClick={handleCashout}
              className="flex-1 py-4 font-black uppercase text-lg rounded bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all active:scale-95"
            >
              Cash Out {(BET * multiplier).toFixed(2)}
            </button>
          ) : (
            <button
              onClick={startGame}
              disabled={isPlaying}
              className={`flex-1 py-4 font-black uppercase text-lg rounded transition-all active:scale-95 ${
                isPlaying ? 'bg-[#0f172a] text-gray-600' : 'bg-green-500 hover:bg-green-400 text-green-950 shadow-[0_0_15px_rgba(34,197,94,0.3)]'
              }`}
            >
              {isPlaying ? 'Wait for round...' : 'Bet 5 VV'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
