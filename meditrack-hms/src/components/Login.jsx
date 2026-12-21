
import { useState } from "react";
import { supabase } from "../lib/supabase";
import { HeartPulse, Lock, Mail, Eye, EyeOff } from "lucide-react";

export default function Login({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e) {
        e.preventDefault();
        setLoading(true);
        setError("");

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            setError(error.message);
        } else {
            onLogin(data.user);
        }

        setLoading(false);
    }

    return (
        <div className="min-h-screen bg-[#F4F7F8] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-[#DCE6E7] p-8">

                <div className="flex justify-center mb-5">
                    <div className="bg-[#0D9488] p-4 rounded-2xl text-white">
                        <HeartPulse size={38} />
                    </div>
                </div>

                <h1 className="text-3xl font-bold text-center text-[#0F3D3E]">
                    MediTrack HMS
                </h1>

                <p className="text-center text-slate-500 mt-2 mb-8">
                    Hospital Administration Login
                </p>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-slate-400" size={19} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full border border-slate-200 rounded-xl p-3 pl-11 outline-none focus:border-teal-600"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-slate-400" size={19} />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="w-full border border-slate-200 rounded-xl p-3 pl-11 pr-12 outline-none focus:border-teal-600"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-slate-500"
                            >
                                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#0D9488] hover:bg-[#0F3D3E] text-white rounded-xl p-3 font-semibold disabled:opacity-50"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <p className="text-center text-xs text-slate-400 mt-8">
                    © 2026 MediTrack HMS. Secure Administration.
                </p>

            </div>
        </div>
    );
}
