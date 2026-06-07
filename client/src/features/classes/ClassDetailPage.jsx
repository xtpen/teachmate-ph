import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { api } from "../../lib/api.js";

const initialForm = {
  firstName: "",
  middleName: "",
  lastName: "",
  learnerRef: "",
  sex: "",
  age: "",
  contactNumber: "",
  learningModality: "",
  remarks: "",
  houseNumberAndStreet: "",
  barangay: "",
  cityMunicipality: "",
  province: "",
  fatherName: "",
  fatherContactNumber: "",
  motherName: "",
  motherContactNumber: "",
  guardianName: "",
  guardianRelationship: "",
  guardianContactNumber: "",
  schoolName: "",
  gradeLevel: "",
  section: "",
  previousSchool: "",
};

const rowsPerPage = 10;

export function ClassDetailPage() {
  const { classId } = useParams();
  const [classRecord, setClassRecord] = useState(null);
  const [students, setStudents] = useState([]);
  const [viewedStudentId, setViewedStudentId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [recordForm, setRecordForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecordEditing, setIsRecordEditing] = useState(false);
  const [isRecordSaving, setIsRecordSaving] = useState(false);
  const [deletingStudentId, setDeletingStudentId] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false);

  const loadClass = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await api.get(`/classes/${classId}`);
      const nextClass = response.data.data.class;
      setClassRecord(nextClass);
      setStudents(nextClass.students || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load class details.");
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    loadClass();
  }, [loadClass]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updateRecordField(event) {
    const { name, value } = event.target;
    setRecordForm((current) => ({ ...current, [name]: value }));
  }

  function openAddStudent() {
    setForm(initialForm);
    setIsStudentFormOpen(true);
  }

  function closeStudentForm() {
    setIsStudentFormOpen(false);
    setForm(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await api.post(`/classes/${classId}/students`, form);
      const savedStudent = response.data.data.student;

      setStudents((current) => [...current, savedStudent].sort(sortStudents));
      closeStudentForm();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save student.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function startRecordEdit(student) {
    setRecordForm(studentToForm(student));
    setIsRecordEditing(true);
  }

  function cancelRecordEdit(student) {
    setRecordForm(studentToForm(student));
    setIsRecordEditing(false);
  }

  async function saveRecordEdit(student) {
    setError("");
    setSuccessMessage("");
    setIsRecordSaving(true);
    try {
      const response = await api.put(`/classes/${classId}/students/${student.id}`, recordForm);
      const savedStudent = response.data.data.student;
      setStudents((current) => current.map((item) => (item.id === savedStudent.id ? savedStudent : item)).sort(sortStudents));
      setRecordForm(studentToForm(savedStudent));
      setIsRecordEditing(false);
      setSuccessMessage("Changes are saved successfully.");
      window.setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save student.");
    } finally {
      setIsRecordSaving(false);
    }
  }

  function askDeleteStudent(student) {
    setStudentToDelete(student);
  }

  async function confirmDeleteStudent() {
    if (!studentToDelete) return;

    setError("");
    setDeletingStudentId(studentToDelete.id);
    try {
      await api.delete(`/classes/${classId}/students/${studentToDelete.id}`);
      setStudents((current) => current.filter((student) => student.id !== studentToDelete.id));
      setViewedStudentId((current) => (current === studentToDelete.id ? null : current));
      setStudentToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete student.");
    } finally {
      setDeletingStudentId(null);
    }
  }

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const text = [
        student.firstName,
        student.middleName,
        student.lastName,
        student.learnerRef,
        student.sex,
        student.contactNumber,
        student.learningModality,
        student.remarks,
      ].join(" ").toLowerCase();
      return text.includes(search.toLowerCase());
    });
  }, [search, students]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / rowsPerPage));
  const pagedStudents = filteredStudents.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const viewedStudent = students.find((student) => student.id === viewedStudentId) || null;

  if (isLoading) {
    return <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading class...</div>;
  }

  return (
    <div className="-mx-4 -my-6 min-h-[calc(100vh-5rem)] bg-brand-50 px-4 py-8 lg:-mx-8 lg:px-10">
      <div className="mx-auto max-w-[1380px]">
        {viewedStudent ? (
          <StudentRecordPage
            student={viewedStudent}
            form={recordForm}
            error={error}
            isEditing={isRecordEditing}
            isSaving={isRecordSaving}
            onBack={() => {
              setIsRecordEditing(false);
              setViewedStudentId(null);
            }}
            onEdit={() => startRecordEdit(viewedStudent)}
            onCancelEdit={() => cancelRecordEdit(viewedStudent)}
            onSaveEdit={() => saveRecordEdit(viewedStudent)}
            onChange={updateRecordField}
            onDelete={() => askDeleteStudent(viewedStudent)}
            isDeleting={deletingStudentId === viewedStudent.id}
          />
        ) : (
          <RosterPage
            classRecord={classRecord}
            students={students}
            filteredStudents={filteredStudents}
            pagedStudents={pagedStudents}
            page={page}
            totalPages={totalPages}
            search={search}
            error={error}
            deletingStudentId={deletingStudentId}
            onSearch={setSearch}
            onPageChange={setPage}
            onAddStudent={openAddStudent}
            onViewStudent={setViewedStudentId}
          />
        )}
      </div>

      {isStudentFormOpen ? (
        <StudentFormModal
          form={form}
          isSubmitting={isSubmitting}
          onChange={updateField}
          onClose={closeStudentForm}
          onSubmit={handleSubmit}
        />
      ) : null}

      {studentToDelete ? (
        <DeleteStudentModal
          student={studentToDelete}
          isDeleting={Boolean(deletingStudentId)}
          onCancel={() => setStudentToDelete(null)}
          onConfirm={confirmDeleteStudent}
        />
      ) : null}

      {successMessage ? (
        <div className="fixed right-8 top-24 z-50 rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-900 shadow-[0_14px_34px_rgba(15,23,42,0.12)]">
          {successMessage}
        </div>
      ) : null}
    </div>
  );
}

function RosterPage({
  classRecord,
  students,
  filteredStudents,
  pagedStudents,
  page,
  totalPages,
  search,
  error,
  onSearch,
  onPageChange,
  onAddStudent,
  onViewStudent,
}) {
  return (
    <div className="space-y-6">
      <section>
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:text-brand-800" to="/classes">
          <ArrowLeft className="h-4 w-4" /> Back to classes
        </Link>
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-slate-950">{classRecord?.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{classRecord?.subject} - {classRecord?.gradeLevel} - School Year {classRecord?.schoolYear}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:items-center">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-800"
              onClick={onAddStudent}
              type="button"
            >
              <Plus className="h-4 w-4" />
              Add Student
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-100 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900 transition hover:border-teal-200 hover:bg-teal-100"
              title="Excel import is planned for a later pass."
              type="button"
            >
              <Upload className="h-4 w-4" />
              Import Excel
            </button>
            <div className="relative sm:min-w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100"
                placeholder="Search students"
                value={search}
                onChange={(event) => onSearch(event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <section className="rounded-[22px] border border-slate-100 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.09)]">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-950">Students</h3>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">{students.length} total</span>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">No students yet</p>
            <p className="mt-1 text-sm text-slate-500">Add students to use class records.</p>
          </div>
        ) : (
          <>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="min-w-[980px] w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-5 py-4 font-medium">Student Name</th>
                    <th className="px-5 py-4 font-medium">LRN</th>
                    <th className="px-5 py-4 font-medium">Sex</th>
                    <th className="px-5 py-4 font-medium">Age</th>
                    <th className="px-5 py-4 font-medium">Contact No.</th>
                    <th className="px-5 py-4 font-medium">Learning Modality</th>
                    <th className="px-5 py-4 font-medium">Remarks</th>
                    <th className="px-5 py-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {pagedStudents.map((student) => (
                    <tr key={student.id} className="transition hover:bg-brand-50/40">
                      <td className="px-5 py-4 font-medium text-slate-950">{rosterName(student)}</td>
                      <td className="px-5 py-4 text-slate-600">{student.learnerRef || "-"}</td>
                      <td className="px-5 py-4 text-slate-600">{student.sex || "-"}</td>
                      <td className="px-5 py-4 text-slate-600">{student.age || "-"}</td>
                      <td className="px-5 py-4 text-slate-600">{student.contactNumber || "-"}</td>
                      <td className="px-5 py-4 text-slate-600">{student.learningModality || "-"}</td>
                      <td className="max-w-48 px-5 py-4 text-slate-600">
                        <span className="block truncate">{student.remarks || "-"}</span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          className="inline-flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-xs font-medium text-brand-900 transition hover:border-brand-200 hover:bg-brand-100"
                          type="button"
                          onClick={() => onViewStudent(student.id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Student
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <button className="rounded-xl border border-slate-300 bg-white p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40" type="button" disabled={page === 1} onClick={() => onPageChange((current) => Math.max(1, current - 1))} aria-label="Previous page">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).slice(0, 4).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    className={`h-9 w-9 rounded-xl border text-sm font-medium transition ${page === pageNumber ? "border-brand-300 bg-brand-50 text-brand-800" : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"}`}
                    type="button"
                    onClick={() => onPageChange(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button className="rounded-xl border border-slate-300 bg-white p-2 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40" type="button" disabled={page === totalPages} onClick={() => onPageChange((current) => Math.min(totalPages, current + 1))} aria-label="Next page">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <span className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600">{rowsPerPage} per page</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function StudentRecordPage({ student, form, error, isEditing, isSaving, onBack, onEdit, onCancelEdit, onSaveEdit, onChange, onDelete, isDeleting }) {
  return (
    <div className="space-y-6">
      <button className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:text-brand-800" type="button" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Back to student list
      </button>

      {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      <section className="rounded-[22px] border border-slate-100 bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.09)]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <p className="text-sm font-medium text-brand-700">Student Record</p>
            {isEditing ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <InlineField label="First Name" name="firstName" value={form.firstName} onChange={onChange} required />
                <InlineField label="Middle Name" name="middleName" value={form.middleName} onChange={onChange} />
                <InlineField label="Last Name" name="lastName" value={form.lastName} onChange={onChange} required />
                <InlineField label="LRN" name="learnerRef" value={form.learnerRef} onChange={onChange} />
              </div>
            ) : (
              <>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">{fullName(student)}</h2>
                <p className="mt-2 text-sm text-slate-500">{student.learnerRef || "No LRN yet"}</p>
              </>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            {isEditing ? (
              <>
                <button className="inline-flex min-w-40 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70" type="button" onClick={onSaveEdit} disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}
                  Save Changes
                </button>
                <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" type="button" onClick={onCancelEdit} disabled={isSaving}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-100 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900 transition hover:border-teal-200 hover:bg-teal-100" type="button" onClick={onEdit}>
                <Pencil className="h-4 w-4" />
                Edit Student
              </button>
            )}
            <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-900 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60" type="button" onClick={onDelete} disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Delete from Class
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <RecordSection title="Basic Information" defaultOpen>
          <RecordField label="Sex" name="sex" value={student.sex} editValue={form.sex} isEditing={isEditing} onChange={onChange} as="select" options={["Male", "Female"]} />
          <RecordField label="Age" name="age" value={student.age} editValue={form.age} isEditing={isEditing} onChange={onChange} inputMode="numeric" />
          <RecordField label="Contact No." name="contactNumber" value={student.contactNumber} editValue={form.contactNumber} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Learning Modality" name="learningModality" value={student.learningModality} editValue={form.learningModality} isEditing={isEditing} onChange={onChange} as="select" options={["Face-to-Face", "Modular"]} />
          <RecordField label="Remarks" name="remarks" value={student.remarks} editValue={form.remarks} isEditing={isEditing} onChange={onChange} as="textarea" wide />
        </RecordSection>

        <RecordSection title="Address" defaultOpen>
          <RecordField label="House No. and Street" name="houseNumberAndStreet" value={student.houseNumberAndStreet} editValue={form.houseNumberAndStreet} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Barangay" name="barangay" value={student.barangay} editValue={form.barangay} isEditing={isEditing} onChange={onChange} />
          <RecordField label="City/Municipality" name="cityMunicipality" value={student.cityMunicipality} editValue={form.cityMunicipality} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Province" name="province" value={student.province} editValue={form.province} isEditing={isEditing} onChange={onChange} />
        </RecordSection>

        <RecordSection title="Parents" defaultOpen>
          <RecordField label="Father's Name" name="fatherName" value={student.fatherName} editValue={form.fatherName} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Father's Contact No." name="fatherContactNumber" value={student.fatherContactNumber} editValue={form.fatherContactNumber} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Mother's Name" name="motherName" value={student.motherName} editValue={form.motherName} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Mother's Contact No." name="motherContactNumber" value={student.motherContactNumber} editValue={form.motherContactNumber} isEditing={isEditing} onChange={onChange} />
        </RecordSection>

        <RecordSection title="Guardian" defaultOpen>
          <RecordField label="Guardian Name" name="guardianName" value={student.guardianName} editValue={form.guardianName} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Relationship" name="guardianRelationship" value={student.guardianRelationship} editValue={form.guardianRelationship} isEditing={isEditing} onChange={onChange} />
          <RecordField label="Guardian Contact No." name="guardianContactNumber" value={student.guardianContactNumber} editValue={form.guardianContactNumber} isEditing={isEditing} onChange={onChange} />
        </RecordSection>

      </section>
    </div>
  );
}

function StudentFormModal({ form, isSubmitting, onChange, onClose, onSubmit }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4 py-6">
      <form className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[22px] border border-slate-200 bg-white p-5 shadow-xl" onSubmit={onSubmit}>
        <div className="sticky top-0 z-10 -mx-5 -mt-5 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-950">
            <UserPlus className="h-5 w-5 text-brand-700" />
            Add Student
          </h3>
          <button
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            onClick={onClose}
            type="button"
            aria-label="Close student form"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 space-y-5">
          <FormSection title="Basic Information">
            <TextField label="First Name" name="firstName" value={form.firstName} onChange={onChange} placeholder="Maria" />
            <TextField label="Middle Name" name="middleName" value={form.middleName} onChange={onChange} placeholder="Santos" required={false} />
            <TextField label="Last Name" name="lastName" value={form.lastName} onChange={onChange} placeholder="Reyes" />
            <TextField label="LRN" name="learnerRef" value={form.learnerRef} onChange={onChange} placeholder="Learner Reference Number" required={false} />
            <SelectField label="Sex" name="sex" value={form.sex} onChange={onChange} required={false}>
              <option value="">Select sex</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </SelectField>
            <TextField label="Age" name="age" inputMode="numeric" value={form.age} onChange={onChange} placeholder="8" required={false} />
            <TextField label="Contact No." name="contactNumber" value={form.contactNumber} onChange={onChange} placeholder="Parent or guardian contact" required={false} />
            <SelectField label="Learning Modality" name="learningModality" value={form.learningModality} onChange={onChange} required={false}>
              <option value="">Select modality</option>
              <option value="Face-to-Face">Face-to-Face</option>
              <option value="Modular">Modular</option>
            </SelectField>
            <TextArea className="sm:col-span-2" label="Remarks" name="remarks" value={form.remarks} onChange={onChange} placeholder="Health notes, reading support, pickup notes, or other teacher remarks" required={false} />
          </FormSection>

          <FormSection title="Address">
            <TextField label="House No. and Street" name="houseNumberAndStreet" value={form.houseNumberAndStreet} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Barangay" name="barangay" value={form.barangay} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="City/Municipality" name="cityMunicipality" value={form.cityMunicipality} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Province" name="province" value={form.province} onChange={onChange} placeholder="Optional" required={false} />
          </FormSection>

          <FormSection title="Parents">
            <TextField label="Father's Name" name="fatherName" value={form.fatherName} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Father's Contact No." name="fatherContactNumber" value={form.fatherContactNumber} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Mother's Name" name="motherName" value={form.motherName} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Mother's Contact No." name="motherContactNumber" value={form.motherContactNumber} onChange={onChange} placeholder="Optional" required={false} />
          </FormSection>

          <FormSection title="Guardian">
            <TextField label="Guardian Name" name="guardianName" value={form.guardianName} onChange={onChange} placeholder="Optional" required={false} />
            <TextField label="Relationship" name="guardianRelationship" value={form.guardianRelationship} onChange={onChange} placeholder="Aunt, grandparent, sibling" required={false} />
            <TextField label="Guardian Contact No." name="guardianContactNumber" value={form.guardianContactNumber} onChange={onChange} placeholder="Optional" required={false} />
          </FormSection>

        </div>
        <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {isSubmitting ? "Saving..." : "Add Student"}
        </button>
      </form>
    </div>
  );
}

function DeleteStudentModal({ student, isDeleting, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4 py-6">
      <div className="w-full max-w-md rounded-[22px] border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-red-50 p-2 text-red-700">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-950">Delete Student?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to delete {fullName(student)} from this class roster?
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-70"
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function RecordSection({ title, children, className = "" }) {
  return (
    <section className={`rounded-[22px] border border-slate-100 bg-white shadow-[0_14px_34px_rgba(15,23,42,0.09)] ${className}`}>
      <div className="px-6 py-5 text-base font-semibold text-slate-950">{title}</div>
      <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2 xl:grid-cols-2">{children}</div>
    </section>
  );
}

function DetailItem({ label, value, wide = false }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-800">{value || "-"}</p>
    </div>
  );
}

function RecordField({ label, name, value, editValue, isEditing, onChange, as = "input", options = [], type = "text", inputMode, wide = false }) {
  if (!isEditing) {
    return <DetailItem label={label} value={value} wide={wide} />;
  }

  return (
    <label className={wide ? "sm:col-span-2" : ""}>
      <span className="text-xs font-medium text-slate-500">{label}</span>
      {as === "select" ? (
        <select className={recordInputClassName("bg-white")} name={name} value={editValue} onChange={onChange}>
          <option value="">Select</option>
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : as === "textarea" ? (
        <textarea className={recordInputClassName("min-h-24 resize-y")} name={name} value={editValue} onChange={onChange} />
      ) : (
        <input className={recordInputClassName()} name={name} type={type} inputMode={inputMode} value={editValue} onChange={onChange} />
      )}
    </label>
  );
}

function InlineField({ label, name, value, onChange, required = false }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <input className={recordInputClassName("bg-white")} name={name} value={value} onChange={onChange} required={required} />
    </label>
  );
}

function recordInputClassName(extraClassName = "") {
  return `mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100 ${extraClassName}`;
}

function sortStudents(a, b) {
  return `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
}

function fullName(student) {
  return [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ");
}

function rosterName(student) {
  return [student.lastName, [student.firstName, student.middleName].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

function studentToForm(student) {
  return Object.fromEntries(
    Object.keys(initialForm).map((key) => [key, student[key] === null || student[key] === undefined ? "" : String(student[key])])
  );
}

function FormSection({ title, children }) {
  return (
    <section>
      <h4 className="text-sm font-semibold text-slate-950">{title}</h4>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function fieldClassName(extraClassName = "") {
  return `mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-100 ${extraClassName}`;
}

function TextField({ label, required = true, className = "", ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input className={fieldClassName()} required={required} {...props} />
    </label>
  );
}

function SelectField({ label, required = true, className = "", children, ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <select className={fieldClassName("bg-white")} required={required} {...props}>
        {children}
      </select>
    </label>
  );
}

function TextArea({ label, required = true, className = "", ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea className={fieldClassName("min-h-24 resize-y")} required={required} {...props} />
    </label>
  );
}
