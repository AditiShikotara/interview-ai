
import { useContext } from "react";
import { AuthContext } from "../auth.context.js";
import {
    getApiErrorMessage,
    login,
    logout,
    register,
} from "../services/auth.api";

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    const { user, setUser, loading, setLoading } = context;

    const handleLogin = async ({ email, password }) => {
        setLoading(true);

        try {
            const data = await login({ email, password });

            if (!data?.user) {
                throw new Error("Invalid login response from server.");
            }

            setUser(data.user);

            return {
                success: true,
                message: "Login successful",
            };
        } catch (error) {
            return {
                success: false,
                message: getApiErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true);

        try {
            const data = await register({ username, email, password });

            if (!data?.user) {
                throw new Error("Invalid registration response from server.");
            }

            setUser(data.user);

            return {
                success: true,
                message: "Registration successful",
            };
        } catch (error) {
            return {
                success: false,
                message: getApiErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);

        try {
            await logout();
            setUser(null);

            return {
                success: true,
                message: "Logout successful",
            };
        } catch (error) {
            return {
                success: false,
                message: getApiErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    };

    return {
        user,
        loading,
        handleLogin,
        handleRegister,
        handleLogout,
    };
};
