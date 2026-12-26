'use client';

import '../../styles/hero-font.css';
import { HeroBackdrop, Landing, type IconRows } from '../Landing';
import { BackToTop } from './BackToTop';
import { Footer } from './Footer';

/** The home page (/): the hero's light behind the header, then Landing.tsx's sections. */
export function HomePage({ icons }: { icons: IconRows }) {
  return (
    // pulled up under the bar (its 56px and the 1px gold line), so the hero's light starts at the top
    <div className="relative isolate -mt-[57px] overflow-x-clip pt-[57px]">
      <HeroBackdrop />
      <main id="content" className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <Landing icons={icons} />
        <Footer />
      </main>
      <BackToTop />
    </div>
  );
}
