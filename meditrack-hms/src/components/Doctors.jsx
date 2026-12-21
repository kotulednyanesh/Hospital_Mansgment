
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
    Search, UserPlus, Pencil, Trash2, RefreshCw, X, Save,
    Stethoscope
} from "lucide-react";

const emptyForm = {
    doctor_id: "",
    full_name: "",
    specialization: "",
    department: "",
    qualification: "",
    experience: "",
    phone: "",
    email: "",
    consultation_fee: "",
    availability: "Available"
};

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadDoctors() {
        if (!supabase) {
            setError("Supabase is not configured.");
            return;
        }

        setLoading(true);

        const { data, error } = await supabase
            .from("doctors")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) setError(error.message);
        else {
            setDoctors(data || []);
            setError("");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadDoctors();
    }, []);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        const payload = {
            ...form,
            experience: Number(form.experience || 0),
            consultation_fee: Number(form.consultation_fee || 0)
        };

        const result = editingId
            ? await supabase.from("doctors").update(payload).eq("id", editingId)
            : await supabase.from("doctors").insert([payload]);

        if (result.error) {
            setError(result.error.message);
        } else {
            setSuccess(editingId
                ? "Doctor updated successfully!"
                : "Doctor added successfully!"
            );
            setForm(emptyForm);
            setEditingId(null);
            await loadDoctors();
        }

        setLoading(false);
    }

    function editDoctor(doctor) {
        setEditingId(doctor.id);
        setForm({
            doctor_id: doctor.doctor_id || "",
            full_name: doctor.full_name || "",
            specialization: doctor.specialization || "",
            department: doctor.department || "",
            qualification: doctor.qualification || "",
            experience: doctor.experience ?? "",
            phone: doctor.phone || "",
            email: doctor.email || "",
            consultation_fee: doctor.consultation_fee ?? "",
            availability: doctor.availability || "Available"
        });

        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function deleteDoctor(id) {
        if (!window.confirm("Delete this doctor?")) return;

        const { error } = await supabase
            .from("doctors")
            .delete()
            .eq("id", id);

        if (error) setError(error.message);
        else {
            setSuccess("Doctor deleted successfully!");
            await loadDoctors();
        }
    }

    const filtered = doctors.filter(d =>
        `${d.full_name} ${d.doctor_id} ${d.department} ${d.specialization}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const field =
        "w-full border border-[#DCE6E7] rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500";

    return (
        <div className="space-y-6">

            <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-[#0F3D3E]">
                        Doctors Management
                    </h2>
                    <p className="text-sm text-slate-500">
                        Manage hospital doctors and specialists
                    </p>
                </div>

                <button
                    onClick={loadDoctors}
                    className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg"
                >
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {error && (
                <p className="bg-red-50 text-red-700 p-3 rounded-lg">{error}</p>
            )}

            {success && (
                <p className="bg-green-50 text-green-700 p-3 rounded-lg">{success}</p>
            )}

            <form onSubmit={handleSubmit}
                className="bg-white border rounded-2xl p-5 space-y-4">

                <h3 className="font-bold text-[#0F3D3E] flex gap-2 items-center">
                    {editingId ? <Pencil size={20} /> : <UserPlus size={20} />}
                    {editingId ? "Edit Doctor" : "Register New Doctor"}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    <input required name="doctor_id" placeholder="Doctor ID (DR001)"
                        className={field} value={form.doctor_id} onChange={handleChange} />

                    <input required name="full_name" placeholder="Doctor Full Name"
                        className={field} value={form.full_name} onChange={handleChange} />

                    <input required name="specialization" placeholder="Specialization"
                        className={field} value={form.specialization} onChange={handleChange} />

                    <select required name="department" className={field}
                        value={form.department} onChange={handleChange}>
                        <option value="">Select Department</option>
                        {["Cardiology", "Neurology", "Orthopedics", "Dermatology",
                            "Pediatrics", "General Medicine", "Gynecology", "ENT"]
                            .map(d => <option key={d}>{d}</option>)}
                    </select>

                    <input name="qualification" placeholder="Qualification (MBBS, MD)"
                        className={field} value={form.qualification} onChange={handleChange} />

                    <input type="number" min="0" name="experience"
                        placeholder="Experience (Years)" className={field}
                        value={form.experience} onChange={handleChange} />

                    <input name="phone" placeholder="Phone Number"
                        className={field} value={form.phone} onChange={handleChange} />

                    <input type="email" name="email" placeholder="Email Address"
                        className={field} value={form.email} onChange={handleChange} />

                    <input type="number" min="0" step="0.01"
                        name="consultation_fee" placeholder="Consultation Fee (₹)"
                        className={field} value={form.consultation_fee}
                        onChange={handleChange} />

                    <select name="availability" className={field}
                        value={form.availability} onChange={handleChange}>
                        <option>Available</option>
                        <option>Unavailable</option>
                        <option>On Leave</option>
                    </select>
                </div>

                <div className="flex gap-3 flex-wrap">
                    <button disabled={loading}
                        className="flex gap-2 items-center bg-[#0D9488] text-white rounded-lg px-6 py-3 font-semibold">
                        <Save size={18} />
                        {loading ? "Please wait..." : editingId ? "Update Doctor" : "Add Doctor"}
                    </button>

                    {editingId && (
                        <button type="button"
                            onClick={() => {
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                            className="flex gap-2 items-center border rounded-lg px-5 py-3">
                            <X size={18} /> Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="bg-white border rounded-2xl p-5 space-y-4">

                <div className="flex items-center gap-3 border rounded-lg px-3">
                    <Search size={18} className="text-slate-400" />
                    <input className="flex-1 p-3 outline-none"
                        placeholder="Search doctors..."
                        value={search}
                        onChange={e => setSearch(e.target.value)} />
                </div>

                <p className="text-sm text-slate-500">
                    Total Doctors: <b>{doctors.length}</b>
                </p>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">
                        <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
                            <tr>
                                {["ID", "Doctor", "Specialization", "Department",
                                    "Experience", "Fee", "Availability", "Actions"]
                                    .map(x => <th key={x} className="p-3">{x}</th>)}
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map(d => (
                                <tr key={d.id} className="border-t">
                                    <td className="p-3">{d.doctor_id}</td>
                                    <td className="p-3 font-medium">{d.full_name}</td>
                                    <td className="p-3">{d.specialization}</td>
                                    <td className="p-3">{d.department}</td>
                                    <td className="p-3">{d.experience} years</td>
                                    <td className="p-3">₹{d.consultation_fee}</td>
                                    <td className="p-3">{d.availability}</td>
                                    <td className="p-3">
                                        <div className="flex gap-3">
                                            <button type="button"
                                                onClick={() => editDoctor(d)}
                                                className="text-teal-700" title="Edit">
                                                <Pencil size={19} />
                                            </button>
                                            <button type="button"
                                                onClick={() => deleteDoctor(d.id)}
                                                className="text-red-600" title="Delete">
                                                <Trash2 size={19} />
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
                        No doctors found.
                    </p>
                )}
            </div>
        </div>
    );
}
