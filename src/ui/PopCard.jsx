export default function PopCard({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border-2 border-black bg-white shadow-[3px_3px_0_0_#000] ${className}`}
    >
      {children}
    </div>
  )
}
