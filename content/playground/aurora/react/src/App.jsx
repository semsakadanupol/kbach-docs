import { Backdrop } from './components/Backdrop';
import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { AppWindow } from './components/AppWindow';
import { Teams } from './components/Teams';
import { Features } from './components/Features';
import { Numbers } from './components/Numbers';
import { Pricing } from './components/Pricing';
import { Questions } from './components/Questions';
import { LastCall, SiteFooter } from './components/LastCall';

// Aurora: a launch page, a component per part of it, in components/. What it says is in
// lib/content.ts. Colors like bg-panel and text-soft come from kbach.config.js and follow light and
// dark mode by themselves; glass, btn-primary, btn-ghost and eyebrow are its compose names.
// px-safe keeps the page beside a phone's notch (index.html's viewport-fit=cover).
export default function App() {
  return (
    <>
      <Backdrop />
      <SiteHeader />
      <main className="px-safe">
        <Hero />
        <AppWindow />
        <Teams />
        <Features />
        <Numbers />
        <Pricing />
        <Questions />
        <LastCall />
      </main>
      <SiteFooter />
    </>
  );
}
