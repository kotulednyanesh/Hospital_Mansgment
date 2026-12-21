
// import { createContext, useContext, useState } from "react";

// const HospitalContext = createContext(null);

// export function HospitalProvider({ children }) {
//     const [hospital, setHospital] = useState({
//         hospital_name: "MediTrack Hospital",
//         hospital_address: "",
//         contact_number: "",
//         hospital_email: ""
//     });

//     return (
//         <HospitalContext.Provider value={{ hospital, setHospital }}>
//             {children}
//         </HospitalContext.Provider>
//     );
// }

// export function useHospital() {
//     const context = useContext(HospitalContext);

//     if (!context) {
//         throw new Error("useHospital must be used inside HospitalProvider");
//     }

//     return context;
// }



import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import { supabase } from "../lib/supabase";

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {

    const [hospital, setHospital] = useState({
        hospital_name: "MediTrack Hospital",
        hospital_address: "",
        contact_number: "",
        hospital_email: ""
    });

    const [loadingHospital, setLoadingHospital] = useState(true);

    // LOAD HOSPITAL SETTINGS
    useEffect(() => {
        async function loadHospital() {
            try {
                const { data, error } = await supabase
                    .from("hospital_settings")
                    .select("*")
                    .eq("id", 1)
                    .maybeSingle();

                if (error) throw error;

                if (data) {
                    setHospital(data);
                }

            } catch (error) {
                console.error("Hospital Loading Error:", error.message);
            } finally {
                setLoadingHospital(false);
            }
        }

        loadHospital();
    }, []);

    // UPDATE HOSPITAL SETTINGS
    const updateHospital = (data) => {
        setHospital(data);
    };

    return (
        <HospitalContext.Provider
            value={{
                hospital,
                setHospital,
                updateHospital,
                loadingHospital
            }}
        >
            {children}
        </HospitalContext.Provider>
    );
}

export function useHospital() {
    const context = useContext(HospitalContext);

    if (!context) {
        throw new Error(
            "useHospital must be used inside HospitalProvider"
        );
    }

    return context;
}
