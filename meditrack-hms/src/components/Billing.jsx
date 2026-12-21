


import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
    Receipt, Plus, Search, CheckCircle, Clock,
    Printer, X, Pencil, Trash2, Save, RefreshCw
} from "lucide-react";

const emptyForm = {
    patient_name: "",
    consultation_fee: "",
    medicine_charges: "",
    other_charges: "",
    payment_status: "Pending"
};

export default function Billing() {
    const [bills, setBills] = useState([]);
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [form, setForm] = useState(emptyForm);

    const total =
        Number(form.consultation_fee || 0) +
        Number(form.medicine_charges || 0) +
        Number(form.other_charges || 0);

    async function loadData() {
        setLoading(true);

        const [b, p] = await Promise.all([
            supabase.from("bills").select("*")
                .order("created_at", { ascending: false }),
            supabase.from("patients").select("id,full_name")
                .order("full_name")
        ]);

        if (b.error || p.error) {
            setError(b.error?.message || p.error?.message);
        } else {
            setBills(b.data || []);
            setPatients(p.data || []);
            setError("");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadData();
    }, []);

    function changeField(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    }

    async function saveBill(e) {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        const payload = {
            ...form,
            consultation_fee: Number(form.consultation_fee || 0),
            medicine_charges: Number(form.medicine_charges || 0),
            other_charges: Number(form.other_charges || 0),
            total_amount: total
        };

        const result = editingId
            ? await supabase.from("bills")
                .update(payload).eq("id", editingId)
            : await supabase.from("bills").insert([payload]);

        if (result.error) {
            setError(result.error.message);
        } else {
            setSuccess(
                editingId
                    ? "Bill updated successfully!"
                    : "Bill created successfully!"
            );

            resetForm();
            await loadData();
        }

        setLoading(false);
    }

    function editBill(bill) {
        setEditingId(bill.id);

        setForm({
            patient_name: bill.patient_name || "",
            consultation_fee: bill.consultation_fee ?? "",
            medicine_charges: bill.medicine_charges ?? "",
            other_charges: bill.other_charges ?? "",
            payment_status: bill.payment_status || "Pending"
        });

        setShowForm(true);
        setError("");
        setSuccess("");
    }

    async function deleteBill(id) {
        if (!window.confirm("Delete this bill?")) return;

        setLoading(true);

        const { error } = await supabase
            .from("bills")
            .delete()
            .eq("id", id);

        if (error) {
            setError(error.message);
        } else {
            setSuccess("Bill deleted successfully!");
            await loadData();
        }

        setLoading(false);
    }

    async function updateStatus(id, status) {
        const { error } = await supabase
            .from("bills")
            .update({ payment_status: status })
            .eq("id", id);

        if (error) setError(error.message);
        else {
            setSuccess("Payment status updated!");
            await loadData();
        }
    }

    function printBill(bill) {
        const win = window.open("", "_blank");

        if (!win) {
            setError("Please allow pop-ups to print bills.");
            return;
        }

        win.document.write(`
      <html>
      <head>
        <title>Patient Bill</title>
        <style>
          body { font-family: Arial; padding: 35px; }
          h1 { color: #0F3D3E; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; }
          td, th { padding: 14px; border: 1px solid #ddd; text-align: left; }
          .total { font-size: 22px; color: #0D9488; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>MediTrack HMS</h1>
        <h2>Patient Invoice</h2>
        <p>Patient: ${escapeHtml(bill.patient_name)}</p>
        <p>Date: ${escapeHtml(bill.created_at?.slice(0, 10) || "")}</p>
        <table>
          <tr><th>Description</th><th>Amount</th></tr>
          <tr><td>Consultation Fee</td><td>₹${Number(bill.consultation_fee || 0)}</td></tr>
          <tr><td>Medicine Charges</td><td>₹${Number(bill.medicine_charges || 0)}</td></tr>
          <tr><td>Other Charges</td><td>₹${Number(bill.other_charges || 0)}</td></tr>
        </table>
        <p class="total">Total: ₹${Number(bill.total_amount || 0).toLocaleString("en-IN")}</p>
        <p>Payment: ${escapeHtml(bill.payment_status)}</p>
        <script>window.onload = () => window.print();</script>
      </body>
      </html>
    `);

        win.document.close();
    }

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    const filtered = bills.filter(b =>
        b.patient_name?.toLowerCase().includes(search.toLowerCase())
    );

    const field =
        "w-full border border-[#DCE6E7] rounded-xl p-3 outline-none focus:ring-2 focus:ring-teal-500";

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between gap-4 items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[#0F3D3E]">
                        Billing Management
                    </h2>
                    <p className="text-sm text-slate-500">
                        Manage patient invoices and payments.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button onClick={loadData}
                        disabled={loading}
                        className="bg-slate-100 px-4 py-3 rounded-xl">
                        <RefreshCw size={18} />
                    </button>

                    <button
                        onClick={() => {
                            setEditingId(null);
                            setForm(emptyForm);
                            setShowForm(true);
                        }}
                        className="bg-[#0D9488] text-white px-5 py-3 rounded-xl flex gap-2 items-center">
                        <Plus size={18} /> Create Bill
                    </button>
                </div>
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    ["Total Bills", bills.length, Receipt],
                    ["Paid", bills.filter(b => b.payment_status === "Paid").length, CheckCircle],
                    ["Pending", bills.filter(b => b.payment_status === "Pending").length, Clock]
                ].map(([label, value, Icon]) => (
                    <div key={label} className="bg-white p-5 rounded-2xl border">
                        <Icon className="text-teal-600 mb-3" />
                        <p className="text-sm text-slate-500">{label}</p>
                        <h3 className="text-2xl font-bold text-[#0F3D3E]">
                            {value}
                        </h3>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl border p-5 space-y-4">

                <div className="flex items-center gap-3 border rounded-xl px-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search patient bills..."
                        className="flex-1 p-3 outline-none"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
                            <tr>
                                {["Patient", "Consultation", "Medicines", "Other", "Total", "Payment", "Actions"].map(x =>
                                    <th key={x} className="p-4">{x}</th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map(b => (
                                <tr key={b.id} className="border-t">
                                    <td className="p-4 font-semibold">{b.patient_name}</td>
                                    <td className="p-4">₹{b.consultation_fee}</td>
                                    <td className="p-4">₹{b.medicine_charges}</td>
                                    <td className="p-4">₹{b.other_charges}</td>
                                    <td className="p-4 font-bold text-teal-700">
                                        ₹{b.total_amount}
                                    </td>

                                    <td className="p-4">
                                        <select
                                            value={b.payment_status}
                                            onChange={e => updateStatus(b.id, e.target.value)}
                                            className="border rounded-lg p-2 text-sm">
                                            <option>Pending</option>
                                            <option>Paid</option>
                                        </select>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex gap-3">
                                            <button onClick={() => printBill(b)}
                                                className="text-teal-700" title="Print">
                                                <Printer size={19} />
                                            </button>

                                            <button onClick={() => editBill(b)}
                                                className="text-blue-600" title="Edit">
                                                <Pencil size={19} />
                                            </button>

                                            <button onClick={() => deleteBill(b.id)}
                                                className="text-red-600" title="Delete">
                                                <Trash2 size={19} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {!loading && filtered.length === 0 && (
                        <p className="p-8 text-center text-slate-500">
                            No bills found.
                        </p>
                    )}
                </div>
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <form onSubmit={saveBill}
                        className="bg-white p-6 rounded-2xl w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-[#0F3D3E]">
                                {editingId ? "Edit Bill" : "Create New Bill"}
                            </h3>

                            <button type="button" onClick={resetForm}>
                                <X />
                            </button>
                        </div>

                        <select
                            required
                            name="patient_name"
                            value={form.patient_name}
                            onChange={changeField}
                            className={field}>
                            <option value="">Select Patient</option>
                            {patients.map(p => (
                                <option key={p.id} value={p.full_name}>
                                    {p.full_name}
                                </option>
                            ))}
                        </select>

                        {[
                            ["consultation_fee", "Consultation Fee"],
                            ["medicine_charges", "Medicine Charges"],
                            ["other_charges", "Other Charges"]
                        ].map(([key, label]) => (
                            <input
                                key={key}
                                name={key}
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                placeholder={label}
                                value={form[key]}
                                onChange={changeField}
                                className={field}
                            />
                        ))}

                        <div className="bg-teal-50 p-4 rounded-xl flex justify-between">
                            <span className="font-semibold">Total Amount</span>
                            <span className="font-bold text-teal-700">
                                ₹{total.toLocaleString("en-IN")}
                            </span>
                        </div>

                        <select
                            name="payment_status"
                            value={form.payment_status}
                            onChange={changeField}
                            className={field}>
                            <option>Pending</option>
                            <option>Paid</option>
                        </select>

                        <button
                            disabled={loading}
                            className="w-full bg-[#0D9488] text-white p-3 rounded-xl font-semibold disabled:opacity-50">
                            <span className="inline-flex items-center gap-2">
                                <Save size={18} />
                                {loading ? "Please wait..." : editingId ? "Update Bill" : "Save Bill"}
                            </span>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
