export default function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 text-center">
      <h2 className="text-3xl font-bold text-white">Fai lavorare il tuo primo agente oggi</h2>
      <a
        href="/signup"
        className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white hover:bg-brand-600"
      >
        Inizia gratis
      </a>
      <p className="mt-4 text-sm text-neutral-400">Nessuna carta richiesta · Disdici quando vuoi</p>
    </section>
  );
}