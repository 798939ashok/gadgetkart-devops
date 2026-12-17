import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import AuthCard from "../components/AuthCard.jsx";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.signup(form);
      navigate("/login", { state: { signedUp: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join GadgetKart and explore the latest gadgets."
      footer={{ text: "Already have an account?", link: "Login", to: "/login" }}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input className="input" name="name" value={form.name} onChange={onChange} placeholder="Your full name" required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phone Number</label>
          <input className="input" name="phone" type="tel" value={form.phone} onChange={onChange} placeholder="9876543210" required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input className="input" name="email" type="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input className="input" name="password" type="password" value={form.password} onChange={onChange} placeholder="At least 6 characters" minLength={6} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Confirm Password</label>
          <input className="input" name="confirm_password" type="password" value={form.confirm_password} onChange={onChange} placeholder="Re-enter password" required />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>
    </AuthCard>
  );
}
