import React, { createContext, useEffect, useState } from "react";

import{getMe}from "./services/auth.api"

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {


    const [user, setUser] = useState(null); // user have to rehydrate at production
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const controller = new AbortController()
        const restoreSession = async () => {
            try {
                const data = await getMe({ signal: controller.signal })
                setUser(data.user)
            } catch {
                if (!controller.signal.aborted) setUser(null)
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }
        restoreSession()
        return () => controller.abort()
    }, [])


    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    );
};
