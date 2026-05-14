'use client'

const sections = [
  { id: 'bouqet-type', label: 'Choose bouquet type' },
  { id: 'bouqet-size', label: 'Choose bouquet size' },
  { id: 'bouqet-wrap', label: 'Choose bouquet wrap style' },
  { id: 'decorate-ribbon-style', label: 'Choose ribbon style' },
  { id: 'decorate-wrap-color', label: 'Choose bouquet wrap color' },
  { id: 'decorate-ribbon-color', label: 'Choose ribbon color' },
  { id: 'decorate-glitter-color', label: 'Choose glitter color' },
  { id: 'choose-flowers', label: 'Choose bouquet items' },
]

export default function Sidebar({ activeSection }: { activeSection: string }) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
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