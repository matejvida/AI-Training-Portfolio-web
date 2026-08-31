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
      <Sidebar />
      {/* Full width minus the sidebar, so the max-w-4xl column below centers in the actual visible area */}
      <main className="w-full px-6 pb-24 pt-32 md:pl-64 md:pt-12">
        <div className="mx-auto max-w-4xl">
          <Hero />
          <Career />
          <Projects />
          <Skills />
          <ValueProposition />
          <Contact />
        </div>
      </main>
    </>
  );
}
