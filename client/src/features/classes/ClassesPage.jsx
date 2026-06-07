import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Search, Users } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { api } from "../../lib/api.js";

const initialForm = {
  name: "",
  subject: "",
  gradeLevel: "",
  section: "",
  schoolYear: "2026-2027",
};

export function ClassesPage() {
  const { teacher } = useAuth();
  const isElementary = teacher?.teacherType === "ELEMENTARY";
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadClasses();
  }, []);

  async function loadClasses() {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get("/classes");
      setClasses(response.data.data.classes);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load classes.");
    } finally {
      setIsLoading(false);
    }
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
      const response = await api.post("/classes", form);
      setClasses((current) => [response.data.data.class, ...current]);
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create class.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const filteredClasses = classes.filter((classItem) => {
    const text = `${classItem.name} ${classItem.subject} ${classItem.gradeLevel} ${classItem.section || ""}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const canCreateClass = !isLoading && (!isElementary || classes.length === 0);
  const shouldShowElementaryClassListFirst = isElementary && (isLoading || classes.length > 0);
  const shouldShowTrailingClassList = !isElementary || (!isLoading && classes.length === 0);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">{isElementary ? "Elementary class setup" : "Class and section management"}</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">{isElementary ? "My Class" : "Classes"}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            {isElementary
              ? "Set up one main advisory class for attendance, grades, lessons, quizzes, and reports."
              : "Create the class sections your teacher account will use for attendance, grades, lessons, quizzes, and reports."}
          </p>
        </div>
        {!isElementary || classes.length > 1 ? (
          <div className="relative max-w-sm lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
              placeholder="Search classes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        ) : null}
      </section>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <section className={`grid gap-6 ${isElementary ? "xl:grid-cols-[1fr_380px]" : "xl:grid-cols-[380px_1fr]"}`}>
        {shouldShowElementaryClassListFirst ? <ClassList /> : null}

        {isLoading && isElementary ? null : canCreateClass ? (
          <form className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
            <h3 className="text-base font-semibold text-slate-950">{isElementary ? "Set Up My Class" : "Create Class"}</h3>
            <div className="mt-4 space-y-4">
              <TextField label="Class Name" name="name" value={form.name} onChange={updateField} placeholder="Grade 6 - Mabini" />
              <TextField label="Subject" name="subject" value={form.subject} onChange={updateField} placeholder={isElementary ? "All Subjects" : "Mathematics"} />
              <div className="grid grid-cols-2 gap-3">
                <TextField label="Grade Level" name="gradeLevel" value={form.gradeLevel} onChange={updateField} placeholder="Grade 6" />
                <TextField label="Section" name="section" value={form.section} onChange={updateField} placeholder="Mabini" required={false} />
              </div>
              <TextField label="School Year" name="schoolYear" value={form.schoolYear} onChange={updateField} placeholder="2026-2027" />
            </div>
            <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {isSubmitting ? "Saving..." : isElementary ? "Save My Class" : "Create Class"}
            </button>
          </form>
        ) : (
          <div className="rounded-lg border border-brand-100 bg-brand-50 p-5">
            <h3 className="text-base font-semibold text-brand-900">One class workspace</h3>
            <p className="mt-2 text-sm leading-6 text-brand-800">Elementary mode keeps TeachMate PH focused on one main class, so daily tools stay simple and easy to use.</p>
          </div>
        )}

        {shouldShowTrailingClassList ? <ClassList /> : null}
      </section>
    </div>
  );

  function ClassList() {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-950">{isElementary ? "Class Workspace" : "Your Classes"}</h3>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">{classes.length} total</span>
          </div>

          {isLoading ? (
            <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading classes...
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">{isElementary ? "No class set up yet" : "No classes yet"}</p>
              <p className="mt-1 text-sm text-slate-500">{isElementary ? "Set up your main class to start adding students." : "Create your first class to start adding students."}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {filteredClasses.map((classItem) => (
                <Link key={classItem.id} to={`/classes/${classItem.id}`} className="rounded-lg border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-950">{classItem.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{classItem.subject} - {classItem.gradeLevel}</p>
                      <p className="mt-1 text-xs text-slate-500">School Year {classItem.schoolYear}</p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm">{classItem._count?.students || 0} students</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
    );
  }
}

function TextField({ label, required = true, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100" required={required} {...props} />
    </label>
  );
}
