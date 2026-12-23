import { MotionConfig } from "motion/react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Run from "./components/Run";
import Permissions from "./components/Permissions";
import Foundry from "./components/Foundry";
import Storm from "./components/Storm";
import Threads from "./components/Threads";
import Models from "./components/Models";
import More from "./components/More";
import FilmPlayer from "./components/Film";
import Footer from "./components/Footer";
import { useRepoInfo } from "./lib";

/** The page tells the film's story in the film's order: Saturn, the app, a run, Foundry, threads, the mark. */
export default function App() {
  const info = useRepoInfo();
  return (
    <MotionConfig reducedMotion="user">
      <Nav info={info} />
      <main className="overflow-x-clip">
        <Hero info={info} />
        <Run />
        <Permissions />
        <Foundry />
        <Storm />
        <Threads />
        <Models />
        <More />
      </main>
      <Footer />
      <FilmPlayer />
    </MotionConfig>
  );
}
