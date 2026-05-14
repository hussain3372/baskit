'use client'

type BasketContainerOption = {
  id: string
  label: string
  image?: string
}

type BasketSizeOption = {
  id: string
  label: string
  image: string
  sizeCode?: string
  minItems?: number
  maxItems?: number
}

type BasketTypeOption = {
  id: string
  label: string
  image?: string
}

type BasketWrapOption = {
  id: string
  label: string
  image?: string
}

type DecorationState = {
  basketCover: string
  ribbonStyle: string
  decorativeFiller: string
  basketColor: string
  basketCoverColor: string
  ribbonColor: string
  decorativeFillerColor: string
  basketWrapColor: string
  glitterColor: string
}

type PreviewItem = {
  id: string
  name: string
  qty: number
  image_url?: string | null
  category?: string
}

type Props = {
  container?: BasketContainerOption | null
  size?: BasketSizeOption | null
  basketType?: BasketTypeOption | null
  wrap?: BasketWrapOption | null
  decoration: DecorationState
  items: PreviewItem[]
  totalSelectedQty: number
  maxItems?: number
}

type Theme = {
  surface: string
  surfaceAlt: string
  accent: string
  accentSoft: string
  shadow: string
  label: string
  ribbon: string
  cover: string
  filler: string
}

type PlacedItem = PreviewItem & {
  slot: {
    top: string
    left: string
    rotate: number
    scale: number
  }
}

const DEFAULT_THEME: Theme = {
  surface: 'rgba(255, 255, 255, 0.94)',
  surfaceAlt: 'rgba(244, 240, 230, 0.88)',
  accent: '#D35565',
  accentSoft: '#F7D8DC',
  shadow: 'rgba(91, 70, 53, 0.16)',
  label: '#252525',
  ribbon: '#D35565',
  cover: 'rgba(255, 255, 255, 0.32)',
  filler: '#E7C66D',
}

const layoutSlots = [
  { top: '67%', left: '50%', rotate: -2, scale: 1 },
  { top: '71%', left: '34%', rotate: -9, scale: 0.96 },
  { top: '71%', left: '66%', rotate: 8, scale: 0.96 },
  { top: '60%', left: '25%', rotate: -12, scale: 0.9 },
  { top: '58%', left: '50%', rotate: 4, scale: 0.92 },
  { top: '60%', left: '75%', rotate: 10, scale: 0.9 },
  { top: '48%', left: '18%', rotate: -15, scale: 0.84 },
  { top: '46%', left: '41%', rotate: -2, scale: 0.86 },
  { top: '45%', left: '60%', rotate: 11, scale: 0.86 },
  { top: '48%', left: '82%', rotate: 16, scale: 0.82 },
  { top: '36%', left: '34%', rotate: -6, scale: 0.8 },
  { top: '35%', left: '67%', rotate: 7, scale: 0.8 },
]

function getTheme(label?: string): Theme {
  const value = (label || '').toLowerCase()

  if (value.includes('pastel')) {
    return {
      surface: 'rgba(255, 246, 247, 0.98)',
      surfaceAlt: 'rgba(250, 223, 230, 0.92)',
      accent: '#E7A3B3',
      accentSoft: '#F8D7E0',
      shadow: 'rgba(223, 160, 176, 0.22)',
      label: '#3A1D28',
      ribbon: '#DFA0B5',
      cover: 'rgba(255, 226, 234, 0.42)',
      filler: '#EBD2E5',
    }
  }

  if (value.includes('gold') || value.includes('luxury')) {
    return {
      surface: 'rgba(255, 249, 236, 0.98)',
      surfaceAlt: 'rgba(244, 221, 161, 0.92)',
      accent: '#B8892F',
      accentSoft: '#F1DEB3',
      shadow: 'rgba(136, 93, 21, 0.22)',
      label: '#35230E',
      ribbon: '#8D6421',
      cover: 'rgba(248, 230, 183, 0.42)',
      filler: '#D8B16A',
    }
  }

  if (value.includes('neutral') || value.includes('kraft')) {
    return {
      surface: 'rgba(249, 246, 239, 0.98)',
      surfaceAlt: 'rgba(225, 216, 201, 0.92)',
      accent: '#8D7A62',
      accentSoft: '#E4D9CA',
      shadow: 'rgba(93, 82, 67, 0.18)',
      label: '#2E2821',
      ribbon: '#7B6A55',
      cover: 'rgba(234, 226, 214, 0.4)',
      filler: '#C8B79F',
    }
  }

  if (value.includes('festive') || value.includes('red')) {
    return {
      surface: 'rgba(255, 245, 242, 0.98)',
      surfaceAlt: 'rgba(236, 94, 72, 0.9)',
      accent: '#B5222A',
      accentSoft: '#F5C7B7',
      shadow: 'rgba(147, 34, 41, 0.2)',
      label: '#3B120F',
      ribbon: '#9E1F28',
      cover: 'rgba(255, 225, 217, 0.44)',
      filler: '#E8A15B',
    }
  }

  return DEFAULT_THEME
}

function getSizeScale(sizeCode?: string, label?: string) {
  const code = (sizeCode || '').toUpperCase()
  if (code === 'S') return 0.84
  if (code === 'M') return 0.96
  if (code === 'L') return 1.08
  if (code === 'XL') return 1.2

  const value = (label || '').toLowerCase()
  if (value.includes('small')) return 0.84
  if (value.includes('medium')) return 0.96
  if (value.includes('large') && value.includes('x')) return 1.2
  if (value.includes('large')) return 1.08
  return 1
}

function getPlacedItems(items: PreviewItem[]) {
  const expanded = items.flatMap((item) =>
    Array.from({ length: Math.max(1, item.qty) }, (_, index) => ({
      ...item,
      id: `${item.id}-${index}`,
      name: item.name,
      qty: 1,
    }))
  )

  return expanded.map((item, index) => ({
    ...item,
    slot: layoutSlots[index] || layoutSlots[layoutSlots.length - 1],
  }))
}

function RibbonGraphic({ color, style }: { color: string; style: string }) {
  const isTwine = style.toLowerCase().includes('twine')

  if (isTwine) {
    return (
      <div
        className="absolute left-1/2 top-[58%] z-20 h-10 w-[74%] -translate-x-1/2"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
      >
        <div
          className="absolute inset-x-[18%] top-1/2 h-0.5 -translate-y-1/2 rounded-full"
          style={{ background: color, boxShadow: `0 0 0 1px ${color}` }}
        />
        <div
          className="absolute inset-x-[28%] top-[58%] h-0.5 -translate-y-1/2 rounded-full opacity-90"
          style={{ background: color }}
        />
      </div>
    )
  }

  return (
    <div
      className="absolute left-1/2 top-[57%] z-20 h-8 w-[72%] -translate-x-1/2 rounded-full"
      style={{ background: color, opacity: 0.9 }}
    />
  )
}

export default function BasketLivePreview({
  container,
  size,
  basketType,
  wrap,
  decoration,
  items,
  totalSelectedQty,
  maxItems,
}: Props) {
  const theme = getTheme(wrap?.label || basketType?.label || container?.label)
  const scale = getSizeScale(size?.sizeCode, size?.label)
  const placedItems = getPlacedItems(items)
  const visibleItems = placedItems.slice(0, layoutSlots.length)
  const overflowCount = Math.max(0, placedItems.length - visibleItems.length)
  const basketImage = container?.image || size?.image || ''
  const isBasketCoverVisible = decoration.basketCover !== 'none'
  const isDecorated = Boolean(wrap?.label || basketType?.label || decoration.ribbonStyle)
  const progress = typeof maxItems === 'number' && maxItems > 0
    ? Math.min(100, (totalSelectedQty / maxItems) * 100)
    : 0

  return (
    <aside
      className="sticky top-8 flex w-full max-w-[412px] shrink-0 flex-col overflow-hidden border border-white/60 bg-white shadow-[0_24px_64px_rgba(57,58,27,0.08)]"
      style={{ background: `linear-gradient(180deg, ${theme.surface} 0%, ${theme.surfaceAlt} 100%)` }}
    >
      <div className="border-b border-white/55 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6D614D]">Live preview</p>
            <h3 className="mt-1 text-[18px] leading-6 tobia-medium" style={{ color: theme.label }}>
              Your basket composition
            </h3>
          </div>
          {typeof maxItems === 'number' && (
            <div className="rounded-full px-3 py-1 text-[12px] font-medium" style={{ background: theme.accentSoft, color: theme.label }}>
              {totalSelectedQty}/{maxItems}
            </div>
          )}
        </div>

        {typeof maxItems === 'number' && (
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/70">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, background: theme.accent }}
            />
          </div>
        )}
      </div>

      <div className="relative flex min-h-[518px] flex-1 items-center justify-center px-4 py-6">
        <div className="absolute inset-0 opacity-70" style={{ background: 'radial-gradient(circle at top, rgba(255,255,255,0.7), transparent 58%)' }} />

        <div className="relative flex h-[430px] w-full items-center justify-center">
          <div
            className="absolute left-1/2 top-[46%] h-[210px] w-60 -translate-x-1/2 rounded-full blur-2xl"
            style={{ background: theme.shadow, transform: `translateX(-50%) scale(${scale})` }}
          />

          <div
            className="relative flex h-[360px] w-[330px] items-end justify-center"
            style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}
          >
            <div className="absolute inset-x-7 top-8 h-[250px] rounded-[38px] border border-white/60" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0.06))' }} />
            <div className="absolute bottom-10 left-1/2 h-[200px] w-[250px] -translate-x-1/2 rounded-[42px] bg-[radial-gradient(circle_at_50%_25%,rgba(255,255,255,0.5),rgba(255,255,255,0.1)_42%,rgba(0,0,0,0.04)_100%)] shadow-[0_18px_36px_rgba(64,45,28,0.16)]" />

            <div className="absolute bottom-4 left-1/2 z-10 h-[202px] w-[266px] -translate-x-1/2 overflow-hidden rounded-[38px] border border-white/40 bg-[#F5E6D4] shadow-[0_12px_30px_rgba(79,55,34,0.18)]">
              {basketImage ? (
                <img
                  src={basketImage}
                  alt={container?.label || size?.label || 'Basket'}
                  className="absolute inset-0 h-full w-full object-contain object-bottom"
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.7),rgba(255,255,255,0.12)_38%,rgba(0,0,0,0.05)_100%)]" />
              )}
            </div>

            <div className="absolute bottom-[58px] left-1/2 z-30 h-[170px] w-[258px] -translate-x-1/2 overflow-hidden rounded-[28px]">
              {visibleItems.length === 0 ? (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-[28px] border border-dashed border-white/70 bg-white/45 px-6 text-center backdrop-blur-sm">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: theme.accentSoft }}>
                    <span className="text-[22px]" style={{ color: theme.accent }}>+</span>
                  </div>
                  <p className="mt-4 text-[16px] leading-6" style={{ color: theme.label }}>
                    Select items to see them arranged inside the basket.
                  </p>
                </div>
              ) : (
                <div className="absolute inset-0">
                  {visibleItems.map((item, index) => {
                    const imageUnavailable = !item.image_url
                    const initial = item.name.charAt(0).toUpperCase()

                    return (
                      <div
                        key={item.id}
                        className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-300"
                        style={{
                          top: item.slot.top,
                          left: item.slot.left,
                          transform: `translate(-50%, -50%) rotate(${item.slot.rotate}deg) scale(${item.slot.scale})`,
                          zIndex: 40 + index,
                        }}
                      >
                        <div
                          className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_8px_18px_rgba(50,35,20,0.15)]"
                          style={{ boxShadow: `0 10px 20px ${theme.shadow}` }}
                        >
                          {imageUnavailable ? (
                            <span
                              className="flex h-full w-full items-center justify-center text-[18px] font-semibold"
                              style={{ background: theme.accentSoft, color: theme.label }}
                            >
                              {initial}
                            </span>
                          ) : (
                            <img
                              src={item.image_url || ''}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        {item.qty > 1 && (
                          <span
                            className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                            style={{ background: theme.accent }}
                          >
                            {item.qty}
                          </span>
                        )}
                      </div>
                    )
                  })}

                  {overflowCount > 0 && (
                    <div
                      className="absolute bottom-3 right-3 z-60 rounded-full px-3 py-1 text-[11px] font-medium text-white"
                      style={{ background: theme.accent }}
                    >
                      +{overflowCount} more
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="absolute left-1/2 top-6 z-40 w-[220px] -translate-x-1/2 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/75 shadow-sm">
                <span className="text-[20px]" style={{ color: theme.accent }}>✦</span>
              </div>
              <p className="mt-2 text-[14px] leading-5" style={{ color: theme.label }}>
                {wrap?.label || basketType?.label || 'Pick a style to shape the preview.'}
              </p>
            </div>

            {isBasketCoverVisible && (
              <div
                className="absolute bottom-[70px] left-1/2 z-50 h-[142px] w-[212px] -translate-x-1/2 rounded-[30px] border border-white/55 backdrop-blur-sm"
                style={{ background: decoration.basketCoverColor || theme.cover, opacity: 0.82 }}
              >
                <div className="absolute inset-3 rounded-3xl border border-white/40" />
              </div>
            )}

            {isDecorated && (
              <>
                <RibbonGraphic color={decoration.ribbonColor || theme.ribbon} style={decoration.ribbonStyle} />
                <div
                  className="absolute bottom-[98px] left-1/2 z-70 h-8 w-[188px] -translate-x-1/2 rounded-full"
                  style={{ background: decoration.basketWrapColor || theme.ribbon, opacity: 0.22 }}
                />
                <div
                  className="absolute bottom-9 left-1/2 z-35 h-[50px] w-36 -translate-x-1/2 rounded-[22px]"
                  style={{ background: decoration.decorativeFillerColor || theme.filler, opacity: 0.34 }}
                />
              </>
            )}

            {decoration.glitterColor ? (
              <>
                <span className="absolute left-[18%] top-[34%] z-80 h-2 w-2 rounded-full" style={{ background: decoration.glitterColor }} />
                <span className="absolute right-[24%] top-[29%] z-80 h-1.5 w-1.5 rounded-full" style={{ background: decoration.glitterColor }} />
                <span className="absolute left-[70%] top-[40%] z-80 h-1.5 w-1.5 rounded-full" style={{ background: decoration.glitterColor }} />
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="border-t border-white/55 px-5 py-4">
        <div className="flex flex-wrap gap-2 text-[12px] leading-4 text-[#4B4335]">
          <span className="rounded-full bg-white/75 px-3 py-1">{container?.label || 'Container not selected'}</span>
          <span className="rounded-full bg-white/75 px-3 py-1">{size?.label || 'Size not selected'}</span>
          <span className="rounded-full bg-white/75 px-3 py-1">{basketType?.label || 'Type not selected'}</span>
          <span className="rounded-full bg-white/75 px-3 py-1">{wrap?.label || 'Style not selected'}</span>
        </div>
      </div>
    </aside>
  )
}