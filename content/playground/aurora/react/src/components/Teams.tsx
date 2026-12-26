/** Names scrolling past, fading at both edges: the row is there twice, and moves by one of them. */
export function Teams() {
  return (
    <section className="pb-24">
      <p className="text-center text-sm text-soft">Writers at these teams think in Aurora</p>
      <div className="mt-6 overflow-hidden mask-x-from-80% mask-x-to-100%">
        <div className="flex w-max animate-marquee text-2xl font-semibold text-soft/70 hover:animate-paused">
          <Names />
          <Names />
        </div>
      </div>
    </section>
  );
}

function Names() {
  return (
    <div className="flex gap-16 pr-16 *:whitespace-nowrap">
      <span>Northwind</span>
      <span className="font-display italic">Halcyon</span>
      <span className="tracking-[0.3em] uppercase">Ferrous</span>
      <span>Pinecone</span>
      <span className="font-display">Quill &amp; Co</span>
      <span className="font-mono">lumen.io</span>
      <span>Brightwater</span>
      <span className="font-display italic">Saltmarsh</span>
    </div>
  );
}
