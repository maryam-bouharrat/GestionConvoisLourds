// store.js
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
    auth: {
        username: '',
        email: '',
        profileImage: '',
        role: '',
        token: '', // Add token to the state
    },
    setUsername: (name) => set((state) => ({ auth: { ...state.auth, username: name } })),
    setEmail: (email) => set((state) => ({ auth: { ...state.auth, email } })),
    setProfileImage: (image) => set((state) => ({ auth: { ...state.auth, profileImage: image } })),
    setRole: (role) => set((state) => ({ auth: { ...state.auth, role: role } })),
    setToken: (token) => set((state) => ({ auth: { ...state.auth, token: token } })), // Add a function to set the token
}));
