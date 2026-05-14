'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import Breadcrumb from '@/components/get-a-qoute/Breadcrumb'
import Sidebar from '@/components/bouqets-customization/Sidebar'
import BouqetsSize from '@/components/bouqets-customization/BouqetsSize'
import BouqetsWrap from '@/components/bouqets-customization/BouqetsWrap'
import ChooseFlowers from '@/components/bouqets-customization/ChooseFlowers'
import DecorateBouqets from '@/components/bouqets-customization/DecorateBouqets'
import BouqetsType from '@/components/bouqets-customization/BouqetsType'
import Button from '@/components/ui/button/Button'
import { prefetchCustomizationAPIs } from '@/api/core/prefetch'
import {
    useCatalogItems,
    useProductSizes,
    useProductStyles,
    useProductSubTypes,
    useProductTypes,
} from '@/hooks/useCustomizationData'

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

const EMPTY_LIST: never[] = []

type BouqetTypeOption = {
    id: string
    label: string
    image?: string
}

type BouqetWrapOption = {
    id: string
    label: string
    image?: string
}

type BouqetSizeOption = {
    id: string
    label: string
    image: string
    sizeCode?: string
    minItems?: number
    maxItems?: number
}

type FlowerItemOption = {
    id: string
    name: string
    price?: string | number
    category: string
    image_url?: string | null
}

type CatalogItemLike = {
    id?: string
    name?: string
    price?: string | number
    type?: string
    image_url?: string | null
}

type Decoration = {
    ribbonStyle: string
    bouquetWrapColor: string
    ribbonColor: string
    glitterColor: string
}

const extractList = <T,>(payload: unknown): T[] => {
    if (Array.isArray(payload)) return payload as T[]

    if (payload && typeof payload === 'object') {
        const obj = payload as { data?: unknown }
        if (Array.isArray(obj.data)) return obj.data as T[]

        if (obj.data && typeof obj.data === 'object') {
            const nested = obj.data as { data?: unknown }
            if (Array.isArray(nested.data)) return nested.data as T[]
        }
    }

    return []
}

const extractGroupedList = <T extends { type?: string }>(payload: unknown): Array<T & { category: string }> => {
    if (!payload || typeof payload !== 'object') return []

    const grouped = (payload as { grouped?: unknown }).grouped
    if (!grouped || typeof grouped !== 'object') return []

    const result: Array<T & { category: string }> = []
    Object.entries(grouped as Record<string, unknown>).forEach(([category, items]) => {
        if (!Array.isArray(items)) return

        items.forEach((item) => {
            if (item && typeof item === 'object') {
                result.push({ ...(item as T), category })
            }
        })
    })

    return result
}

const getSizeImage = (sizeCode?: string, label?: string) => {
    const normalized = `${sizeCode || label || ''}`.toUpperCase()
    if (normalized.includes('XS') || normalized.includes('SM')) return '/images/sm1.svg'
    if (normalized.includes('S') && !normalized.includes('XS')) return '/images/sm2.svg'
    if (normalized.includes('M')) return '/images/sm3.svg'
    if (normalized.includes('L')) return '/images/sm4.svg'
    return '/images/sm2.svg'
}

export default function BouqetsCustomizePage() {
    const router = useRouter()
    const queryClient = useQueryClient()

    const [activeSection, setActiveSection] = useState('bouqet-type')
    const [basketType, setBasketType] = useState('')
    const [basketSize, setBasketSize] = useState('')
    const [basketWrap, setBasketWrap] = useState('')
    const [selectedItems, setSelectedItems] = useState<{ id: string; qty: number }[]>([])
    const [bouqetTypeOptions, setBouqetTypeOptions] = useState<BouqetTypeOption[]>([])
    const [bouqetWrapOptions, setBouqetWrapOptions] = useState<BouqetWrapOption[]>([])
    const [bouqetSizeOptions, setBouqetSizeOptions] = useState<BouqetSizeOption[]>([])
    const [flowerOptions, setFlowerOptions] = useState<FlowerItemOption[]>([])
    const [typeMessage, setTypeMessage] = useState('')
    const [wrapMessage, setWrapMessage] = useState('')
    const [sizeMessage, setSizeMessage] = useState('')
    const [flowerMessage, setFlowerMessage] = useState('Select a bouquet type to load flowers.')
    const [continueValidationMessage, setContinueValidationMessage] = useState('')

    useEffect(() => {
        prefetchCustomizationAPIs(queryClient)
    }, [queryClient])

    const { data: allProductTypesData } = useProductTypes()
    const allProductTypes = Array.isArray(allProductTypesData)
        ? allProductTypesData
        : EMPTY_LIST
    const bouquetTypeData = useMemo(() => allProductTypes.find((item) => item.code === 'BOUQUET'), [allProductTypes])
    const baseProductTypeId = bouquetTypeData?.id || ''

    const { data: subTypesDataRaw } = useProductSubTypes(baseProductTypeId)
    const { data: stylesDataRaw } = useProductStyles(baseProductTypeId)
    const { data: sizesDataRaw } = useProductSizes(baseProductTypeId)
    const { data: catalogItemsData } = useCatalogItems(basketType)

    const subTypesData = Array.isArray(subTypesDataRaw)
        ? subTypesDataRaw
        : EMPTY_LIST
    const stylesData = Array.isArray(stylesDataRaw)
        ? stylesDataRaw
        : EMPTY_LIST
    const sizesData = Array.isArray(sizesDataRaw)
        ? sizesDataRaw
        : EMPTY_LIST

    useEffect(() => {
        const mapped = subTypesData
            .map((item) => ({ id: item.id, label: item.name, image: item.image_url }))
            .filter((item) => Boolean(item.id) && Boolean(item.label))
        setBouqetTypeOptions(mapped)
        setTypeMessage(mapped.length === 0 ? 'No bouquet types found.' : '')
    }, [subTypesData])

    useEffect(() => {
        const mapped = stylesData
            .map((item) => ({ id: item.id, label: item.name, image: item.image_url }))
            .filter((item) => Boolean(item.id) && Boolean(item.label))
        setBouqetWrapOptions(mapped)
        setWrapMessage(mapped.length === 0 ? 'No bouquet wraps found.' : '')
    }, [stylesData])

    useEffect(() => {
        const mapped = sizesData
            .map((item) => ({
                id: item.id,
                label: item.label || item.size_code || '',
                image: getSizeImage(item.size_code, item.label),
                sizeCode: item.size_code,
                minItems: item.min_items,
                maxItems: item.max_items,
            }))
            .filter((item) => Boolean(item.id) && Boolean(item.label))
        setBouqetSizeOptions(mapped)
        setSizeMessage(mapped.length === 0 ? 'No bouquet sizes found.' : '')
    }, [sizesData])

    useEffect(() => {
        if (!catalogItemsData) {
            setFlowerOptions([])
            setSelectedItems([])
            setFlowerMessage('Select a bouquet type to load flowers.')
            return
        }

        const groupedItems = extractGroupedList<CatalogItemLike>(catalogItemsData)
        const mappedItems =
            groupedItems.length > 0
                ? groupedItems
                    .map((item) => ({
                        id: item.id || '',
                        name: item.name || '',
                        price: item.price,
                        category: item.category || item.type || 'OTHERS',
                        image_url: item.image_url ?? null,
                    }))
                    .filter((item) => Boolean(item.id) && Boolean(item.name))
                : extractList<CatalogItemLike>(catalogItemsData)
                    .map((item) => ({
                        id: item.id || '',
                        name: item.name || '',
                        price: item.price,
                        category: item.type || 'OTHERS',
                        image_url: item.image_url ?? null,
                    }))
                    .filter((item) => Boolean(item.id) && Boolean(item.name))

        setFlowerOptions(mappedItems)
        setSelectedItems((prev) => prev.filter((selected) => mappedItems.some((item) => item.id === selected.id)))
        setFlowerMessage(mappedItems.length === 0 ? 'No flowers found for the selected bouquet type.' : '')
    }, [catalogItemsData])

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting)
                visible.sort((a, b) => b.intersectionRatio - a.intersectionRatio)
                if (visible[0]?.target?.id) {
                    setActiveSection(visible[0].target.id)
                }
            },
            { threshold: 0.1 }
        )

        const elements = sections.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[]
        elements.forEach((element) => observer.observe(element))

        return () => {
            elements.forEach((element) => observer.unobserve(element))
            observer.disconnect()
        }
    }, [])

    const selectedSizeOption = bouqetSizeOptions.find((item) => item.id === basketSize)
    const canContinue = Boolean(basketType && basketSize && basketWrap && selectedItems.length > 0)

    const scrollTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const handleContinue = () => {
        if (!canContinue) {
            setContinueValidationMessage('Please complete all bouquet steps before continuing.')
            return
        }

        setContinueValidationMessage('')
        router.push('/basket-customization')
    }

    const handleSelectionChange = (items: { id: string; qty: number }[]) => {
        setSelectedItems(items)
    }

    const decoration: Decoration = {
        ribbonStyle: '',
        bouquetWrapColor: '',
        ribbonColor: '',
        glitterColor: '',
    }

    return (
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-20 py-5">
            <Breadcrumb />

            <div className="flex gap-5 lg:gap-20 mt-8">
                <aside className="hidden w-72 shrink-0 lg:block">
                    <Sidebar activeSection={activeSection} />
                </aside>

                <div className="flex-1 space-y-15">

                    <div id="bouqet-type" className="section">
                        <BouqetsType
                            selected={basketType}
                            onSelect={setBasketType}
                            onContinue={() => scrollTo('bouqet-size')}
                            options={bouqetTypeOptions}
                            isLoading={!bouqetTypeOptions.length && !typeMessage}
                            message={typeMessage}
                        />
                    </div>

                    <div id="bouqet-size" className="section">
                        <BouqetsSize
                            selected={basketSize}
                            onSelect={setBasketSize}
                            onBack={() => scrollTo('bouqet-type')}
                            onContinue={() => scrollTo('bouqet-wrap')}
                            options={bouqetSizeOptions}
                            isLoading={!bouqetSizeOptions.length && !sizeMessage}
                            message={sizeMessage}
                        />
                    </div>

                    <div id="bouqet-wrap" className="section">
                        <BouqetsWrap
                            selected={basketWrap}
                            onSelect={setBasketWrap}
                            onBack={() => scrollTo('bouqet-size')}
                            onContinue={() => scrollTo('choose-flowers')}
                            options={bouqetWrapOptions}
                            isLoading={!bouqetWrapOptions.length && !wrapMessage}
                            message={wrapMessage}
                        />
                    </div>

                    <div id="decorate-ribbon-style" className="section">
                        <DecorateBouqets decoration={decoration} onDecorChange={() => undefined} />
                    </div>

                    <div id="decorate-wrap-color" className="pt-0" />
                    <div id="decorate-ribbon-color" className="pt-0" />
                    <div id="decorate-glitter-color" className="pt-0" />

                    <div id="choose-flowers" className="section">
                        <ChooseFlowers
                            items={flowerOptions}
                            selected={selectedItems}
                            onSelectionChange={handleSelectionChange}
                            onBack={() => scrollTo('bouqet-wrap')}
                            onContinue={() => scrollTo('decorate')}
                            isLoading={!flowerOptions.length && !flowerMessage}
                            message={flowerMessage}
                            minItems={selectedSizeOption?.minItems}
                            maxItems={selectedSizeOption?.maxItems}
                        />
                    </div>

                    <div className="mt-15">
                        {!canContinue && continueValidationMessage && (
                            <p className="mb-4 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
                                {continueValidationMessage}
                            </p>
                        )}

                        <div className="flex items-center justify-between">
                            <Button variant="outline">Go back</Button>
                            <Button variant="primary" onClick={handleContinue} disabled={!canContinue}>
                                Continue
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
