import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, BookOpen, ClipboardCheck, FileText, GraduationCap, Home, LogOut, NotebookTabs, Settings, Users } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext.jsx";

const navItems = [
  { label: "Dashboard", icon: Home, to: "/" },
  { label: "Classes", icon: GraduationCap, to: "/classes" },
  { label: "Attendance", icon: ClipboardCheck, to: "/attendance" },
  { label: "Grades", icon: NotebookTabs, to: "/grades" },
  { label: "Lesson Plans", icon: BookOpen, to: "/lesson-plans" },
  { label: "Quizzes", icon: FileText, to: "/quizzes" },
  { label: "Reports", icon: FileText, to: "/reports" },
  { label: "Notifications", icon: Bell, to: "/notifications" },
  { label: "Settings", icon: Settings, to: "/settings" },
];

export function AppLayout() {
  const { teacher, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isElementary = teacher?.teacherType === "ELEMENTARY";

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-brand-50 text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:flex lg:flex-col">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700 text-sm font-semibold text-white">
            TM
          </div>
          <div>
            <p className="text-base font-semibold text-slate-950">TeachMate PH</p>
            <p className="text-xs text-slate-500">Teacher workspace</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                  active
                    ? "bg-brand-800 font-semibold text-white shadow-sm"
                    : "text-slate-600 hover:bg-brand-50 hover:text-brand-900"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label === "Classes" && isElementary ? "My Class" : item.label}
              </Link>
            );
          })}
        </nav>

        <button
          className="mt-auto flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          onClick={handleLogout}
          type="button"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Good morning, {teacher?.name || "Teacher"}</p>
              <h1 className="text-xl font-semibold text-slate-950">Dashboard</h1>
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50" aria-label="Notifications">
                <Bell className="h-5 w-5" />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800" aria-label="Teacher profile">
                {(teacher?.name || "T").slice(0, 1).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
