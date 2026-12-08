import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    try {
      const savedToken = localStorage.getItem('medislot_token');
      const savedUser = localStorage.getItem('medislot_user');
      const user = savedUser ? JSON.parse(savedUser) : null;
      return {
        user,
        token: savedToken || null,
        role: user?.role || null,
      };
    } catch {
      return { user: null, token: null, role: null };
    }
  });

  const login = (user, token) => {
    localStorage.setItem('medislot_token', token);
    localStorage.setItem('medislot_user', JSON.stringify(user));
    setAuthState({
      user,
      token,
      role: user?.role || null,
    });
  };

  const logout = () => {
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_user');
    setAuthState({
      user: null,
      token: null,
      role: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        role: authState.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
