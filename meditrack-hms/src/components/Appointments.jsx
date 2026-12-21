
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
    CalendarDays, Search, RefreshCw, Plus,
    Pencil, Trash2, X, Save
} from "lucide-react";

const emptyForm = {
    patient_name: "",
    doctor_name: "",
    department: "",
    appointment_date: "",
    appointment_time: ""
};

const slots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00",
    "14:00", "14:30", "15:00",
    "15:30", "16:00"
];

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingId, setEditingId] = useState(null);

    async function loadData() {
        setLoading(true);

        const [a, p, d] = await Promise.all([
            supabase.from("appointments").select("*")
                .order("created_at", { ascending: false }),
            supabase.from("patients").select("id,full_name"),
            supabase.from("doctors").select("id,full_name,department,availability")
        ]);

        if (a.error || p.error || d.error) {
            setError(a.error?.message || p.error?.message || d.error?.message);
        } else {
            setAppointments(a.data || []);
            setPatients(p.data || []);
            setDoctors(d.data || []);
            setError("");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadData();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;

        if (name === "doctor_name") {
            const doctor = doctors.find(d => d.full_name === value);

            setForm(prev => ({
                ...prev,
                doctor_name: value,
                department: doctor?.department || ""
            }));
        } else {
            setForm(prev => ({
                ...prev,
                [name]: value
            }));
        }
    }

    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
    }

    async function saveAppointment(e) {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        const payload = {
            patient_name: form.patient_name,
            doctor_name: form.doctor_name,
            department: form.department,
            appointment_date: form.appointment_date,
            appointment_time: form.appointment_time
        };

        let result;

        if (editingId) {
            result = await supabase
                .from("appointments")
                .update(payload)
                .eq("id", editingId);
        } else {
            result = await supabase
                .from("appointments")
                .insert([{
                    ...payload,
                    appointment_id: "APT" + Date.now(),
                    status: "Scheduled"
                }]);
        }

        if (result.error) {
            setError(result.error.message);
        } else {
            setSuccess(
                editingId
                    ? "Appointment updated successfully!"
                    : "Appointment booked successfully!"
            );

            resetForm();
            await loadData();
        }

        setLoading(false);
    }

    function editAppointment(a) {
        setEditingId(a.id);

        setForm({
            patient_name: a.patient_name || "",
            doctor_name: a.doctor_name || "",
            department: a.department || "",
            appointment_date: a.appointment_date || "",
            appointment_time: a.appointment_time?.slice(0, 5) || ""
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function deleteAppointment(id) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this appointment?"
        );

        if (!confirmDelete) return;

        setLoading(true);
        setError("");
        setSuccess("");

        const { error } = await supabase
            .from("appointments")
            .delete()
            .eq("id", id);

        if (error) {
            setError(error.message);
        } else {
            setSuccess("Appointment deleted successfully!");

            if (editingId === id) resetForm();

            await loadData();
        }

        setLoading(false);
    }

    async function changeStatus(id, status) {
        setError("");
        setSuccess("");

        const { error } = await supabase
            .from("appointments")
            .update({ status })
            .eq("id", id);

        if (error) {
            setError(error.message);
        } else {
            setSuccess("Appointment status updated!");
            await loadData();
        }
    }

    const filtered = appointments.filter(a =>
        `${a.appointment_id} ${a.patient_name} ${a.doctor_name}`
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
                        Appointments Management
                    </h2>
                    <p className="text-sm text-slate-500">
                        Book and manage patient appointments
                    </p>
                </div>

                <button
                    onClick={loadData}
                    disabled={loading}
                    className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg disabled:opacity-50"
                >
                    <RefreshCw size={18} /> Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 text-green-700 p-3 rounded-lg">
                    {success}
                </div>
            )}

            {/* ADD / EDIT FORM */}

            <form
                onSubmit={saveAppointment}
                className="bg-white border rounded-2xl p-5 space-y-4"
            >
                <h3 className="font-bold text-[#0F3D3E] flex gap-2 items-center">
                    {editingId ? <Pencil size={20} /> : <Plus size={20} />}
                    {editingId ? "Edit Appointment" : "Book New Appointment"}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <select
                        required
                        name="patient_name"
                        className={field}
                        value={form.patient_name}
                        onChange={handleChange}
                    >
                        <option value="">Select Patient</option>
                        {patients.map(p => (
                            <option key={p.id} value={p.full_name}>
                                {p.full_name}
                            </option>
                        ))}
                    </select>

                    <select
                        required
                        name="doctor_name"
                        className={field}
                        value={form.doctor_name}
                        onChange={handleChange}
                    >
                        <option value="">Select Doctor</option>
                        {doctors.filter(d =>
                            d.availability === "Available"
                        ).map(d => (
                            <option key={d.id} value={d.full_name}>
                                {d.full_name} - {d.department}
                            </option>
                        ))}
                    </select>

                    <input
                        required
                        type="date"
                        min={new Date().toLocaleDateString("en-CA")}
                        name="appointment_date"
                        className={field}
                        value={form.appointment_date}
                        onChange={handleChange}
                    />

                    <select
                        required
                        name="appointment_time"
                        className={field}
                        value={form.appointment_time}
                        onChange={handleChange}
                    >
                        <option value="">Select Time Slot</option>
                        {slots.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>

                    <input
                        className={field}
                        value={form.department}
                        placeholder="Department"
                        readOnly
                    />
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-[#0D9488] text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
                    >
                        {editingId ? <Save size={18} /> : <CalendarDays size={18} />}
                        {loading
                            ? "Please wait..."
                            : editingId
                                ? "Update Appointment"
                                : "Book Appointment"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-3 rounded-lg"
                        >
                            <X size={18} /> Cancel Edit
                        </button>
                    )}

                </div>
            </form>

            {/* APPOINTMENT LIST */}

            <section className="bg-white border rounded-2xl p-5 space-y-4">

                <div className="flex items-center gap-3 border rounded-lg px-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        className="flex-1 p-3 outline-none"
                        placeholder="Search appointments..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <p className="text-sm text-slate-500">
                    Total Appointments: <b>{appointments.length}</b>
                </p>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left">

                        <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
                            <tr>
                                {[
                                    "Appointment ID",
                                    "Patient",
                                    "Doctor",
                                    "Department",
                                    "Date",
                                    "Time",
                                    "Status",
                                    "Update Status",
                                    "Actions"
                                ].map(x => (
                                    <th key={x} className="p-3">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map(a => (
                                <tr key={a.id} className="border-t">

                                    <td className="p-3 text-xs">
                                        {a.appointment_id}
                                    </td>

                                    <td className="p-3 font-medium">
                                        {a.patient_name}
                                    </td>

                                    <td className="p-3">{a.doctor_name}</td>
                                    <td className="p-3">{a.department}</td>
                                    <td className="p-3">{a.appointment_date}</td>
                                    <td className="p-3">{a.appointment_time}</td>

                                    <td className="p-3">
                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-50 text-teal-700">
                                            {a.status}
                                        </span>
                                    </td>

                                    <td className="p-3">
                                        <select
                                            className="border rounded-lg p-2 text-xs"
                                            value={a.status}
                                            onChange={e =>
                                                changeStatus(a.id, e.target.value)
                                            }
                                        >
                                            {[
                                                "Scheduled",
                                                "Confirmed",
                                                "Completed",
                                                "Cancelled"
                                            ].map(s => (
                                                <option key={s}>{s}</option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="p-3">
                                        <div className="flex gap-2">

                                            <button
                                                type="button"
                                                title="Edit Appointment"
                                                onClick={() => editAppointment(a)}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                title="Delete Appointment"
                                                onClick={() => deleteAppointment(a.id)}
                                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                                            >
                                                <Trash2 size={17} />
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
                        No appointments found.
                    </p>
                )}

            </section>
        </div>
    );
}
