import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, FileText, GraduationCap, Loader2, NotebookTabs, Users } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { api } from "../../lib/api.js";

const quickActions = [
  {
    label: "Mark Attendance",
    icon: ClipboardCheck,
    to: "/attendance",
    className: "border-green-100 bg-green-50 text-green-900 hover:border-green-200 hover:bg-green-100",
    iconClassName: "bg-white text-green-700",
  },
  {
    label: "Record Scores",
    icon: NotebookTabs,
    to: "/grades",
    className: "border-brand-100 bg-brand-50 text-brand-900 hover:border-brand-200 hover:bg-brand-100",
    iconClassName: "bg-white text-brand-700",
  },
  {
    label: "Create Lesson Plan",
    icon: BookOpen,
    to: "/lesson-plans",
    className: "border-teal-100 bg-teal-50 text-teal-900 hover:border-teal-200 hover:bg-teal-100",
    iconClassName: "bg-white text-teal-700",
  },
  {
    label: "Generate Quiz",
    icon: FileText,
    to: "/quizzes",
    className: "border-amber-100 bg-amber-50 text-amber-900 hover:border-amber-200 hover:bg-amber-100",
    iconClassName: "bg-white text-amber-700",
  },
];

export function DashboardPage() {
  const { teacher } = useAuth();
  const navigate = useNavigate();
  const isElementary = teacher?.teacherType === "ELEMENTARY";
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, []);

  async function loadSummary() {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/dashboard/summary");
      setSummary(response.data.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load dashboard summary.");
    } finally {
      setIsLoading(false);
    }
  }

  const totalStudents = summary?.totalStudents ?? 0;
  const attendanceMarkedToday = summary?.attendanceMarkedToday ?? 0;
  const pendingTasks = Math.max(totalStudents - attendanceMarkedToday, 0);
  const attendanceLabel = summary?.attendanceRate == null ? "--" : `${summary.attendanceRate}%`;

  const summaryCards = [
    {
      label: isElementary ? "My Class" : "Classes",
      value: summary?.totalClasses ?? "0",
      icon: GraduationCap,
      tone: "text-brand-800",
      chipClassName: "bg-brand-50 text-brand-700",
      liveClassName: "text-brand-700",
    },
    {
      label: "Students",
      value: totalStudents,
      icon: Users,
      tone: "text-brand-700",
      chipClassName: "bg-brand-50 text-brand-700",
      liveClassName: "text-brand-700",
    },
    {
      label: "Attendance Today",
      value: attendanceLabel,
      icon: ClipboardCheck,
      tone: "text-green-700",
      chipClassName: "bg-green-50 text-green-700",
      liveClassName: "text-green-700",
    },
    {
      label: "Pending Tasks",
      value: pendingTasks,
      icon: CalendarDays,
      tone: pendingTasks ? "text-amber-700" : "text-slate-950",
      chipClassName: pendingTasks ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600",
      liveClassName: pendingTasks ? "text-amber-700" : "text-brand-700",
    },
  ];

  const overviewBars = useMemo(() => {
    const studentsWidth = Math.min(100, Math.max(10, totalStudents * 8));
    const attendanceWidth = summary?.attendanceRate == null ? 14 : Math.max(10, summary.attendanceRate);
    const pendingWidth = totalStudents ? Math.max(8, Math.min(100, (pendingTasks / totalStudents) * 100)) : 8;
    return [
      { label: "Students", width: studentsWidth, value: totalStudents || "--", barClassName: "bg-brand-600" },
      { label: "Attendance", width: attendanceWidth, value: attendanceLabel, barClassName: "bg-green-600" },
      { label: "Pending", width: pendingWidth, value: pendingTasks, barClassName: pendingTasks ? "bg-amber-500" : "bg-slate-300" },
    ];
  }, [attendanceLabel, pendingTasks, summary?.attendanceRate, totalStudents]);

  return (
    <div className="-mx-4 -my-6 min-h-[calc(100vh-5rem)] bg-brand-50 px-4 py-8 lg:-mx-8 lg:px-10">
      <div className="mx-auto max-w-[1380px] space-y-8">
        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        <section className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <StatCard key={card.label} card={card} isLoading={isLoading} />
          ))}
        </section>

        <section className="grid gap-7 xl:grid-cols-2">
          <DashboardCard icon={BarChart3} title="Class Overview">
            <div className="mt-6 space-y-5">
              {overviewBars.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">{isLoading ? "--" : item.value}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${item.barClassName}`} style={{ width: `${item.width}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3">
              <MiniMetric label="Marked" value={attendanceMarkedToday} className="border-green-100 bg-green-50" valueClassName="text-green-700" />
              <MiniMetric label="Absent/Late" value={summary?.absentLateToday ?? 0} className="border-red-100 bg-red-50" valueClassName="text-red-700" />
              <MiniMetric label="Students" value={totalStudents} className="border-brand-100 bg-brand-50" valueClassName="text-brand-700" />
            </div>
          </DashboardCard>

          <DashboardCard icon={CheckCircle2} title="Today">
            <div className="mt-6 space-y-3">
              <TodayItem
                title="Attendance"
                description={attendanceMarkedToday ? `${attendanceMarkedToday} attendance records marked today.` : "Attendance is not marked yet."}
                action="Open"
                actionClassName="border-green-200 bg-green-700 text-white hover:bg-green-800"
                onClick={() => navigate("/attendance")}
              />
              <TodayItem
                title="Class Records"
                description={totalStudents ? `${totalStudents} students are currently in your roster.` : "Add students to start building your class records."}
                action="View"
                actionClassName="border-brand-200 bg-brand-700 text-white hover:bg-brand-800"
                onClick={() => navigate("/classes")}
              />
              <TodayItem
                title="Grades"
                description="Check pending scores when you are ready."
                action="Review"
                actionClassName="border-teal-200 bg-teal-700 text-white hover:bg-teal-800"
                onClick={() => navigate("/grades")}
              />
            </div>
          </DashboardCard>
        </section>

        <section className="grid gap-7 xl:grid-cols-2">
          <DashboardCard icon={BookOpen} title="Upcoming Lessons">
            <EmptyPanel message="No upcoming lessons yet." />
          </DashboardCard>

          <DashboardCard icon={ClipboardCheck} title="Quick Actions">
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${action.className}`}
                    onClick={() => navigate(action.to)}
                    type="button"
                  >
                    <span className={`rounded-lg p-2 shadow-sm ${action.iconClassName}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    {action.label}
                  </button>
                );
              })}
            </div>
          </DashboardCard>
        </section>
      </div>
    </div>
  );
}

function StatCard({ card, isLoading }) {
  const Icon = card.icon;

  return (
    <article className="min-h-44 rounded-[22px] border border-slate-100 bg-white p-7 shadow-[0_14px_34px_rgba(15,23,42,0.09)]">
      <div className="flex items-start justify-between gap-4">
        <div className={`rounded-2xl p-3 ${card.chipClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className={`text-xs font-semibold uppercase tracking-wide ${card.liveClassName}`}>Live</span>
      </div>
      <p className="mt-7 text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
      <p className={`mt-2 flex min-h-10 items-center text-4xl font-semibold text-slate-950 ${card.tone}`}>
        {isLoading ? <Loader2 className="h-6 w-6 animate-spin text-slate-400" /> : card.value}
      </p>
    </article>
  );
}

function DashboardCard({ icon, title, children }) {
  const CardIcon = icon;

  return (
    <article className="min-h-[360px] rounded-[22px] border border-slate-100 bg-white p-7 shadow-[0_14px_34px_rgba(15,23,42,0.09)]">
      <div className="flex items-center gap-3">
        <CardIcon className="h-5 w-5 text-slate-400" />
        <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      </div>
      {children}
    </article>
  );
}

function MiniMetric({ label, value, className = "border-slate-200 bg-slate-50", valueClassName = "text-slate-950" }) {
  return (
    <div className={`rounded-xl border px-4 py-3 ${className}`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${valueClassName}`}>{value}</p>
    </div>
  );
}

function TodayItem({ title, description, action, actionClassName, onClick }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <button className={`rounded-lg border px-3 py-2 text-xs font-medium shadow-sm transition ${actionClassName}`} type="button" onClick={onClick}>
        {action}
      </button>
    </div>
  );
}

function EmptyPanel({ message }) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6">
      <p className="text-sm font-medium text-slate-700">{message}</p>
      <p className="mt-2 text-sm text-slate-500">This area will update once records are added.</p>
    </div>
  );
}
