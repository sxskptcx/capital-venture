type Props = {
  data: { name: string; amount: number } | null;
  onClose: () => void;
};

export default function JackpotDialog({ data, onClose }: Props) {
  if (!data) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center font-sans tracking-wide">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />

      <div className="relative bg-gradient-to-b from-[#1e293b] to-[#0f172a] border border-amber-500 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.3)] p-12 w-[600px] text-center text-white transform transition-all">
        <h2 className="text-4xl font-black uppercase text-amber-500 drop-shadow-md mb-2 tracking-widest">
          Jackpot Warning!
        </h2>
        <p className="text-xl font-bold uppercase text-gray-400 mb-8 tracking-wider">
          You triggered the {data.name} tier
        </p>

        <div className="text-7xl font-black drop-shadow-[0_0_25px_rgba(245,158,11,0.8)] text-white mb-10">
          {data.amount.toFixed(2)} VV
        </div>

        <button
          onClick={onClose}
          className="px-12 py-4 text-xl font-black uppercase rounded bg-amber-500 text-amber-950 hover:bg-amber-400 transition-all active:scale-95"
        >
          Claim Reward
        </button>
      </div>
    </div>
  );
}
