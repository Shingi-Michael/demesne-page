import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import Starfield from "./components/Starfield";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import AskSection from "./components/AskSection";
import Showcase from "./components/Showcase";
import DriveSection from "./components/DriveSection";
import Yours from "./components/Yours";
import Safety from "./components/Safety";
import Footer from "./components/Footer";
import { useRepoInfo } from "./lib";

export default function App() {
  const info = useRepoInfo();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-acc/40 via-acc to-pink"
      />
      <Starfield />
      <Nav info={info} />
      <main className="overflow-x-clip">
        <Hero info={info} />
        <AskSection />
        <Showcase />
        <DriveSection />
        <Yours />
        <Safety />
        <Footer info={info} />
      </main>
    </MotionConfig>
  );
}
