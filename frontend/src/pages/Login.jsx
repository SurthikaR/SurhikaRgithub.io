import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { encryptData, decryptData } from '../utils/security';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Load saved credentials on mount
    useEffect(() => {
        const savedCreds = localStorage.getItem('secure_creds');
        if (savedCreds) {
            const parsed = decryptData(savedCreds);
            if (parsed) {
                setUsername(parsed.username);
                setPassword(parsed.password);
                setRememberMe(true);
            }
        }
    }, []);

    const demoUsers = [
        { label: 'Admin (admin)', username: 'admin', password: 'admin123', role: 'Admin' },

        { label: 'Team Lead 1', username: 'teamlead1', password: 'password123', role: 'Team Lead' },
        { label: 'Team Lead 2', username: 'teamlead2', password: 'password123', role: 'Team Lead' },
        { label: 'Team Lead 3', username: 'teamlead3', password: 'password123', role: 'Team Lead' },

        { label: 'Developer 1', username: 'dev1', password: 'password123', role: 'Developer' },
        { label: 'Developer 2', username: 'dev2', password: 'password123', role: 'Developer' },
        { label: 'Developer 3', username: 'dev3', password: 'password123', role: 'Developer' },

        { label: 'DevOps 1', username: 'devops1', password: 'password123', role: 'DevOps' },
        { label: 'DevOps 2', username: 'devops2', password: 'password123', role: 'DevOps' },
        { label: 'DevOps 3', username: 'devops3', password: 'password123', role: 'DevOps' },
    ];

    const handleDemoSelect = (e) => {
        const selectedUser = demoUsers.find(u => u.username === e.target.value);
        if (selectedUser) {
            setUsername(selectedUser.username);
            setPassword(''); // Clear password so user must enter it manually
        }
    };

    // RPLL: Role-Permission Login Logic Pattern
    const executeRoleBasedLoginLogic = (userData) => {
        const role = userData.role.toLowerCase().replace(' ', '_'); // Normalize: 'Team Lead' -> 'team_lead'

        // Define role-based destinations or actions
        // This makes the logic explicit and scalable
        const roleDestinations = {
            'admin': '/dashboard',
            'team_lead': '/dashboard',
            'developer': '/dashboard',
            'devops': '/dashboard',
            'default': '/dashboard'
        };

        const destination = roleDestinations[role] || roleDestinations['default'];

        // Visual Feedback for RPLL
        toast.dismiss(); // Clear previous toasts
        toast.success(`Welcome back, ${userData.role}!`, {
            icon: '👋',
            duration: 2000,
            style: {
                borderRadius: '10px',
                background: '#333',
                color: '#fff',
            },
        });

        console.log(`[RPLL Pattern] Role: ${role} -> Redirecting to: ${destination}`);

        // Small delay to let the user see the success message before redirecting
        setTimeout(() => {
            navigate(destination);
        }, 800);
    };

    const handleForgotPassword = () => {
        toast('Please contact your administrator to reset your credentials.', {
            icon: 'ℹ️',
            style: {
                borderRadius: '10px',
                background: '#333',
                color: '#fff',
            },
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username,
                password
            });

            const { accessToken, ...userData } = response.data;
            login(userData, accessToken, rememberMe);

            // Handle Secure Credential Storage
            if (rememberMe) {
                const encrypted = encryptData({ username, password });
                if (encrypted) {
                    localStorage.setItem('secure_creds', encrypted);
                }
            } else {
                localStorage.removeItem('secure_creds');
            }

            // Execute RPLL Pattern
            executeRoleBasedLoginLogic(userData);

        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
            setLoading(false);
        }
    };

    // Remove the generic useEffect redirect to rely on the explicit RPLL function
    // useEffect(() => {
    //     if (user) {
    //         navigate('/dashboard');
    //     }
    // }, [user, navigate]);

    const createRipple = (event) => {
        const button = event.currentTarget;
        const circle = document.createElement("span");
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
        circle.classList.add("ripple");

        const ripple = button.getElementsByClassName("ripple")[0];
        if (ripple) {
            ripple.remove();
        }

        button.appendChild(circle);
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50">
            {/* Reference-Matched Wave Background */}
            <div className="absolute inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#E0C3FC] to-[#8EC5FC]">
                {/* Wave 1 - Soft Middle Curve */}
                <div className="absolute top-0 left-0 w-full h-full opacity-40">
                    <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full preserve-3d" preserveAspectRatio="none">
                        <path fill="#ffffff" fillOpacity="0.3" d="M0,192L60,197.3C120,203,240,213,360,208C480,203,600,181,720,181.3C840,181,960,203,1080,213.3C1200,224,1320,224,1380,224L1440,224L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z"></path>
                    </svg>
                </div>

                {/* Wave 2 - Bottom Flow */}
                <div className="absolute bottom-0 left-0 w-full h-1/2 opacity-30">
                    <svg viewBox="0 0 1440 320" className="w-full h-full" preserveAspectRatio="none">
                        <path fill="#ffffff" fillOpacity="0.6" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,186.7C1248,192,1344,192,1392,192L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>

                {/* Top Right Subtle Accent */}
                <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-white rounded-full mix-blend-overlay filter blur-[100px] opacity-20 translate-x-1/4 -translate-y-1/4"></div>
            </div>
            <style>{`
                span.ripple {
                    position: absolute;
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 600ms linear;
                    background-color: rgba(255, 255, 255, 0.7);
                }
                @keyframes ripple {
                    to {
                        transform: scale(4);
                        opacity: 0;
                    }
                }
            `}</style>

            <div className="relative z-10 bg-white/70 backdrop-blur-2xl border border-white/50 p-10 rounded-3xl shadow-2xl w-full max-w-[440px] transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white mb-6 shadow-xl shadow-blue-500/20 transform hover:scale-105 transition-all duration-300">
                        <i className="fa-solid fa-ticket text-4xl"></i>
                    </div>
                    <h2 className="text-4xl font-black text-slate-800 mb-3 tracking-tight">TicketSys</h2>
                    <p className="text-slate-500 text-lg font-medium">Sign in to your workspace</p>
                </div>

                <div className="mb-8 bg-white/50 rounded-2xl p-1 border border-white/60 shadow-inner">
                    <FormControl fullWidth variant="standard" sx={{ m: 0 }}>
                        {/* Material UI Component adjustments would go here, effectively simplified for brevity in this replace but maintaining logic */}
                        <Select
                            displayEmpty
                            value=""
                            onChange={handleDemoSelect}
                            renderValue={() => <span className="text-slate-400 font-medium pl-2">Quick Login (Select Role)</span>}
                            sx={{
                                '&:before, &:after': { display: 'none' },
                                '& .MuiSelect-select': { py: 1.5, px: 2, borderRadius: 2, bgcolor: 'transparent' }
                            }}
                        >
                            <MenuItem value="" disabled>Select a user to auto-fill</MenuItem>
                            {demoUsers.map(user => (
                                <MenuItem key={user.username} value={user.username} sx={{ py: 1.5 }}>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-700">{user.label}</span>
                                        <span className="text-xs text-slate-400">{user.role}</span>
                                    </div>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Username</label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-4 pr-4 py-4 bg-white/50 border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 placeholder-slate-400 transition-all font-medium"
                                placeholder="Enter your username"
                                required
                            />
                            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                <i className="fa-solid fa-user"></i>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                        <div className="relative group">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-4 pr-12 py-4 bg-white/50 border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 placeholder-slate-400 transition-all font-medium"
                                placeholder="••••••••"
                                required
                            />
                            <div className="absolute inset-y-0 right-4 flex items-center text-slate-400 transition-colors">
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="focus:outline-none hover:text-blue-600 transition-colors cursor-pointer"
                                >
                                    <i className={`fa-solid ${showPassword ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Remember Me & Forgot Password Row */}
                    <div className="flex items-center justify-between mt-2 mb-6">
                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                            />
                            <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 cursor-pointer select-none">
                                Remember me
                            </label>
                        </div>
                        <div className="text-sm">
                            <button
                                type="button"
                                onClick={handleForgotPassword}
                                className="font-medium text-blue-600 hover:text-blue-500 hover:underline focus:outline-none"
                            >
                                Forgot password?
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        onClick={createRipple}
                        className={`relative w-full overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 ${loading ? 'opacity-70 cursor-wait' : ''}`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2 relative z-10">
                                <i className="fa-solid fa-circle-notch animate-spin"></i> Signing in...
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2 relative z-10">
                                Sign In <i className="fa-solid fa-arrow-right"></i>
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-slate-400 text-sm font-medium">
                        © 2024 TicketSys • <span className="text-blue-500 cursor-pointer hover:underline">Privacy</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
