import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        console.error('[useAuth] AuthContext is undefined. Ensure component is wrapped in AuthProvider.');
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('[AuthProvider] Checking storage...');
        // Check local storage first (Remember Me)
        let storedUser = localStorage.getItem('user');
        let token = localStorage.getItem('token');

        // If not in local, check session storage (Default)
        if (!storedUser || !token) {
            storedUser = sessionStorage.getItem('user');
            token = sessionStorage.getItem('token');
        }

        if (storedUser && token) {
            console.log('[AuthProvider] User found in storage', storedUser);
            setUser(JSON.parse(storedUser));
        } else {
            console.log('[AuthProvider] No user found');
        }
        setLoading(false);
    }, []);

    const login = (userData, token, rememberMe = false) => {
        console.log('[AuthProvider] Login called', userData);
        if (rememberMe) {
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('token', token);
        } else {
            sessionStorage.setItem('user', JSON.stringify(userData));
            sessionStorage.setItem('token', token);
        }
        setUser(userData);
    };

    const logout = () => {
        console.log('[AuthProvider] Logout called');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('token');
        setUser(null);
    };

    if (loading) {
        console.log('[AuthProvider] Loading...');
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    console.log('[AuthProvider] Rendering Provider. User:', user);

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
