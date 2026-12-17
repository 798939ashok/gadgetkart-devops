export default function AdBoard() {
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 p-5 text-white shadow-lg sm:p-8">
      <h2 className="text-2xl font-extrabold sm:text-3xl">GadgetKart - V1.0 Live!</h2>

      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-100">
        V1 Features:
      </p>
      <ul className="mt-2 space-y-1.5 text-sm sm:text-base">
        <li className="flex items-start gap-2">
          <span aria-hidden>✔</span> Signup &amp; Login
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden>✔</span> All Gadgets - Scroll &amp; Explore
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden>✔</span> Add to Cart &amp; Buy
        </li>
      </ul>

      <p className="mt-5 inline-block rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold">
        Next Update V2: Search &amp; Save
      </p>
    </section>
  );
}
