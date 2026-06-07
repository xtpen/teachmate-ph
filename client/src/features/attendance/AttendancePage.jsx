import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clock, Loader2, Save, ShieldCheck, UserX } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { api } from "../../lib/api.js";

const statusOptions = [
  { value: "PRESENT", label: "Present", icon: Check, className: "border-green-200 bg-green-50 text-green-700" },
  { value: "ABSENT", label: "Absent", icon: UserX, className: "border-red-200 bg-red-50 text-red-700" },
  { value: "LATE", label: "Late", icon: Clock, className: "border-amber-200 bg-amber-50 text-amber-700" },
  { value: "EXCUSED", label: "Excused", icon: ShieldCheck, className: "border-blue-200 bg-blue-50 text-blue-700" },
];

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function AttendancePage() {
  const { teacher } = useAuth();
  const isElementary = teacher?.teacherType === "ELEMENTARY";
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [date, setDate] = useState(todayDate());
  const [attendance, setAttendance] = useState([]);
  const [classRecord, setClassRecord] = useState(null);
  const [error, setError] = useState("");
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);

  const loadClasses = useCallback(async () => {
    setIsLoadingClasses(true);
    setError("");
    try {
      const response = await api.get("/classes");
      const nextClasses = response.data.data.classes;
      setClasses(nextClasses);
      if (isElementary && nextClasses.length === 1) {
        setSelectedClassId(nextClasses[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load classes.");
    } finally {
      setIsLoadingClasses(false);
    }
  }, [isElementary]);

  const loadAttendance = useCallback(async (classId, selectedDate) => {
    setIsLoadingAttendance(true);
    setError("");
    try {
      const response = await api.get(`/classes/${classId}/attendance`, { params: { date: selectedDate } });
      setClassRecord(response.data.data.class);
      setAttendance(response.data.data.records);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load attendance.");
    } finally {
      setIsLoadingAttendance(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    if (selectedClassId) {
      loadAttendance(selectedClassId, date);
    } else {
      setAttendance([]);
      setClassRecord(null);
    }
  }, [date, loadAttendance, selectedClassId]);

  function updateStatus(studentId, status) {
    setAttendance((current) => current.map((record) => (
      record.student.id === studentId ? { ...record, status: record.status === status ? null : status } : record
    )));
  }

  function updateRemarks(studentId, remarks) {
    setAttendance((current) => current.map((record) => record.student.id === studentId ? { ...record, remarks } : record));
  }

  function markAllPresent() {
    setAttendance((current) => current.map((record) => ({ ...record, status: "PRESENT" })));
  }

  async function saveAttendance() {
    if (!selectedClassId) return;
    if (attendance.some((record) => !record.status)) {
      setError("Please mark every student before saving attendance.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      await api.put(`/classes/${selectedClassId}/attendance`, {
        date,
        records: attendance.map((record) => ({
          studentId: record.student.id,
          status: record.status,
          remarks: record.remarks,
        })),
      });
      setShowSavedModal(true);
      await loadAttendance(selectedClassId, date);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save attendance.");
    } finally {
      setIsSaving(false);
    }
  }

  const counts = useMemo(() => {
    return attendance.reduce((summary, record) => {
      const key = record.status || "UNMARKED";
      summary[key] = (summary[key] || 0) + 1;
      return summary;
    }, {});
  }, [attendance]);

  const needsClassSetup = !isLoadingClasses && isElementary && classes.length === 0;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">Attendance monitoring</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">{isElementary ? "My Class Attendance" : "Class Attendance"}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">Mark students as present, absent, late, or excused for the selected date.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[520px]">
          {!isElementary ? (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Class</span>
              <select className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100" value={selectedClassId} onChange={(event) => setSelectedClassId(event.target.value)}>
                <option value="">Choose class</option>
                {classes.map((classItem) => <option key={classItem.id} value={classItem.id}>{classItem.name}</option>)}
              </select>
            </label>
          ) : null}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Date</span>
            <input className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </div>
      </section>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      {isLoadingClasses ? (
        <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading classes...</div>
      ) : needsClassSetup ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Set up your main class first before marking attendance.</div>
      ) : !selectedClassId ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Choose a class to start marking attendance.</div>
      ) : (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-950">{classRecord?.name || "Attendance"}</h3>
              <p className="mt-1 text-sm text-slate-500">{attendance.length} students - {date}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <span key={option.value} className={`rounded-full border px-3 py-1 text-xs font-medium ${option.className}`}>{option.label}: {counts[option.value] || 0}</span>
              ))}
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">Unmarked: {counts.UNMARKED || 0}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50" type="button" onClick={markAllPresent}>Mark all Present</button>
            <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70" type="button" onClick={saveAttendance} disabled={isSaving || attendance.length === 0}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? "Saving..." : "Save Attendance"}
            </button>
          </div>

          {isLoadingAttendance ? (
            <div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading attendance...</div>
          ) : attendance.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No students yet. Add students to this class first.</div>
          ) : (
            <div className="mt-5 space-y-3">
              {attendance.map((record) => (
                <article key={record.student.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="grid gap-4 xl:grid-cols-[1fr_auto_320px] xl:items-center">
                    <div>
                      <p className="font-medium text-slate-950">{record.student.lastName}, {record.student.firstName} {record.student.middleName || ""}</p>
                      <p className="mt-1 text-xs text-slate-500">{record.student.learnerRef || "No LRN"}{record.status ? "" : " - Not marked yet"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {statusOptions.map((option) => {
                        const Icon = option.icon;
                        const active = record.status === option.value;
                        return (
                          <button key={option.value} className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${active ? option.className : "border-slate-200 text-slate-600 hover:bg-slate-50"}`} type="button" onClick={() => updateStatus(record.student.id, option.value)}>
                            <Icon className="h-4 w-4" />
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    <input className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100" placeholder="Remarks optional" value={record.remarks} onChange={(event) => updateRemarks(record.student.id, event.target.value)} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {showSavedModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4 py-6">
          <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-700">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-950">Attendance saved successfully</h3>
            <p className="mt-2 text-sm text-slate-500">Your attendance records for this date have been saved.</p>
            <button
              className="mt-5 w-full rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-800"
              onClick={() => setShowSavedModal(false)}
              type="button"
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
