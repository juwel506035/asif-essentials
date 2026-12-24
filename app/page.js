import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProductMarquee from "@/components/ProductMarquee";
import Products from "@/components/Products";
import Story from "@/components/Story";
import WhyChoose from "@/components/WhyChoose";
import Reviews from "@/components/Reviews";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <ProductMarquee />
        <Products />
        <Story />
        <WhyChoose />
        <Reviews />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
