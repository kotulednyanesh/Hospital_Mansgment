
// import { useEffect, useState } from "react";
// import { supabase } from "../lib/supabase";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import {
//     Users,
//     Stethoscope,
//     CalendarDays,
//     IndianRupee,
//     RefreshCw,
//     Download,
//     FileText,
//     FileSpreadsheet
// } from "lucide-react";

// export default function Reports() {
//     const [patients, setPatients] = useState([]);
//     const [doctors, setDoctors] = useState([]);
//     const [appointments, setAppointments] = useState([]);
//     const [bills, setBills] = useState([]);

//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     const [fromDate, setFromDate] = useState("");
//     const [toDate, setToDate] = useState("");

//     // LOAD DATABASE DATA
//     async function loadReports() {
//         setLoading(true);
//         setError("");

//         try {
//             const [p, d, a, b] = await Promise.all([
//                 supabase.from("patients").select("*"),
//                 supabase.from("doctors").select("*"),
//                 supabase.from("appointments").select("*"),
//                 supabase.from("bills").select("*")
//             ]);

//             const failed = [p, d, a, b].find(x => x.error);

//             if (failed) throw failed.error;

//             setPatients(p.data || []);
//             setDoctors(d.data || []);
//             setAppointments(a.data || []);
//             setBills(b.data || []);

//         } catch (err) {
//             setError(err.message || "Unable to load reports");
//         } finally {
//             setLoading(false);
//         }
//     }

//     useEffect(() => {
//         loadReports();
//     }, []);

//     // FILTER APPOINTMENTS
//     const filteredAppointments = appointments.filter(a => {
//         return (
//             (!fromDate || a.appointment_date >= fromDate) &&
//             (!toDate || a.appointment_date <= toDate)
//         );
//     });

//     // REVENUE
//     const revenue = bills.reduce(
//         (sum, bill) => sum + Number(bill.total_amount || 0),
//         0
//     );

//     // MONTHLY REVENUE
//     const monthlyRevenue = bills.reduce((acc, bill) => {
//         const month = bill.created_at
//             ? bill.created_at.slice(0, 7)
//             : "Unknown";

//         acc[month] = (acc[month] || 0) +
//             Number(bill.total_amount || 0);

//         return acc;
//     }, {});

//     // STATUS COUNTS
//     const statuses = [
//         "Scheduled",
//         "Confirmed",
//         "Completed",
//         "Cancelled"
//     ];

//     // CSV EXPORT
//     function exportCSV() {
//         const rows = [
//             ["Appointment ID", "Patient", "Doctor", "Department", "Date", "Time", "Status"],
//             ...filteredAppointments.map(a => [
//                 a.appointment_id,
//                 a.patient_name,
//                 a.doctor_name,
//                 a.department,
//                 a.appointment_date,
//                 a.appointment_time,
//                 a.status
//             ])
//         ];

//         const csv = rows.map(row =>
//             row.map(value =>
//                 `"${String(value ?? "").replace(/"/g, '""')}"`
//             ).join(",")
//         ).join("\n");

//         const blob = new Blob(["\uFEFF" + csv], {
//             type: "text/csv;charset=utf-8;"
//         });

//         const url = URL.createObjectURL(blob);
//         const link = document.createElement("a");

//         link.href = url;
//         link.download = "MediTrack_Appointment_Report.csv";
//         link.click();

//         URL.revokeObjectURL(url);
//     }

//     // PDF EXPORT
//     function exportPDF() {
//         const doc = new jsPDF();

//         doc.setFontSize(18);
//         doc.text("MediTrack Hospital Report", 14, 18);

//         doc.setFontSize(10);
//         doc.text(`Total Patients: ${patients.length}`, 14, 30);
//         doc.text(`Total Doctors: ${doctors.length}`, 14, 37);
//         doc.text(`Total Appointments: ${filteredAppointments.length}`, 14, 44);
//         doc.text(
//             `Total Revenue: Rs. ${revenue.toLocaleString("en-IN")}`,
//             14,
//             51
//         );

//         autoTable(doc, {
//             startY: 60,
//             head: [[
//                 "Appointment ID",
//                 "Patient",
//                 "Doctor",
//                 "Department",
//                 "Date",
//                 "Status"
//             ]],
//             body: filteredAppointments.map(a => [
//                 a.appointment_id || "",
//                 a.patient_name || "",
//                 a.doctor_name || "",
//                 a.department || "",
//                 a.appointment_date || "",
//                 a.status || ""
//             ]),
//             styles: {
//                 fontSize: 8
//             },
//             headStyles: {
//                 fillColor: [13, 148, 136]
//             }
//         });

//         doc.save("MediTrack_Report.pdf");
//     }

//     const stats = [
//         {
//             title: "Total Patients",
//             value: patients.length,
//             icon: Users,
//             color: "bg-blue-50 text-blue-600"
//         },
//         {
//             title: "Total Doctors",
//             value: doctors.length,
//             icon: Stethoscope,
//             color: "bg-teal-50 text-teal-600"
//         },
//         {
//             title: "Appointments",
//             value: filteredAppointments.length,
//             icon: CalendarDays,
//             color: "bg-purple-50 text-purple-600"
//         },
//         {
//             title: "Total Revenue",
//             value: `₹${revenue.toLocaleString("en-IN")}`,
//             icon: IndianRupee,
//             color: "bg-orange-50 text-orange-600"
//         }
//     ];

//     const field =
//         "border border-[#DCE6E7] rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500";

//     return (
//         <div className="space-y-6">

//             {/* HEADER */}
//             <div className="flex justify-between items-center flex-wrap gap-3">
//                 <div>
//                     <h2 className="text-2xl font-bold text-[#0F3D3E]">
//                         Reports Management
//                     </h2>
//                     <p className="text-sm text-slate-500">
//                         Hospital performance and database reports
//                     </p>
//                 </div>

//                 <button
//                     onClick={loadReports}
//                     disabled={loading}
//                     className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg"
//                 >
//                     <RefreshCw size={18} />
//                     {loading ? "Loading..." : "Refresh"}
//                 </button>
//             </div>

//             {error && (
//                 <div className="bg-red-50 text-red-700 p-3 rounded-lg">
//                     {error}
//                 </div>
//             )}

//             {/* STATISTICS */}
//             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
//                 {stats.map(({ title, value, icon: Icon, color }) => (
//                     <div
//                         key={title}
//                         className="bg-white rounded-2xl border p-5 shadow-sm"
//                     >
//                         <div className={`p-3 rounded-xl w-fit ${color}`}>
//                             <Icon size={23} />
//                         </div>

//                         <p className="text-sm text-slate-500 mt-5">
//                             {title}
//                         </p>

//                         <h3 className="text-2xl font-bold text-[#0F3D3E] mt-1">
//                             {value}
//                         </h3>
//                     </div>
//                 ))}
//             </div>

//             {/* DATE FILTER */}
//             <div className="bg-white border rounded-2xl p-5 space-y-4">
//                 <h3 className="font-bold text-[#0F3D3E]">
//                     Appointment Date Filter
//                 </h3>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                     <input
//                         type="date"
//                         className={field}
//                         value={fromDate}
//                         onChange={e => setFromDate(e.target.value)}
//                     />

//                     <input
//                         type="date"
//                         className={field}
//                         value={toDate}
//                         min={fromDate || undefined}
//                         onChange={e => setToDate(e.target.value)}
//                     />

//                     <button
//                         onClick={() => {
//                             setFromDate("");
//                             setToDate("");
//                         }}
//                         className="border rounded-lg px-4 py-2"
//                     >
//                         Clear Filter
//                     </button>
//                 </div>
//             </div>

//             {/* APPOINTMENT STATUS */}
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//                 {statuses.map(status => (
//                     <div
//                         key={status}
//                         className="bg-white border rounded-xl p-5"
//                     >
//                         <p className="text-sm text-slate-500">{status}</p>

//                         <h3 className="text-2xl font-bold text-[#0F3D3E] mt-2">
//                             {filteredAppointments.filter(
//                                 a => a.status?.toLowerCase() === status.toLowerCase()
//                             ).length}
//                         </h3>
//                     </div>
//                 ))}
//             </div>

//             {/* MONTHLY REVENUE */}
//             <div className="bg-white border rounded-2xl p-5">
//                 <h3 className="font-bold text-[#0F3D3E] mb-4">
//                     Monthly Revenue Report
//                 </h3>

//                 <div className="overflow-x-auto">
//                     <table className="w-full text-left">
//                         <thead className="bg-[#F4F7F8] text-sm">
//                             <tr>
//                                 <th className="p-3">Month</th>
//                                 <th className="p-3">Revenue</th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {Object.entries(monthlyRevenue)
//                                 .sort(([a], [b]) => b.localeCompare(a))
//                                 .map(([month, amount]) => (
//                                     <tr key={month} className="border-t">
//                                         <td className="p-3">{month}</td>
//                                         <td className="p-3 font-semibold text-teal-700">
//                                             ₹{amount.toLocaleString("en-IN")}
//                                         </td>
//                                     </tr>
//                                 ))}
//                         </tbody>
//                     </table>

//                     {Object.keys(monthlyRevenue).length === 0 && (
//                         <p className="text-center text-slate-500 p-5">
//                             No revenue records found.
//                         </p>
//                     )}
//                 </div>
//             </div>

//             {/* APPOINTMENT REPORT */}
//             <div className="bg-white border rounded-2xl p-5 space-y-4">

//                 <div className="flex justify-between items-center flex-wrap gap-3">
//                     <h3 className="font-bold text-[#0F3D3E] flex gap-2">
//                         <FileText size={20} />
//                         Appointment Report
//                     </h3>

//                     <div className="flex gap-2 flex-wrap">
//                         <button
//                             onClick={exportCSV}
//                             disabled={!filteredAppointments.length}
//                             className="flex gap-2 bg-green-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
//                         >
//                             <FileSpreadsheet size={18} />
//                             Excel CSV
//                         </button>

//                         <button
//                             onClick={exportPDF}
//                             disabled={!filteredAppointments.length}
//                             className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg disabled:opacity-50"
//                         >
//                             <Download size={18} />
//                             Download PDF
//                         </button>
//                     </div>
//                 </div>

//                 <div className="overflow-x-auto">
//                     <table className="w-full min-w-[750px] text-left">
//                         <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
//                             <tr>
//                                 {[
//                                     "Appointment ID",
//                                     "Patient",
//                                     "Doctor",
//                                     "Department",
//                                     "Date",
//                                     "Status"
//                                 ].map(x => (
//                                     <th key={x} className="p-3">{x}</th>
//                                 ))}
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {filteredAppointments.map(a => (
//                                 <tr key={a.id} className="border-t">
//                                     <td className="p-3 text-xs">{a.appointment_id}</td>
//                                     <td className="p-3">{a.patient_name}</td>
//                                     <td className="p-3">{a.doctor_name}</td>
//                                     <td className="p-3">{a.department}</td>
//                                     <td className="p-3">{a.appointment_date}</td>
//                                     <td className="p-3">{a.status}</td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 {!loading && filteredAppointments.length === 0 && (
//                     <p className="text-center text-slate-500 p-5">
//                         No appointments found.
//                     </p>
//                 )}
//             </div>

//         </div>
//     );
// }




import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
    Users,
    Stethoscope,
    CalendarDays,
    IndianRupee,
    RefreshCw,
    Download,
    FileText,
    FileSpreadsheet
} from "lucide-react";

export default function Reports() {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [bills, setBills] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    async function loadReports() {
        setLoading(true);
        setError("");

        try {
            const [p, d, a, b] = await Promise.all([
                supabase.from("patients").select("*"),
                supabase.from("doctors").select("*"),
                supabase.from("appointments").select("*"),
                supabase.from("bills").select("*")
            ]);

            const failed = [p, d, a, b].find(x => x.error);

            if (failed) throw failed.error;

            setPatients(p.data || []);
            setDoctors(d.data || []);
            setAppointments(a.data || []);
            setBills(b.data || []);

        } catch (err) {
            setError(err.message || "Unable to load reports");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReports();
    }, []);

    const filteredAppointments = appointments.filter(a => (
        (!fromDate || a.appointment_date >= fromDate) &&
        (!toDate || a.appointment_date <= toDate)
    ));

    const revenue = bills.reduce(
        (sum, bill) => sum + Number(bill.total_amount || 0),
        0
    );

    const monthlyRevenue = bills.reduce((acc, bill) => {
        const month = bill.created_at
            ? bill.created_at.slice(0, 7)
            : "Unknown";

        acc[month] = (acc[month] || 0) +
            Number(bill.total_amount || 0);

        return acc;
    }, {});

    const statuses = [
        "Scheduled",
        "Confirmed",
        "Completed",
        "Cancelled"
    ];

    function exportCSV() {
        const rows = [
            [
                "Appointment ID",
                "Patient",
                "Doctor",
                "Department",
                "Date",
                "Time",
                "Status"
            ],
            ...filteredAppointments.map(a => [
                a.appointment_id,
                a.patient_name,
                a.doctor_name,
                a.department,
                a.appointment_date,
                a.appointment_time,
                a.status
            ])
        ];

        const csv = rows.map(row =>
            row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "MediTrack_Appointment_Report.csv";
        link.click();

        URL.revokeObjectURL(url);
    }

    function exportPDF() {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("MediTrack Hospital Report", 14, 18);

        doc.setFontSize(10);
        doc.text(`Total Patients: ${patients.length}`, 14, 30);
        doc.text(`Total Doctors: ${doctors.length}`, 14, 37);
        doc.text(
            `Total Appointments: ${filteredAppointments.length}`,
            14, 44
        );
        doc.text(
            `Total Revenue: Rs. ${revenue.toLocaleString("en-IN")}`,
            14, 51
        );

        autoTable(doc, {
            startY: 60,
            head: [[
                "Appointment ID",
                "Patient",
                "Doctor",
                "Department",
                "Date",
                "Status"
            ]],
            body: filteredAppointments.map(a => [
                a.appointment_id || "",
                a.patient_name || "",
                a.doctor_name || "",
                a.department || "",
                a.appointment_date || "",
                a.status || ""
            ]),
            styles: {
                fontSize: 8
            },
            headStyles: {
                fillColor: [13, 148, 136]
            }
        });

        doc.save("MediTrack_Report.pdf");
    }

    const stats = [
        {
            title: "Total Patients",
            value: patients.length,
            icon: Users,
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Total Doctors",
            value: doctors.length,
            icon: Stethoscope,
            color: "bg-teal-50 text-teal-600"
        },
        {
            title: "Appointments",
            value: filteredAppointments.length,
            icon: CalendarDays,
            color: "bg-purple-50 text-purple-600"
        },
        {
            title: "Total Revenue",
            value: `₹${revenue.toLocaleString("en-IN")}`,
            icon: IndianRupee,
            color: "bg-orange-50 text-orange-600"
        }
    ];

    const field =
        "border border-[#DCE6E7] rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500";

    return (
        <div className="space-y-6">

            <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                    <h2 className="text-2xl font-bold text-[#0F3D3E]">
                        Reports Management
                    </h2>
                    <p className="text-sm text-slate-500">
                        Hospital performance and database reports
                    </p>
                </div>

                <button
                    onClick={loadReports}
                    disabled={loading}
                    className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg"
                >
                    <RefreshCw size={18} />
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map(({ title, value, icon: Icon, color }) => (
                    <div
                        key={title}
                        className="bg-white rounded-2xl border p-5 shadow-sm"
                    >
                        <div className={`p-3 rounded-xl w-fit ${color}`}>
                            <Icon size={23} />
                        </div>

                        <p className="text-sm text-slate-500 mt-5">
                            {title}
                        </p>

                        <h3 className="text-2xl font-bold text-[#0F3D3E] mt-1">
                            {value}
                        </h3>
                    </div>
                ))}
            </div>

            <div className="bg-white border rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-[#0F3D3E]">
                    Appointment Date Filter
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                        type="date"
                        className={field}
                        value={fromDate}
                        onChange={e => setFromDate(e.target.value)}
                    />

                    <input
                        type="date"
                        className={field}
                        value={toDate}
                        min={fromDate || undefined}
                        onChange={e => setToDate(e.target.value)}
                    />

                    <button
                        onClick={() => {
                            setFromDate("");
                            setToDate("");
                        }}
                        className="border rounded-lg px-4 py-2"
                    >
                        Clear Filter
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {statuses.map(status => (
                    <div
                        key={status}
                        className="bg-white border rounded-xl p-5"
                    >
                        <p className="text-sm text-slate-500">{status}</p>

                        <h3 className="text-2xl font-bold text-[#0F3D3E] mt-2">
                            {filteredAppointments.filter(
                                a => a.status?.toLowerCase() === status.toLowerCase()
                            ).length}
                        </h3>
                    </div>
                ))}
            </div>

            <div className="bg-white border rounded-2xl p-5">
                <h3 className="font-bold text-[#0F3D3E] mb-4">
                    Monthly Revenue Report
                </h3>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#F4F7F8] text-sm">
                            <tr>
                                <th className="p-3">Month</th>
                                <th className="p-3">Revenue</th>
                            </tr>
                        </thead>

                        <tbody>
                            {Object.entries(monthlyRevenue)
                                .sort(([a], [b]) => b.localeCompare(a))
                                .map(([month, amount]) => (
                                    <tr key={month} className="border-t">
                                        <td className="p-3">{month}</td>
                                        <td className="p-3 font-semibold text-teal-700">
                                            ₹{amount.toLocaleString("en-IN")}
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>

                    {Object.keys(monthlyRevenue).length === 0 && (
                        <p className="text-center text-slate-500 p-5">
                            No revenue records found.
                        </p>
                    )}
                </div>
            </div>

            <div className="bg-white border rounded-2xl p-5 space-y-4">

                <div className="flex justify-between items-center flex-wrap gap-3">
                    <h3 className="font-bold text-[#0F3D3E] flex gap-2">
                        <FileText size={20} />
                        Appointment Report
                    </h3>

                    <div className="flex gap-2 flex-wrap">
                        <button
                            onClick={exportCSV}
                            disabled={!filteredAppointments.length}
                            className="flex gap-2 bg-green-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                            <FileSpreadsheet size={18} />
                            Excel CSV
                        </button>

                        <button
                            onClick={exportPDF}
                            disabled={!filteredAppointments.length}
                            className="flex gap-2 bg-[#0D9488] text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                            <Download size={18} />
                            Download PDF
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left">
                        <thead className="bg-[#F4F7F8] text-xs uppercase text-slate-500">
                            <tr>
                                {[
                                    "Appointment ID",
                                    "Patient",
                                    "Doctor",
                                    "Department",
                                    "Date",
                                    "Status"
                                ].map(x => (
                                    <th key={x} className="p-3">{x}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredAppointments.map(a => (
                                <tr key={a.id} className="border-t">
                                    <td className="p-3 text-xs">{a.appointment_id}</td>
                                    <td className="p-3">{a.patient_name}</td>
                                    <td className="p-3">{a.doctor_name}</td>
                                    <td className="p-3">{a.department}</td>
                                    <td className="p-3">{a.appointment_date}</td>
                                    <td className="p-3">{a.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {!loading && filteredAppointments.length === 0 && (
                    <p className="text-center text-slate-500 p-5">
                        No appointments found.
                    </p>
                )}
            </div>

        </div>
    );
}
