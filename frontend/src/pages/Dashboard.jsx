import { useEffect, useState } from "react";
import { api, auth } from "../api";
import AdBoard from "../components/AdBoard.jsx";

const formatPrice = (p) => `₹${Number(p).toLocaleString("en-IN")}`;

export default function Dashboard() {
  const [gadgets, setGadgets] = useState([]);
  const [cartIds, setCartIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const user = auth.getUser();
    Promise.all([api.gadgets(), api.getCart(user.id)])
      .then(([g, cart]) => {
        setGadgets(g);
        setCartIds(new Set(cart.map((c) => c.gadget_id)));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  const addToCart = async (gadget) => {
    setBusyId(gadget.id);
    try {
      await api.addToCart(gadget.id);
      setCartIds((prev) => new Set(prev).add(gadget.id));
      showToast(`${gadget.name} added to cart`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <AdBoard />

      <h2 className="mb-4 mt-8 text-xl font-bold text-slate-900">All Gadgets</h2>

      {loading && <p className="text-slate-500">Loading gadgets...</p>}
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {gadgets.map((g) => {
          const inCart = cartIds.has(g.id);
          return (
            <article
              key={g.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex h-44 items-center justify-center bg-slate-100">
                <img src={g.image} alt={g.name} className="h-32 w-32 object-contain" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold text-slate-900">{g.name}</h3>
                <p className="mt-1 text-lg font-bold text-brand-600">{formatPrice(g.price)}</p>
                <button
                  className="btn-primary mt-4 w-full"
                  onClick={() => addToCart(g)}
                  disabled={busyId === g.id || inCart}
                >
                  {inCart ? "Added ✓" : busyId === g.id ? "Adding..." : "Add to Cart"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
