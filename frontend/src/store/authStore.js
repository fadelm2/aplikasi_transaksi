import { create } from 'zustand';
import api from '../lib/axios';

const useAuthStore = create((set) => ({
    user: null, // { id, role } - in real app decode token or fetch profile
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),

    login: async (username, password) => {
        try {
            const response = await api.post('/login', { username, password });
            const { token } = response.data;

            localStorage.setItem('token', token);
            set({ token, isAuthenticated: true });

            // Ideally here we decode the token to get role, or fetch user profile
            // For now, let's assume we can fetch profile or decode
            // Simplification: just set authenticated. 
            // We need role for routing. Let's decode or fetch.
            // Since backend doesn't have /me endpoint yet, I will rely on token presence.
            // I can add a fake role decoder or just assume token is valid.
            // NOTE: For MVP, I will just store token.

            return true;
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false });
    }
}));

export default useAuthStore;
