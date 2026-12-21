
import { useState, useEffect, useCallback } from "react";
import { supabase } from "./lib/supabase";

import Login from "./components/Login";
import Appointments from "./components/Appointments";
import Doctors from "./components/Doctors";
import Patients from "./components/Patients";
import Billing from "./components/Billing";
import Reports from "./components/Reports";
import SettingsPage from "./Settings";

import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  Receipt,
  BarChart3,
  Settings,
  Bell,
  Menu,
  X,
  HeartPulse,
  Activity,
  IndianRupee,
  LogOut
} from "lucide-react";

const menu = [
  ["Dashboard", LayoutDashboard],
  ["Patients", Users],
  ["Doctors", Stethoscope],
  ["Appointments", CalendarDays],
  ["Billing", Receipt],
  ["Reports", BarChart3],
  ["Settings", Settings]
];

function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobile, setMobile] = useState(false);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  // HOSPITAL NAME
  const [hospitalName, setHospitalName] = useState(
    "MediTrack Hospital"
  );

  // LOAD HOSPITAL NAME FROM SUPABASE
  useEffect(() => {
    async function loadHospitalName() {
      try {
        const { data, error } = await supabase
          .from("hospital_settings")
          .select("hospital_name")
          .eq("id", 1)
          .maybeSingle();

        if (error) throw error;

        if (data?.hospital_name) {
          setHospitalName(data.hospital_name);

          localStorage.setItem(
            "hospitalName",
            data.hospital_name
          );
        }
      } catch (error) {
        console.error("Hospital Name Error:", error.message);
      }
    }

    loadHospitalName();
  }, []);

  // DASHBOARD STATS
  const [stats, setStats] = useState([
    {
      title: "Total Patients",
      value: 0,
      change: "Loading",
      icon: Users,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Total Doctors",
      value: 0,
      change: "Loading",
      icon: Stethoscope,
      color: "bg-teal-50 text-teal-600"
    },
    {
      title: "Appointments",
      value: 0,
      change: "Loading",
      icon: CalendarDays,
      color: "bg-purple-50 text-purple-600"
    },
    {
      title: "Total Revenue",
      value: "₹0",
      change: "Loading",
      icon: IndianRupee,
      color: "bg-orange-50 text-orange-600"
    }
  ]);

  // AUTHENTICATION
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (mounted) {
          setSession(data?.session ?? null);
        }
      } catch (error) {
        console.error("Authentication error:", error.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (mounted) {
          setSession(newSession);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // DASHBOARD DATA
  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);

    try {
      const [
        patientsResult,
        doctorsResult,
        appointmentsResult,
        billsResult
      ] = await Promise.all([
        supabase
          .from("patients")
          .select("*", { count: "exact", head: true }),

        supabase
          .from("doctors")
          .select("*", { count: "exact", head: true }),

        supabase
          .from("appointments")
          .select("*", { count: "exact", head: true }),

        supabase
          .from("bills")
          .select("total_amount")
      ]);

      if (patientsResult.error) throw patientsResult.error;
      if (doctorsResult.error) throw doctorsResult.error;
      if (appointmentsResult.error) throw appointmentsResult.error;
      if (billsResult.error) throw billsResult.error;

      const revenue = (billsResult.data || []).reduce(
        (sum, bill) => sum + Number(bill.total_amount || 0),
        0
      );

      setStats([
        {
          title: "Total Patients",
          value: patientsResult.count ?? 0,
          change: "Live Data",
          icon: Users,
          color: "bg-blue-50 text-blue-600"
        },
        {
          title: "Total Doctors",
          value: doctorsResult.count ?? 0,
          change: "Live Data",
          icon: Stethoscope,
          color: "bg-teal-50 text-teal-600"
        },
        {
          title: "Appointments",
          value: appointmentsResult.count ?? 0,
          change: "Live Data",
          icon: CalendarDays,
          color: "bg-purple-50 text-purple-600"
        },
        {
          title: "Total Revenue",
          value: `₹${revenue.toLocaleString("en-IN")}`,
          change: "Live Data",
          icon: IndianRupee,
          color: "bg-orange-50 text-orange-600"
        }
      ]);

    } catch (error) {
      console.error("Dashboard error:", error.message);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // LOAD DASHBOARD
  useEffect(() => {
    if (session && active === "Dashboard") {
      loadDashboard();
    }
  }, [session, active, loadDashboard]);

  // LOGOUT
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F8]">
        <p className="text-teal-700 font-semibold">
          Loading {hospitalName}...
        </p>
      </div>
    );
  }

  // LOGIN
  if (!session) return <Login />;

  return (
    <div className="min-h-screen bg-[#F4F7F8] flex">

      {/* SIDEBAR */}
      <aside
        className={`${mobile ? "fixed inset-0 z-50 bg-black/40" : "hidden"
          } md:block md:static md:bg-transparent`}
      >
        <div
          className={`${mobile ? "h-full w-[270px]" : "h-screen w-[260px]"
            } bg-[#0F3D3E] text-white flex flex-col`}
        >

          {/* LOGO */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-[#0D9488] p-2 rounded-xl">
                <HeartPulse size={27} />
              </div>

              <div>
                <h1 className="text-xl font-bold">
                  {hospitalName}
                </h1>

                <p className="text-[10px] tracking-widest text-teal-200">
                  HOSPITAL MANAGEMENT
                </p>
              </div>
            </div>

            {mobile && (
              <button onClick={() => setMobile(false)}>
                <X />
              </button>
            )}
          </div>

          <p className="px-7 py-4 text-xs uppercase tracking-widest text-teal-200">
            Main Menu
          </p>

          {/* NAVIGATION */}
          <nav className="px-4 space-y-2">
            {menu.map(([name, Icon]) => (
              <button
                key={name}
                onClick={() => {
                  setActive(name);
                  setMobile(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${active === name
                    ? "bg-[#0D9488] text-white shadow-lg"
                    : "text-teal-100 hover:bg-white/10"
                  }`}
              >
                <Icon size={19} />
                {name}
              </button>
            ))}
          </nav>

          {/* SIDEBAR FOOTER */}
          <div className="mt-auto p-5">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <Activity className="text-teal-300 mb-3" />

              <p className="font-semibold text-sm">
                {hospitalName}
              </p>

              <p className="text-xs text-teal-200 mt-1">
                Hospital Administration
              </p>

              <p className="text-[10px] text-teal-300 mt-4">
                VERSION 1.0.0
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">

        {/* HEADER */}
        <header className="bg-white border-b border-[#DCE6E7] px-5 md:px-8 py-5 flex justify-between items-center">

          <div className="flex items-center gap-3">
            <button
              className="md:hidden"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>

            <div>
              <h2 className="text-xl font-bold text-[#0F3D3E]">
                {active}
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                {hospitalName} / {active}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">

            <button className="relative p-2 rounded-lg hover:bg-slate-100">
              <Bell size={20} />
            </button>

            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">
                Admin User
              </p>

              <p className="text-xs text-slate-500">
                {session.user.email}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm hover:bg-red-100"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-4 md:p-8 space-y-7 max-w-[1500px] mx-auto">

          {/* DASHBOARD */}
          {active === "Dashboard" && (
            <>
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#0F3D3E]">
                    Welcome Back, Admin!
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Here's what's happening in your hospital today.
                  </p>
                </div>

                <button
                  onClick={loadDashboard}
                  disabled={dashboardLoading}
                  className="bg-[#0D9488] text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                >
                  {dashboardLoading ? "Refreshing..." : "Refresh Data"}
                </button>
              </div>

              {/* KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map(({ title, value, change, icon: Icon, color }) => (
                  <div
                    key={title}
                    className="bg-white rounded-2xl border border-[#DCE6E7] p-5 shadow-sm"
                  >
                    <div className="flex justify-between">
                      <div className={`p-3 rounded-xl ${color}`}>
                        <Icon size={22} />
                      </div>

                      <span className="text-xs font-semibold text-teal-600">
                        {change}
                      </span>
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

              {/* CHARTS */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                {/* WEEKLY APPOINTMENTS */}
                <div className="bg-white rounded-2xl border border-[#DCE6E7] p-6">
                  <h3 className="font-bold text-[#0F3D3E]">
                    Weekly Appointments
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    Appointment activity overview
                  </p>

                  <div className="flex items-end justify-between h-44 gap-3 mt-6">
                    {[45, 70, 55, 90, 65, 80, 60].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 flex flex-col items-center gap-2"
                      >
                        <div
                          className="w-full bg-teal-50 rounded-t-lg relative"
                          style={{ height: "145px" }}
                        >
                          <div
                            className="absolute bottom-0 w-full bg-[#0D9488] rounded-t-lg"
                            style={{ height: `${height}%` }}
                          />
                        </div>

                        <span className="text-xs text-slate-500">
                          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* HOSPITAL OVERVIEW */}
                <div className="bg-white rounded-2xl border border-[#DCE6E7] p-6">
                  <h3 className="font-bold text-[#0F3D3E]">
                    Hospital Overview
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    Today's operational summary
                  </p>

                  <div className="space-y-6 mt-7">
                    {[
                      ["Patient Admissions", 78, "bg-teal-500"],
                      ["Doctor Availability", 90, "bg-blue-500"],
                      ["Bed Occupancy", 65, "bg-orange-500"],
                      ["Appointments Completed", 82, "bg-purple-500"]
                    ].map(([name, value, color]) => (
                      <div key={name}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-slate-600">
                            {name}
                          </span>

                          <b className="text-[#0F3D3E]">
                            {value}%
                          </b>
                        </div>

                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${color} rounded-full`}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* PATIENTS */}
          {active === "Patients" && <Patients />}

          {/* DOCTORS */}
          {active === "Doctors" && <Doctors />}

          {/* APPOINTMENTS */}
          {active === "Appointments" && <Appointments />}

          {/* BILLING */}
          {active === "Billing" && <Billing />}

          {/* REPORTS */}
          {active === "Reports" && <Reports />}

          {/* SETTINGS */}
          {active === "Settings" && (
            <SettingsPage
              onSaved={(data) => {
                setHospitalName(data.hospital_name);

                localStorage.setItem(
                  "hospitalName",
                  data.hospital_name
                );
              }}
            />
          )}

          {/* FOOTER */}
          <footer className="text-center text-xs text-slate-400 border-t border-[#DCE6E7] pt-5">
            © 2026 {hospitalName}. All rights reserved.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
