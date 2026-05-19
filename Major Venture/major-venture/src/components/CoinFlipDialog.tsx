import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onResult: (delta: number) => void; // net change to balance
  balance: number;
};

const SIDE_CHANCE = 0.0001; // 0.01%
const HEADS_MULT = 1.99;
const TAILS_MULT = 1.99;
const SIDE_MULT = 100;

export default function CoinFlipDialog({ open, onClose, onResult, balance }: Props) {
  const BET = 1; // fixed bet amount
  const [guess, setGuess] = useState<"heads" | "tails" | "side">("heads");
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [showResultFace, setShowResultFace] = useState<"heads" | "tails" | "side" | null>(null);

  useEffect(() => {
    if (!open) {
      setFlipping(false);
      setResult(null);
      setShowResultFace(null);
    }
  }, [open]);

  const performFlip = async () => {
    if (flipping) return;

    if (balance < BET) {
      setResult("Insufficient funds");
      return;
    }

    // Deduct stake immediately (fixed 1 VV)
    onResult(-BET);

    setFlipping(true);
    setResult(null);
    setShowResultFace(null);

    // Animate for ~2 seconds
    await new Promise((r) => setTimeout(r, 2000));

    // Determine outcome
    const r = Math.random();
    let outcome: "heads" | "tails" | "side";
    if (r < SIDE_CHANCE) outcome = "side";
    else {
      const half = (1 - SIDE_CHANCE) / 2;
      outcome = r < SIDE_CHANCE + half ? "heads" : "tails";
    }

    setShowResultFace(outcome);

    // Calculate payout (based on fixed BET)
    let payout = 0;
    if (outcome === "side") payout = BET * SIDE_MULT;
    else if (outcome === "heads") payout = BET * HEADS_MULT;
    else payout = BET * TAILS_MULT;

    const won = guess === outcome;
    if (won) {
      onResult(payout);
      setResult(`You won! ${outcome.toUpperCase()} pays ${payout.toFixed(2)} VV`);
    } else {
      setResult(`You lost. Result: ${outcome.toUpperCase()}`);
    }

    setFlipping(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div className="relative bg-zinc-900 border border-gray-700 rounded-lg p-6 w-[420px] text-center text-white">
        <h3 className="text-lg font-semibold mb-2">Coin Flip</h3>
        <div className="text-sm text-gray-400 mb-4">Guess heads, tails, or the very rare side (0.01%)</div>

        <div className="flex items-center justify-center gap-6 mb-4">
          <div className="flex flex-col items-center">
            <div className="text-xs text-gray-400">Bet</div>
            <div className="text-sm">{BET} VV (fixed)</div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setGuess("heads")}
              className={`px-3 py-1 rounded ${guess === "heads" ? "bg-green-600" : "border border-gray-600"}`}
              disabled={flipping}
            >
              Heads
            </button>
            <button
              onClick={() => setGuess("tails")}
              className={`px-3 py-1 rounded ${guess === "tails" ? "bg-green-600" : "border border-gray-600"}`}
              disabled={flipping}
            >
              Tails
            </button>
            <button
              onClick={() => setGuess("side")}
              className={`px-3 py-1 rounded ${guess === "side" ? "bg-amber-600" : "border border-gray-600"}`}
              disabled={flipping}
            >
              Side
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center mb-4">
          <Coin face={showResultFace} flipping={flipping} />
        </div>

        <div className="mb-3 text-sm text-gray-300">{result}</div>

        <div className="flex justify-between">
          <button onClick={onClose} className="px-3 py-2 border rounded" disabled={flipping}>
            Close
          </button>
          <button onClick={performFlip} className="px-4 py-2 bg-blue-600 rounded" disabled={flipping}>
            {flipping ? "Flipping..." : "Flip"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Coin({ face, flipping }: { face: "heads" | "tails" | "side" | null; flipping: boolean }) {
  // Simple coin visual. When flipping, animate rotation.
  return (
    <div className="w-40 h-40 flex items-center justify-center">
      <div
        className={`relative w-28 h-28 rounded-full flex items-center justify-center text-2xl font-bold text-black bg-yellow-300 shadow-lg ${
          flipping ? "animate-coinflip" : ""
        }`}
        style={{
          perspective: 800,
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {face === null ? (
            <div className="text-gray-700">? ?</div>
          ) : face === "side" ? (
            <div className="text-sm text-gray-800">SIDE</div>
          ) : face === "heads" ? (
            <div className="text-4xl">H</div>
          ) : (
            <div className="text-4xl">T</div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes coinflip {
          0% { transform: rotateX(0) rotateY(0); }
          25% { transform: rotateX(540deg) rotateY(180deg); }
          50% { transform: rotateX(1080deg) rotateY(360deg); }
          75% { transform: rotateX(1620deg) rotateY(540deg); }
          100% { transform: rotateX(1800deg) rotateY(720deg); }
        }
        .animate-coinflip {
          animation: coinflip 2s cubic-bezier(.2,.8,.2,1);
        }
      `}</style>
    </div>
  );
}
