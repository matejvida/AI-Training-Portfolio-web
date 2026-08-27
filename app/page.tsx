import { BackgroundBlobs } from "@/components/BackgroundBlobs";
import { Sidebar } from "@/components/Sidebar";
import { Hero } from "@/components/sections/Hero";
import { Career } from "@/components/sections/Career";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { ValueProposition } from "@/components/sections/ValueProposition";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <BackgroundBlobs />
      <Sidebar />
      <main className="mx-auto max-w-4xl px-6 pt-20 md:ml-64 md:pt-0">
        <Hero />
        <Career />
        <Projects />
        <Skills />
        <ValueProposition />
        <Contact />
      </main>
    </>
  );
}
