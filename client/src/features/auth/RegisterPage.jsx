import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";

export function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", teacherType: "ELEMENTARY" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create the account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-brand-50 px-4 py-8 text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center">
        <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.09)] sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold text-brand-700">TeachMate PH</p>
            <h1 className="mt-3 text-2xl font-semibold text-slate-950">Create teacher account</h1>
            <p className="mt-2 text-sm text-slate-500">Set up a private workspace for classes, attendance, grades, lessons, and reports.</p>
          </div>

          {error ? (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Teacher Name</span>
              <input
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                type="text"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="Juan Dela Cruz"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email Address</span>
              <input
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                type="email"
                name="email"
                value={form.email}
                onChange={updateField}
                placeholder="teacher@email.com"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Teaching Level</span>
              <select
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                name="teacherType"
                value={form.teacherType}
                onChange={updateField}
                required
              >
                <option value="ELEMENTARY">Elementary teacher</option>
                <option value="HIGH_SCHOOL">High school teacher</option>
              </select>
              <span className="mt-2 block text-xs text-slate-500">This customizes the dashboard and class setup after login.</span>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <input
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                type="password"
                name="password"
                value={form.password}
                onChange={updateField}
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
              <span className="mt-2 block text-xs text-slate-500">Use at least 8 characters. Optional 2FA can be added later in Security Settings.</span>
            </label>

            <button
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-3 font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account? <Link className="font-medium text-brand-700" to="/login">Log in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
