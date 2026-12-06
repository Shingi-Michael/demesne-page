import { MotionConfig } from "motion/react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Models from "./components/Models";
import More from "./components/More";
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
        <Models />
        <More />
        <Safety />
        <Footer />
      </main>
    </MotionConfig>
  );
}
