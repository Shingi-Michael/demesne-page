import { MotionConfig } from "motion/react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Threads from "./components/Threads";
import Foundry from "./components/Foundry";
import Themes from "./components/Themes";
import Models from "./components/Models";
import Permissions from "./components/Permissions";
import Reach from "./components/Reach";
import Film, { FilmPlayer } from "./components/Film";
import Footer from "./components/Footer";
import { useRepoInfo } from "./lib";

export default function App() {
  const info = useRepoInfo();
  return (
    <MotionConfig reducedMotion="user">
      <Nav info={info} />
      <main className="overflow-x-clip">
        <Hero info={info} />
        <Threads />
        <Permissions />
        <Foundry />
        <Themes />
        <Models />
        <Reach />
        <Film />
      </main>
      <Footer />
      <FilmPlayer />
    </MotionConfig>
  );
}
