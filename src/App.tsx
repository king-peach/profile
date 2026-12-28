import type React from "react";
import { useState } from "react";
import { ThemeProvider } from "./components/ThemeContext";
import { DesignSystemProvider } from "./design/DesignSystemContext";
import type { ProjectItem } from "./design/usePortfolioData";
import { ModernNav } from "./components/modern/ModernNav";
import { NeoSwissHome } from "./components/modern/NeoSwissHome";
import { ModernFooter } from "./components/modern/ModernFooter";
import { FloatingDock } from "./components/modern/FloatingDock";
import { ArchitectureLightbox, ProjectDetailDrawer } from "./components/modern/ProjectModals";
import ModernAsk from "./components/ask/ModernAsk";

const sections = [
  { id: "works", label: "Works" },
  { id: "experience", label: "Experience" },
  { id: "writing", label: "Writing" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const HomeShell: React.FC = () => {
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);

  return (
    <div className="swiss-grain min-h-screen overflow-x-clip bg-[#F4F3EF] text-[#111110] transition-colors duration-200 dark:bg-[#0B0B0C] dark:text-[#F4F3EF]">
      <ModernNav active="home" />

      <NeoSwissHome
        onOpenLightbox={setLightboxProject}
        onOpenDrawer={setDrawerProject}
      />

      <ModernFooter />
      <FloatingDock />
      <ModernAsk />

      <ArchitectureLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
      />
      <ProjectDetailDrawer
        project={drawerProject}
        onClose={() => setDrawerProject(null)}
        onZoomImage={(proj) => setLightboxProject(proj)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <DesignSystemProvider>
        <HomeShell />
      </DesignSystemProvider>
    </ThemeProvider>
  );
}

export { sections };
