export default function CardStepper({ position, total, onPrevious, onNext }) {
  return (
    <nav aria-label="Navegación entre tarjetas" className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onPrevious}
        disabled={position <= 1}
        className="min-h-11 rounded-xl border-2 border-black bg-white px-4 font-bold disabled:opacity-40"
      >
        Anterior
      </button>
      <span className="font-bold tabular-nums">{`${position} / ${total}`}</span>
      <button
        type="button"
        onClick={onNext}
        disabled={position >= total}
        className="min-h-11 rounded-xl border-2 border-black bg-white px-4 font-bold disabled:opacity-40"
      >
        Siguiente
      </button>
    </nav>
  )
}
