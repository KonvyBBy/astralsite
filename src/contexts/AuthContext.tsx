
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  requireAuth: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple hash function for passwords (not for production - use bcrypt in real apps)
const simpleHash = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'astral_salt_key_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved session in localStorage
    const savedUser = localStorage.getItem('astral_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('astral_user');
      }
    }
    setLoading(false);
  }, []);

  const register = async (
    email: string,
    password: string,
    name: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (existingUser) {
        return { success: false, error: 'This email is already registered' };
      }

      // Hash the password
      const passwordHash = await simpleHash(password);

      // Create new user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          email: email.toLowerCase(),
          password_hash: passwordHash,
          full_name: name,
          role: 'customer',
        })
        .select()
        .single();

      if (error) {
        console.error('Registration error:', error);
        return { success: false, error: 'Failed to create account' };
      }

      // Set user and save to localStorage
      const userData: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.full_name,
        role: newUser.role,
        createdAt: newUser.created_at,
      };

      setUser(userData);
      localStorage.setItem('astral_user', JSON.stringify(userData));

      return { success: true };
    } catch (error: any) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed' };
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Hash the password
      const passwordHash = await simpleHash(password);

      // Find user with matching email and password
      const { data: foundUser, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('password_hash', passwordHash)
        .maybeSingle();

      if (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Login failed' };
      }

      if (!foundUser) {
        return { success: false, error: 'Incorrect email or password' };
      }

      // Set user and save to localStorage
      const userData: User = {
        id: foundUser.id,
        email: foundUser.email,
        name: foundUser.full_name,
        role: foundUser.role,
        createdAt: foundUser.created_at,
      };

      setUser(userData);
      localStorage.setItem('astral_user', JSON.stringify(userData));

      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('astral_user');
  };

  const requireAuth = (): boolean => {
    return user !== null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
        requireAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
