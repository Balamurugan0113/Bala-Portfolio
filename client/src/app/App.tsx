import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Route, Switch } from 'wouter';
import { Toaster } from 'sonner';
import type { Project } from '@shared/const';
import ErrorBoundary from '@/components/ErrorBoundary';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Loader from '@/components/Loader';
import HeroSection from '@/features/hero/HeroSection';
import AboutSection from '@/features/about/AboutSection';
import { Films, MoreWork } from '@/features/projects/ProjectsSection';
import SkillsSection from '@/features/skills/SkillsSection';
import {
  CertificationsSection,
  EducationSection,
  ExperienceSection,
} from '@/features/experience/ExperienceSection';
import ContactSection from '@/features/contact/ContactSection';
import NotFound from '@/pages/NotFound';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { createFilm } from '@/engine/film';

const CodeDialog = lazy(() => import('@/features/projects/CodeDialog'));

function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [ready, setReady] = useState(false);
  const [sampleProject, setSampleProject] = useState<{ id: string; title: string } | null>(null);

  // Scroll motion runs outside React state, so scrolling never re-renders the page.
  useEffect(() => createFilm(root.current!, () => setReady(true)), []);

  const handleOpenSample = useCallback((project: Project, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSampleProject({ id: project.id, title: project.title });
  }, []);

  const handleCloseSample = useCallback(() => {
    setSampleProject(null);
    triggerRef.current?.focus();
  }, []);

  return (
    <div ref={root}>
      <canvas id="gl" aria-hidden="true" />
      <Loader done={ready} />
      <div id="prog" />
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <Films onOpenSample={handleOpenSample} />
        <MoreWork onOpenSample={handleOpenSample} />
        <SkillsSection />
        <EducationSection />
        <ExperienceSection />
        <CertificationsSection />
        <ContactSection />
      </main>
      <Footer />
      {sampleProject && (
        <Suspense fallback={null}>
          <CodeDialog
            projectId={sampleProject.id}
            projectTitle={sampleProject.title}
            onClose={handleCloseSample}
          />
        </Suspense>
      )}
    </div>
  );
}

function AppContent() {
  const { theme } = useTheme();

  return (
    <>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route component={NotFound} />
      </Switch>
      <Toaster
        theme={theme}
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--panel)',
            color: 'var(--ivory)',
            border: '1px solid var(--line)',
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
