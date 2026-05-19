type Props = {
  onWork: () => void;
  disabled?: boolean;
};

export default function WorkButton({ onWork, disabled }: Props) {
  return (
    <button
      onClick={onWork}
      disabled={disabled}
      className="border-2 border-white px-6 py-2 rounded-lg hover:bg-white hover:text-black transition-colors disabled:opacity-40"
    >
      WORK
    </button>
  );
}
