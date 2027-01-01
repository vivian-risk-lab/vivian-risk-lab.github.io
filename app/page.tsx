import { Architecture } from "./components/Architecture";
import { Article } from "./components/Article";
import { Calculator } from "./components/Calculator";
import { Comparison } from "./components/Comparison";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Products } from "./components/Products";

export default function HomePage() {
  return (
    <>
      <div id="top" />
      <Header />
      <main>
        <Hero />
        <Calculator />
        <Architecture />
        <Products />
        <Comparison />
        <Article />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
