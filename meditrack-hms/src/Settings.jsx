
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

import {
    Hospital,
    Save,
    MapPin,
    Phone,
    Mail,
    RefreshCw,
    RotateCcw
} from "lucide-react";

const initialForm = {
    hospital_name: "MediTrack Hospital",
    hospital_address: "",
    contact_number: "",
    hospital_email: ""
};

export default function Settings({ settings, onSaved }) {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // LOAD SETTINGS FROM SUPABASE
    useEffect(() => {
        let mounted = true;

        async function loadSettings() {
            setFetching(true);
            setError("");

            try {
                let data = settings;

                if (!data) {
                    const result = await supabase
                        .from("hospital_settings")
                        .select("*")
                        .eq("id", 1)
                        .maybeSingle();

                    if (result.error) throw result.error;
                    data = result.data;
                }

                if (mounted && data) {
                    setForm({
                        hospital_name:
                            data.hospital_name || initialForm.hospital_name,
                        hospital_address:
                            data.hospital_address || "",
                        contact_number:
                            data.contact_number || "",
                        hospital_email:
                            data.hospital_email || ""
                    });
                }
            } catch (err) {
                if (mounted) {
                    setError(
                        err.message || "Unable to load settings."
                    );
                }
            } finally {
                if (mounted) setFetching(false);
            }
        }

        loadSettings();

        return () => {
            mounted = false;
        };
    }, [settings]);

    // HANDLE INPUT CHANGE
    function handleChange(e) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
        setSuccess("");
    }

    // SAVE SETTINGS TO SUPABASE
    async function saveSettings(e) {
        e.preventDefault();

        if (!form.hospital_name.trim()) {
            setError("Hospital name is required.");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const updatedSettings = {
                id: 1,
                hospital_name: form.hospital_name.trim(),
                hospital_address: form.hospital_address.trim(),
                contact_number: form.contact_number.trim(),
                hospital_email: form.hospital_email.trim(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from("hospital_settings")
                .upsert(updatedSettings, {
                    onConflict: "id"
                })
                .select()
                .single();

            if (error) throw error;

            // UPDATE FORM
            setForm({
                hospital_name:
                    data.hospital_name || initialForm.hospital_name,
                hospital_address:
                    data.hospital_address || "",
                contact_number:
                    data.contact_number || "",
                hospital_email:
                    data.hospital_email || ""
            });

            // UPDATE APP.JSX
            if (onSaved) {
                onSaved(data);
            }

            setSuccess(
                "Hospital settings updated successfully!"
            );

        } catch (err) {
            console.error("Save Settings Error:", err);

            setError(
                err.message || "Unable to save hospital settings."
            );
        } finally {
            setLoading(false);
        }
    }

    // RESET FORM
    function resetSettings() {
        setForm({
            hospital_name:
                settings?.hospital_name || initialForm.hospital_name,
            hospital_address:
                settings?.hospital_address || "",
            contact_number:
                settings?.contact_number || "",
            hospital_email:
                settings?.hospital_email || ""
        });

        setError("");
        setSuccess("");
    }

    const field =
        "w-full border border-[#DCE6E7] rounded-xl p-3 outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition";

    // LOADING SCREEN
    if (fetching) {
        return (
            <div className="bg-white rounded-2xl p-10 text-center border">
                <RefreshCw
                    className="animate-spin mx-auto text-teal-600 mb-3"
                    size={28}
                />
                <p className="text-slate-500">
                    Loading Hospital Settings...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div>
                <h2 className="text-2xl font-bold text-[#0F3D3E]">
                    Hospital Settings
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                    Manage and update your hospital information.
                </p>
            </div>

            {/* ERROR */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
                    {error}
                </div>
            )}

            {/* SUCCESS */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl">
                    {success}
                </div>
            )}

            {/* FORM */}
            <form
                onSubmit={saveSettings}
                className="bg-white border border-[#DCE6E7] rounded-2xl p-6 space-y-6 shadow-sm"
            >

                {/* FORM HEADER */}
                <div className="flex items-center gap-3 border-b border-[#DCE6E7] pb-5">
                    <div className="bg-teal-50 p-3 rounded-xl">
                        <Hospital size={28} className="text-teal-700" />
                    </div>

                    <div>
                        <h3 className="font-bold text-[#0F3D3E]">
                            Hospital Information
                        </h3>

                        <p className="text-xs text-slate-500">
                            Update your hospital details
                        </p>
                    </div>
                </div>

                {/* HOSPITAL NAME */}
                <div>
                    <label className="block text-sm font-semibold text-[#0F3D3E] mb-2">
                        Hospital Name *
                    </label>

                    <input
                        required
                        maxLength={100}
                        name="hospital_name"
                        value={form.hospital_name}
                        onChange={handleChange}
                        placeholder="Enter Hospital Name"
                        className={field}
                    />
                </div>

                {/* ADDRESS */}
                <div>
                    <label className="block text-sm font-semibold text-[#0F3D3E] mb-2">
                        Hospital Address
                    </label>

                    <div className="relative">
                        <MapPin
                            className="absolute left-3 top-3.5 text-slate-400"
                            size={18}
                        />

                        <textarea
                            name="hospital_address"
                            value={form.hospital_address}
                            onChange={handleChange}
                            placeholder="Enter Hospital Address"
                            rows={3}
                            className={`${field} pl-10 resize-none`}
                        />
                    </div>
                </div>

                {/* CONTACT DETAILS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {/* PHONE */}
                    <div>
                        <label className="block text-sm font-semibold text-[#0F3D3E] mb-2">
                            Contact Number
                        </label>

                        <div className="relative">
                            <Phone
                                className="absolute left-3 top-3.5 text-slate-400"
                                size={18}
                            />

                            <input
                                type="tel"
                                name="contact_number"
                                value={form.contact_number}
                                onChange={handleChange}
                                placeholder="Enter Contact Number"
                                className={`${field} pl-10`}
                            />
                        </div>
                    </div>

                    {/* EMAIL */}
                    <div>
                        <label className="block text-sm font-semibold text-[#0F3D3E] mb-2">
                            Hospital Email
                        </label>

                        <div className="relative">
                            <Mail
                                className="absolute left-3 top-3.5 text-slate-400"
                                size={18}
                            />

                            <input
                                type="email"
                                name="hospital_email"
                                value={form.hospital_email}
                                onChange={handleChange}
                                placeholder="Enter Hospital Email"
                                className={`${field} pl-10`}
                            />
                        </div>
                    </div>

                </div>

                {/* BUTTONS */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-[#DCE6E7]">

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-[#0D9488] hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition disabled:opacity-50"
                    >
                        {loading ? (
                            <RefreshCw
                                size={18}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={18} />
                        )}

                        {loading ? "Saving..." : "Save Settings"}
                    </button>

                    <button
                        type="button"
                        onClick={resetSettings}
                        disabled={loading}
                        className="flex items-center gap-2 border border-[#DCE6E7] hover:bg-slate-50 px-5 py-3 rounded-xl font-semibold text-slate-600 transition"
                    >
                        <RotateCcw size={17} />
                        Reset
                    </button>

                </div>

            </form>

            {/* CURRENT HOSPITAL */}
            <div className="bg-teal-50 border border-teal-100 rounded-2xl p-5">
                <h3 className="font-bold text-[#0F3D3E] mb-2">
                    Current Hospital
                </h3>

                <p className="text-lg font-semibold text-teal-800">
                    {form.hospital_name}
                </p>

                <p className="text-sm text-slate-600 mt-1">
                    {form.hospital_address || "Address not added"}
                </p>

                {form.contact_number && (
                    <p className="text-sm text-slate-600 mt-1">
                        Phone: {form.contact_number}
                    </p>
                )}

                {form.hospital_email && (
                    <p className="text-sm text-slate-600 mt-1">
                        Email: {form.hospital_email}
                    </p>
                )}
            </div>

        </div>
    );
}
