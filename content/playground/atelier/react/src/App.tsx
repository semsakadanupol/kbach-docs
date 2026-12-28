import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { Approach } from './components/Approach';
import { Journal } from './components/Journal';
import { ContactForm } from './components/ContactForm';

// Atelier Nord: an architecture studio. Each part is a component in components/; the work, the
// studio's way of working and its journal are in data/. bone, ink, ash, seam and clay come from
// kbach.config.js and follow dark mode by themselves; kicker, chip and field are its compose names. The
// safe classes keep what's on the page beside a phone's notch (index.html's viewport-fit=cover); the
// header stays at the top, its color behind the status bar.
export default function App() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Work />
        <Approach />
        <Journal />
        <ContactForm />
      </main>
      <footer className="border-t border-seam px-safe pb-safe">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-ash">
          <p className="text-pretty">
            Atelier Nord · Rua das Flores 28, Porto · Fjellveien&nbsp;4,&nbsp;Bergen
          </p>
          <p>© 2027</p>
        </div>
      </footer>
    </>
  );
}
