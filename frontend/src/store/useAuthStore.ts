import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('traveloop_user') || 'null'),
  token: localStorage.getItem('traveloop_token'),
  
  login: (user, token) => {
    localStorage.setItem('traveloop_user', JSON.stringify(user));
    localStorage.setItem('traveloop_token', token);
    set({ user, token });
  },
  
  logout: () => {
    localStorage.removeItem('traveloop_user');
    localStorage.removeItem('traveloop_token');
    set({ user: null, token: null });
  },
}));
