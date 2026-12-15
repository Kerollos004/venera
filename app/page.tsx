import Hero from "./Components/homecomponent/Hero"
import Banner from "./Components/homecomponent/Banner"
import About from "./Components/homecomponent/About"
import Services from "./Components/homecomponent/Services"
import UpcomingUpdates from "./Components/homecomponent/CommingFeaturs"
import Header from "./Components/basiccomponents/Header"
import Footer from "./Components/basiccomponents/Footer"

export default function Home() {
    return (
        <>
        <Header/>
        <main className="bg-fixed ">
            <Hero />
            <Banner />
            <About />
            <Services />
            <UpcomingUpdates/>
        </main>
        <Footer/>    
        </>    
    )
}