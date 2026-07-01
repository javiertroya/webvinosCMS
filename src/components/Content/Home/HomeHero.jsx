import { Link } from "react-router-dom"
import { FaArrowRight } from "react-icons/fa"

import { Button } from "@/components/UI/coss/button"
import { DEFAULT_HOME_HERO } from "@/mocks/homeHero"

// ............................................................
const HomeHero = ({ content }) => {
    const hero = { ...DEFAULT_HOME_HERO, ...(content ?? {}) }

    return (
    <div className="absolute inset-0 flex flex-col justify-end">

        <div className="pointer-events-none absolute inset-0 bg-black/25" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/35 to-transparent" />

        <div className="relative px-page pb-6 sm:pb-12">
            <div className="w-full max-w-3xl rounded-xl border border-white/20 bg-black/30 p-4 shadow-2xl backdrop-blur-s sm:w-fit sm:p-6">

                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/70">
                    {hero.eyebrow}
                </p>

                <h1 className="
                    max-w-2xl
                    text-2xl font-extrabold leading-tight tracking-tight text-white
                    sm:text-4xl
                ">
                    {hero.title}
                </h1>

                <p className="mt-3 line-clamp-3 max-w-lg text-sm leading-6 text-white/85 sm:line-clamp-none sm:text-base sm:leading-7">
                    {hero.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-3 sm:mt-6">
                    <Button
                        size="default"
                        render={<Link to={hero.primaryUrl} />}
                        className="bg-white! text-brand-primary! border-white! shadow-sm hover:bg-blue-50!"
                    >
                        {hero.primaryLabel}
                    </Button>
                    <Link
                        to={hero.secondaryUrl}
                        className="
                            inline-flex items-center gap-2
                            rounded-lg border border-white/40 px-3.5 py-1.5
                            text-sm font-medium text-white
                            transition-colors hover:bg-white/10
                        "
                    >
                        {hero.secondaryLabel}
                        <FaArrowRight size={11} />
                    </Link>
                </div>
            </div>
        </div>

    </div>
    )
}

export default HomeHero
