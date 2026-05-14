import { Van, Heart, Leaf, Gift, Flower, Headset } from 'lucide-react'

const promises = [
    {
        icon: Van,
        title: 'Fast when it matters',
        description: 'Same day delivery within hours, so you never miss a moment.',
    },

    {
        icon: Gift,
        title: 'Thoughtful packaging',
        description: 'Every order is carefully packed to ensure a beautiful unboxing experience.',
    },
    {
        icon: Leaf,
        title: 'Premium in every detail',
        description: 'From product selection to packaging, everything is crafted to impress.',
    },


]

export default function ProductQuality() {
    return (
        <section className="w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-20 sm:py-13 py-5">
            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {promises.map((item) => {
                    const Icon = item.icon
                    return (
                        <div
                            key={item.title}
                            className="flex flex-col items-center text-center py-6 px-5"
                        >
                            <Icon
                                size={28}
                                strokeWidth={1.5}
                                className="text-brand-contrast mb-4"
                            />
                            <h3 className="tobia-normal text-[24px] text-[#252525] leading-7 mb-4">
                                {item.title}
                            </h3>
                            <p className="text-[16px] font-normal leading-5 text-[#252525CC] max-w-[360px]">
                                {item.description}
                            </p>
                        </div>
                    )
                })}
            </div>

        </section>
    )
}