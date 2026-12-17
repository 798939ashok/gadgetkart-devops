import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, auth } from "../api";

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const user = auth.getUser();
    api
      .getCart(user.id)
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    setBusyId(id);
    try {
      await api.removeFromCart(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Your Cart</h1>

      {loading && <p className="text-slate-500">Loading cart...</p>}
      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {!loading && items.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link to="/dashboard" className="btn-primary mt-4">Browse Gadgets</Link>
        </div>
      )}

      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <img src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-lg bg-slate-100 object-contain p-2" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900">{item.name}</p>
              <p className="text-sm text-slate-500">₹{Number(item.price).toLocaleString("en-IN")}</p>
            </div>
            <button className="btn-danger" onClick={() => remove(item.id)} disabled={busyId === item.id}>
              {busyId === item.id ? "..." : "Remove"}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
