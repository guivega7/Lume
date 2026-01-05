import { createContext, ReactNode, useState, useEffect } from 'react';
import { api } from '@/services/api';
import axios from 'axios';

interface User {
  email: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  signIn: (data: any) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const isAuthenticated = !!user;

  useEffect(() => {
    const token = localStorage.getItem('lume.token');
    const savedUser = localStorage.getItem('lume.user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  async function signIn({ email, password }: any) {
    try {
      // Usando a URL base do ambiente ou localhost como fallback
      const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      // Remove /api se estiver presente na variável de ambiente, pois auth é na raiz
      const authURL = baseURL.replace(/\/api$/, '');
      
      const response = await axios.post(`${authURL}/auth/login`, {
        email,
        password,
      });

      const { token } = response.data;

      localStorage.setItem('lume.token', token);
      localStorage.setItem('lume.user', JSON.stringify({ email }));
      
      setUser({ email });
      
      // Configura o token no header padrão para requisições futuras imediatas
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  function signOut() {
    localStorage.removeItem('lume.token');
    localStorage.removeItem('lume.user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
