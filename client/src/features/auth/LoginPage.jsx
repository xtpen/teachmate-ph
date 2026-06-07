import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, CalendarDays, ClipboardCheck, Loader2 } from "lucide-react";
import { useAuth } from "./AuthContext.jsx";

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/";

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
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-brand-50 px-4 py-8 text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.09)] sm:p-8">
            <div className="mb-8">
              <p className="text-sm font-semibold text-brand-700">TeachMate PH</p>
              <h1 className="mt-3 text-2xl font-semibold text-slate-950">Welcome back, Teacher</h1>
              <p className="mt-2 text-sm text-slate-500">A calm workspace for daily teacher tasks.</p>
            </div>

            {error ? (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <form className="space-y-5" onSubmit={handleSubmit}>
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
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  placeholder="Enter your password"
                  required
                />
              </label>

              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input className="h-4 w-4 rounded border-slate-300 text-brand-700" type="checkbox" />
                  Remember me
                </label>
                <button className="font-medium text-brand-700 hover:text-brand-800" type="button">Forgot password?</button>
              </div>

              <button
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-3 font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isSubmitting ? "Logging in..." : "Log In"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              New to TeachMate PH? <Link className="font-medium text-brand-700" to="/register">Create teacher account</Link>
            </p>
          </section>

          <section className="hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_14px_34px_rgba(15,23,42,0.09)] lg:block">
            <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-brand-50 p-8">
              <div className="w-full max-w-md">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-slate-950">Daily teaching made lighter</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">Classes, attendance, grades, lessons, quizzes, and reports in one simple dashboard.</p>
                </div>

                <div className="grid gap-3">
                  <div className="rounded-lg border border-brand-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-brand-100 p-2 text-brand-700">
                        <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-950">Mark attendance</p>
                        <p className="text-xs text-slate-500">Today, Grade 6 - Mabini</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-brand-100 bg-white p-4 shadow-sm">
                      <CalendarDays className="mb-3 h-5 w-5 text-brand-700" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-950">Upcoming lesson</p>
                      <p className="mt-1 text-xs text-slate-500">Fractions review</p>
                    </div>
                    <div className="rounded-lg border border-amber-100 bg-white p-4 shadow-sm">
                      <BookOpen className="mb-3 h-5 w-5 text-warm-600" aria-hidden="true" />
                      <p className="text-sm font-medium text-slate-950">Missing scores</p>
                      <p className="mt-1 text-xs text-slate-500">3 students</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
