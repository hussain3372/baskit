'use client'

const sections = [
  { id: 'basket-container', label: 'Choose Baskit container' },
  { id: 'basket-type', label: 'Choose Baskit type' },
  { id: 'basket-size', label: 'Choose Baskit size' },
  { id: 'basket-wrap', label: 'Choose Baskit shape' },
  { id: 'decorate-cover', label: 'Choose Baskit cover' },
  { id: 'decorate-ribbon-style', label: 'Choose ribbon style' },
  { id: 'decorate-fillers', label: 'Choose decorative fillers' },
  { id: 'decorate-basket-color', label: 'Choose Baskit color' },
  { id: 'decorate-cover-color', label: 'Choose Baskit cover color' },
  { id: 'decorate-ribbon-color', label: 'Choose ribbon color' },
  { id: 'decorate-filler-color', label: 'Decorative filler color' },
  { id: 'choose-items', label: 'Choose Baskit items' },
]

export default function SidebarNav({ activeSection }: { activeSection: string }) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <aside className="hidden lg:flex flex-col sticky top-16 self-start mt-4 w-full max-w-[260px] shrink-0">
      {sections.map((s) => (
        <button
          key={s.id}
          onClick={() => scrollTo(s.id)}
          className={`text-left text-[18px] tobia-normal leading-6 p-3 transition-colors ${
            activeSection === s.id
              ? 'text-brand-contrast bg-[#D3556514]'
              : 'text-[#252525CC] hover:text-[#C24452]'
          }`}
        >
          {s.label}
        </button>
      ))}
    </aside>
  )
}