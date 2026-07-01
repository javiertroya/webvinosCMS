import { Fragment } from 'react'
import { Outlet } from 'react-router-dom'

// ............................................................
import Header from './Header/Header'
import Footer from './Footer/Footer'

import Carousel from '../UI/Carousel/Carousel'
import BreadCrumbs from '../UI/Breadcrumbs'
import HomeHero from '../Content/Home/HomeHero'

import { useHeaderCarousel } from '../../context/HeaderCarouselContext'

// ............................................................
const Layout = () => {

    // .............................
    const { slides, isHome } = useHeaderCarousel()

    // .............................
    return (
        <Fragment>
            <Header />
            {
                slides?.length > 0 && (
                    <Carousel
                        slides={slides}
                        autoSlide={true}
                        className="h-[min(90vh,calc(31.25rem+4cm))] min-h-64 sm:min-h-80"
                        overlay={isHome ? <HomeHero content={slides?.[0]?.hero} /> : null}
                    />
                )
            }
            <BreadCrumbs />
            <main className="min-w-0 px-page pb-10">
                <Outlet />
            </main>
            <Footer />
        </Fragment>
    )
}

export default Layout
