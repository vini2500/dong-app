import PopCard from './PopCard.jsx'

export default function ComingSoon({ title }) {
  return (
    <section className="flex flex-col gap-4 px-4 pt-8">
      <PopCard className="p-5">
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="mt-2 text-sm">Esta vista llega en la siguiente fase.</p>
      </PopCard>
    </section>
  )
}
