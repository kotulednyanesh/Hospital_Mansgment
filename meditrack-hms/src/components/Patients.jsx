
// import { useEffect, useState } from "react";
// import { supabase } from "../lib/supabase";
// import {
//     Search, UserPlus, Trash2, Pencil, X, RefreshCw, Save
// } from "lucide-react";

// const emptyForm = {
//     full_name: "",
//     patient_id: "",
//     age: "",
//     gender: "",
//     phone: "",
//     email: "",
//     address: ""
// };

// export default function Patients() {
//     const [patients, setPatients] = useState([]);
//     const [search, setSearch] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");
//     const [editingId, setEditingId] = useState(null);
//     const [form, setForm] = useState(emptyForm);

//     async function loadPatients() {
//         if (!supabase) {
//             setError("Supabase credentials missing.");
//             return;
//         }

//         setLoading(true);
//         const { data, error } = await supabase
//             .from("patients")
//             .select("*")
//             .order("created_at", { ascending: false });

//         if (error) setError(error.message);
//         else {
//             setPatients(data || []);
//             setError("");
//         }

//         setLoading(false);
//     }

//     useEffect(() => {
//         loadPatients();
//     }, []);

//     function updateField(e) {
//         setForm({
//             ...form,
//             [e.target.name]: e.target.value
//         });
//     }

//     async function handleSubmit(e) {
//         e.preventDefault();
//         setLoading(true);
//         setError("");
//         setSuccess("");

//         const payload = {
//             ...form,
//             age: form.age ? Number(form.age) : null
//         };

//         let result;

//         if (editingId) {
//             result = await supabase
//                 .from("patients")
//                 .update(payload)
//                 .eq("id", editingId);
//         } else {
//             result = await supabase
//                 .from("patients")
//                 .insert([payload]);
//         }

//         if (result.error) {
//             setError(result.error.message);
//         } else {
//             setSuccess(editingId
//                 ? "Patient updated successfully!"
//                 : "Patient added successfully!"
//             );

//             setForm(emptyForm);
//             setEditingId(null);
//             await loadPatients();
//         }

//         setLoading(false);
//     }

//     function editPatient(patient) {
//         setEditingId(patient.id);
//         setForm({
//             full_name: patient.full_name || "",
//             patient_id: patient.patient_id || "",
//             age: patient.age ?? "",
//             gender: patient.gender || "",
//             phone: patient.phone || "",
//             email: patient.email || "",
//             address: patient.address || ""
//         });

//         setSuccess("");
//         setError("");
//         window.scrollTo({ top: 0, behavior: "smooth" });
//     }

//     function cancelEdit() {
//         setEditingId(null);
//         setForm(emptyForm);
//         setError("");
//     }

//     async function deletePatient(id) {
//         if (!window.confirm("Are you sure you want to delete this patient?")) {
//             return;
//         }

//         const { error } = await supabase
//             .from("patients")
//             .delete()
//             .eq("id", id);

//         if (error) setError(error.message);
//         else {
//             setSuccess("Patient deleted successfully!");
//             await loadPatients();
//         }
//     }

//     const filtered = patients.filter(p =>
//         `${p.full_name} ${p.patient_id} ${p.phone || ""}`
//             .toLowerCase()
//             .includes(search.toLowerCase())
//     );

//     const field =
//         "w-full border border-[#DCE6E7] rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500";

//     return (
//         <div className="space-y-6">

//             <div className="flex justify-between items-center flex-wrap gap-3">
//                 <div>
//                     <h2 className="text-2xl font-bold text-[#0F3D3E]">
//                         Patients
//                     </h2>
//                     <p className="text-sm text-slate-500">
//                         Patient registration and records
//                     </p>
//                 </div>

//                 <button
//                     onClick={loadPatients}
//                     className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg"
//                 >
//                     <RefreshCw size={18} /> Refresh
//                 </button>
//             </div>

//             {error && (
//                 <p className="bg-red-50 text-red-700 p-3 rounded-lg">
//                     {error}
//                 </p>
//             )}

//             {success && (
//                 <p className="bg-green-50 text-green-700 p-3 rounded-lg">
//                     {success}
//                 </p>
//             )}

//             {/* ADD / EDIT FORM */}
//             <form
//                 onSubmit={handleSubmit}
//                 className="bg-white border rounded-2xl p-5 space-y-4"
//             >
//                 <h3 className="font-bold flex items-center gap-2 text-[#0F3D3E]">
//                     {editingId ? <Pencil size={20} /> : <UserPlus size={20} />}
//                     {editingId ? "Edit Patient" : "Register New Patient"}
//                 </h3>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

//                     <input
//                         required
//                         name="patient_id"
//                         placeholder="Patient ID"
//                         className={field}
//                         value={form.patient_id}
//                         onChange={updateField}
//                     />

//                     <input
//                         required
//                         name="full_name"
//                         placeholder="Full Name"
//                         className={field}
//                         value={form.full_name}
//                         onChange={updateField}
//                     />

//                     <input
//                         type="number"
//                         min="0"
//                         max="120"
//                         name="age"
//                         placeholder="Age"
//                         className={field}
//                         value={form.age}
//                         onChange={updateField}
//                     />

//                     <select
//                         name="gender"
//                         className={field}
//                         value={form.gender}
//                         onChange={updateField}
//                     >
//                         <option value="">Select Gender</option>
//                         <option>Male</option>
//                         <option>Female</option>
//                         <option>Other</option>
//                     </select>

//                     <input
//                         name="phone"
//                         placeholder="Phone"
//                         className={field}
//                         value={form.phone}
//                         onChange={updateField}
//                     />

//                     <input
//                         type="email"
//                         name="email"
//                         placeholder="Email"
//                         className={field}
//                         value={form.email}
//                         onChange={updateField}
//                     />
//                 </div>

//                 <textarea
//                     name="address"
//                     placeholder="Address"
//                     className={field}
//                     value={form.address}
//                     onChange={updateField}
//                 />

//                 <div className="flex gap-3 flex-wrap">
//                     <button
//                         disabled={loading}
//                         className="flex items-center gap-2 bg-[#0D9488] text-white rounded-lg px-6 py-3 font-semibold disabled:opacity-50"
//                     >
//                         <Save size={18} />
//                         {loading
//                             ? "Please wait..."
//                             : editingId
//                                 ? "Update Patient"
//                                 : "Add Patient"}
//                     </button>

//                     {editingId && (
//                         <button
//                             type="button"
//                             onClick={cancelEdit}
//                             className="flex items-center gap-2 border rounded-lg px-5 py-3"
//                         >
//                             <X size={18} /> Cancel
//                         </button>
//                     )}
//                 </div>
//             </form>

//             {/* PATIENT LIST */}
//             <div className="bg-white border rounded-2xl p-5 space-y-4">

//                 <div className="flex items-center gap-3 border rounded-lg px-3">
//                     <Search size={18} className="text-slate-400" />
//                     <input
//                         className="flex-1 p-3 outline-none"
//                         placeholder="Search patients..."
//                         value={search}
//                         onChange={e => setSearch(e.target.value)}
//                     />
//                 </div>

//                 <p className="text-sm text-slate-500">
//                     Total Patients: <b>{patients.length}</b>
//                 </p>

//                 <div className="overflow-x-auto">
//                     <table className="w-full min-w-[800px] text-left">
//                         <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
//                             <tr>
//                                 <th className="p-3">Patient ID</th>
//                                 <th className="p-3">Name</th>
//                                 <th className="p-3">Age</th>
//                                 <th className="p-3">Gender</th>
//                                 <th className="p-3">Phone</th>
//                                 <th className="p-3">Actions</th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {filtered.map(p => (
//                                 <tr key={p.id} className="border-t">
//                                     <td className="p-3">{p.patient_id}</td>
//                                     <td className="p-3 font-medium">{p.full_name}</td>
//                                     <td className="p-3">{p.age ?? "—"}</td>
//                                     <td className="p-3">{p.gender || "—"}</td>
//                                     <td className="p-3">{p.phone || "—"}</td>

//                                     <td className="p-3">
//                                         <div className="flex gap-3">
//                                             <button
//                                                 type="button"
//                                                 onClick={() => editPatient(p)}
//                                                 title="Edit Patient"
//                                                 className="text-teal-700 hover:text-teal-900"
//                                             >
//                                                 <Pencil size={19} />
//                                             </button>

//                                             <button
//                                                 type="button"
//                                                 onClick={() => deletePatient(p.id)}
//                                                 title="Delete Patient"
//                                                 className="text-red-600 hover:text-red-800"
//                                             >
//                                                 <Trash2 size={19} />
//                                             </button>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 {!loading && filtered.length === 0 && (
//                     <p className="text-center p-5 text-slate-500">
//                         No patients found.
//                     </p>
//                 )}
//             </div>
//         </div>
//     );
// }



import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

import {
    Search,
    UserPlus,
    Trash2,
    Pencil,
    X,
    RefreshCw,
    Save
} from "lucide-react";

const emptyForm = {
    full_name: "",
    patient_id: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: ""
};

export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    // LOAD PATIENTS
    async function loadPatients() {
        setLoading(true);
        setError("");

        try {
            const { data, error } = await supabase
                .from("patients")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;

            setPatients(data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPatients();
    }, []);

    // UPDATE FORM
    function updateField(e) {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    }

    // RESET FORM
    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
    }

    // ADD / UPDATE PATIENT
    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const patientId = form.patient_id.trim();

            // CHECK DUPLICATE PATIENT ID
            let duplicateQuery = supabase
                .from("patients")
                .select("id")
                .eq("patient_id", patientId);

            if (editingId) {
                duplicateQuery = duplicateQuery.neq("id", editingId);
            }

            const { data: duplicate, error: duplicateError } =
                await duplicateQuery;

            if (duplicateError) throw duplicateError;

            if (duplicate && duplicate.length > 0) {
                throw new Error("Patient ID already exists!");
            }

            const payload = {
                ...form,
                patient_id: patientId,
                full_name: form.full_name.trim(),
                age: form.age ? Number(form.age) : null
            };

            let result;

            if (editingId) {
                result = await supabase
                    .from("patients")
                    .update(payload)
                    .eq("id", editingId);
            } else {
                result = await supabase
                    .from("patients")
                    .insert([payload]);
            }

            if (result.error) throw result.error;

            setSuccess(
                editingId
                    ? "Patient updated successfully!"
                    : "Patient added successfully!"
            );

            resetForm();
            await loadPatients();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // EDIT PATIENT
    function editPatient(patient) {
        setEditingId(patient.id);

        setForm({
            full_name: patient.full_name || "",
            patient_id: patient.patient_id || "",
            age: patient.age ?? "",
            gender: patient.gender || "",
            phone: patient.phone || "",
            email: patient.email || "",
            address: patient.address || ""
        });

        setSuccess("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // DELETE PATIENT
    async function deletePatient(id) {
        if (!window.confirm("Are you sure you want to delete this patient?")) {
            return;
        }

        setDeletingId(id);
        setError("");
        setSuccess("");

        try {
            const { error } = await supabase
                .from("patients")
                .delete()
                .eq("id", id);

            if (error) throw error;

            setSuccess("Patient deleted successfully!");

            if (editingId === id) {
                resetForm();
            }

            await loadPatients();

        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    // SEARCH
    const filtered = patients.filter(p =>
        [
            p.full_name,
            p.patient_id,
            p.phone,
            p.email
        ]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const field =
        "w-full border border-[#DCE6E7] rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500";

    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center flex-wrap gap-3">

                <div>
                    <h2 className="text-2xl font-bold text-[#0F3D3E]">
                        Patients
                    </h2>

                    <p className="text-sm text-slate-500">
                        Patient registration and records
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadPatients}
                    disabled={loading}
                    className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg disabled:opacity-50"
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>

            </div>

            {/* MESSAGES */}
            {error && (
                <p className="bg-red-50 text-red-700 p-3 rounded-lg">
                    {error}
                </p>
            )}

            {success && (
                <p className="bg-green-50 text-green-700 p-3 rounded-lg">
                    {success}
                </p>
            )}

            {/* PATIENT FORM */}
            <form
                onSubmit={handleSubmit}
                className="bg-white border rounded-2xl p-5 space-y-4"
            >

                <h3 className="font-bold flex items-center gap-2 text-[#0F3D3E]">

                    {editingId
                        ? <Pencil size={20} />
                        : <UserPlus size={20} />
                    }

                    {editingId
                        ? "Edit Patient"
                        : "Register New Patient"
                    }

                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    <input
                        required
                        name="patient_id"
                        placeholder="Patient ID"
                        className={field}
                        value={form.patient_id}
                        onChange={updateField}
                    />

                    <input
                        required
                        name="full_name"
                        placeholder="Full Name"
                        className={field}
                        value={form.full_name}
                        onChange={updateField}
                    />

                    <input
                        type="number"
                        min="0"
                        max="120"
                        name="age"
                        placeholder="Age"
                        className={field}
                        value={form.age}
                        onChange={updateField}
                    />

                    <select
                        name="gender"
                        className={field}
                        value={form.gender}
                        onChange={updateField}
                    >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>

                    <input
                        name="phone"
                        placeholder="Phone"
                        className={field}
                        value={form.phone}
                        onChange={updateField}
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        className={field}
                        value={form.email}
                        onChange={updateField}
                    />

                </div>

                <textarea
                    name="address"
                    placeholder="Address"
                    className={field}
                    value={form.address}
                    onChange={updateField}
                />

                <div className="flex gap-3 flex-wrap">

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-[#0D9488] text-white rounded-lg px-6 py-3 font-semibold disabled:opacity-50"
                    >
                        <Save size={18} />

                        {loading
                            ? "Please wait..."
                            : editingId
                                ? "Update Patient"
                                : "Add Patient"
                        }

                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="flex items-center gap-2 border rounded-lg px-5 py-3"
                        >
                            <X size={18} />
                            Cancel
                        </button>
                    )}

                </div>

            </form>

            {/* PATIENT LIST */}
            <div className="bg-white border rounded-2xl p-5 space-y-4">

                <div className="flex items-center gap-3 border rounded-lg px-3">

                    <Search size={18} className="text-slate-400" />

                    <input
                        className="flex-1 p-3 outline-none"
                        placeholder="Search by name, ID, phone or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                </div>

                <p className="text-sm text-slate-500">
                    Total Patients: <b>{patients.length}</b>
                </p>

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[1000px] text-left">

                        <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
                            <tr>
                                <th className="p-3">Patient ID</th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Age</th>
                                <th className="p-3">Gender</th>
                                <th className="p-3">Phone</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtered.map(p => (

                                <tr key={p.id} className="border-t">

                                    <td className="p-3">{p.patient_id}</td>

                                    <td className="p-3 font-medium">
                                        {p.full_name}
                                    </td>

                                    <td className="p-3">
                                        {p.age ?? "—"}
                                    </td>

                                    <td className="p-3">
                                        {p.gender || "—"}
                                    </td>

                                    <td className="p-3">
                                        {p.phone || "—"}
                                    </td>

                                    <td className="p-3">
                                        {p.email || "—"}
                                    </td>

                                    <td className="p-3">

                                        <div className="flex gap-3">

                                            <button
                                                type="button"
                                                onClick={() => editPatient(p)}
                                                title="Edit Patient"
                                                className="text-teal-700"
                                            >
                                                <Pencil size={19} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deletePatient(p.id)}
                                                disabled={deletingId === p.id}
                                                title="Delete Patient"
                                                className="text-red-600 disabled:opacity-50"
                                            >
                                                {deletingId === p.id
                                                    ? "..."
                                                    : <Trash2 size={19} />
                                                }
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {!loading && filtered.length === 0 && (
                    <p className="text-center p-5 text-slate-500">
                        No patients found.
                    </p>
                )}

            </div>

        </div>
    );
}
