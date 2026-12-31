
import { useEffect, useState } from "react";
import { AuthContext } from "./auth.context.js";
import { getMe } from "./services/auth.api";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            try {
                const data = await getMe();

                if (isMounted) {
                    setUser(data?.user || null);
                }
            } catch (error) {
                if (isMounted) {
                    setUser(null);
                }

                console.error(
                    "Authentication initialization failed:",
                    error
                );
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        initializeAuth();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                setLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
