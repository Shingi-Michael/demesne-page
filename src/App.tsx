import { MotionConfig } from "motion/react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Away from "./components/Away";
import Models from "./components/Models";
import Safety from "./components/Safety";
import Footer from "./components/Footer";
import { useRepoInfo } from "./lib";

export default function App() {
  const info = useRepoInfo();
  return (
    <MotionConfig reducedMotion="user">
      <Nav info={info} />
      <main className="overflow-x-clip">
        <Hero info={info} />
        <HowItWorks />
        <Away />
        <Models />
        <Safety />
        <Footer />
      </main>
    </MotionConfig>
  );
}
