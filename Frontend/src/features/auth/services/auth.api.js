
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
});

export const getApiErrorMessage = (error) => {
    if (error.response) {
        return error.response.data?.message ||
            "Something went wrong. Please try again.";
    }

    if (error.request) {
        return "Server is not responding. Please check your internet connection.";
    }

    return error.message || "An unexpected error occurred.";
};

export async function register({ username, email, password }) {
    const response = await api.post("/api/auth/register", {
        username,
        email,
        password,
    });

    return response.data;
}

export async function login({ email, password }) {
    const response = await api.post("/api/auth/login", {
        email,
        password,
    });

    return response.data;
}

export async function logout() {
    const response = await api.get("/api/auth/logout");

    return response.data;
}

export async function getMe() {
    const response = await api.get("/api/auth/get-me");

    return response.data;
}
