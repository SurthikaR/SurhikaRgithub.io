import { useState, useEffect } from 'react'; // Fix HMR
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TicketList from '../components/TicketList';
import TicketFormModal from '../components/TicketFormModal';
import NotificationDropdown from '../components/NotificationDropdown';
import Settings from '../components/Settings'; // Import Settings
import axios from 'axios';

const getRoleGradient = (role) => {
    switch (role) {
        case 'admin': return 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)';
        case 'team_lead': return 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)';
        case 'developer': return 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
        case 'devops': return 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)';
        default: return 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)';
    }
};

const getSidebarClass = (role) => {
    switch (role) {
        case 'admin': return 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900';
        case 'team_lead': return 'bg-gradient-to-br from-orange-950 via-orange-900 to-amber-950';
        case 'developer': return 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950';
        case 'devops': return 'bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-950';
        default: return 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900';
    }
};

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0); // Trigger list refresh
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeView, setActiveView] = useState('tickets'); // 'tickets', 'users', 'settings'
    const [totalTickets, setTotalTickets] = useState(0);
    const [approvedTickets, setApprovedTickets] = useState(0);
    const [rejectedTickets, setRejectedTickets] = useState(0);

    useEffect(() => {
        fetchNotifications();
        // Optional: Poll for notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            if (user?.role === 'admin' || user?.role === 'devops') {
                try {
                    const token = localStorage.getItem('token');
                    const res = await axios.get('http://localhost:5000/api/tickets', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setTotalTickets(res.data.length);
                    setApprovedTickets(res.data.filter(t => t.status === 'approved').length);
                    setRejectedTickets(res.data.filter(t => t.status === 'rejected').length);
                } catch (error) {
                    console.error('Failed to fetch stats');
                }
            }
        };
        if (user) fetchStats();
    }, [user, refreshKey]);

    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Filter unread or show all sorted
            if (Array.isArray(res.data)) {
                const unread = res.data.filter(n => !n.is_read);
                setNotifications(unread);
            } else {
                console.error("Notifications API returned non-array:", res.data);
                setNotifications([]);
            }
        } catch (error) {
            console.error('Failed to fetch notifications');
        }
    };

    const handleMarkRead = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Remove from list or mark as read locally
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success('Marked as read', { duration: 1000 });
        } catch (error) {
            console.error('Failed to mark read');
        }
    };

    const handleLogout = () => {
        logout();
        toast.success('Logout successful', { duration: 1000 });
        navigate('/login');
    };

    const handleSuccess = () => {
        setRefreshKey(prev => prev + 1);
    }; return (
        <div className="flex h-screen bg-gray-50 font-sans antialiased selection:bg-blue-100 selection:text-blue-900 relative">
            {/* Sidebar Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar Container */}
            <aside className={`flex w-80 text-white shadow-2xl flex-col transition-transform duration-300 overflow-hidden ${getSidebarClass(user?.role)} 
                fixed inset-y-0 left-0 z-50 
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>

                {/* Close Button (Mobile Only) */}
                <button
                    onClick={() => setIsSidebarOpen(false)}
                    className="absolute top-4 right-4 text-white/70 hover:text-white z-50"
                >
                    <i className="fa-solid fa-xmark text-2xl"></i>
                </button>

                {/* Abstract shapes for sidebar bg */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/20 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>

                <div className="p-8 relative z-10">
                    <h1 className="text-3xl font-black flex items-center gap-3 tracking-tight text-white/95">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-white/20 to-white/5 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-inner">
                            <i className="fa-solid fa-ticket text-xl"></i>
                        </div>
                        TicketSys
                    </h1>
                </div>

                <nav className="mt-6 px-4 space-y-2 flex-1 relative z-10">
                    <p className="px-4 text-xs font-bold text-white/40 uppercase tracking-widest mb-4">Menu</p>
                    <div
                        onClick={() => { setActiveView('tickets'); setIsSidebarOpen(false); }}
                        className={`flex items-center gap-4 px-4 py-4 font-medium rounded-2xl cursor-pointer transition-all duration-300 group
                        ${activeView === 'tickets' ? 'bg-white/10 text-white shadow-lg backdrop-blur-sm border border-white/10' : 'text-white/60 hover:text-white hover:bg-white/5 hover:translate-x-1'}`}
                    >
                        <i className={`fa-solid fa-gauge-high text-lg w-6 text-center ${activeView === 'tickets' ? 'text-white' : 'text-white/50 group-hover:text-white transition-colors'}`}></i>
                        <span className="text-base">Dashboard</span>
                        {activeView === 'tickets' && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]"></div>}
                    </div>

                    <div className="flex items-center gap-4 px-4 py-4 text-white/40 font-medium rounded-2xl cursor-default group">
                        <i className="fa-solid fa-users text-lg w-6 text-center"></i>
                        <span className="text-base line-through decoration-white/20">Users</span>
                        <span className="ml-auto text-[10px] bg-white/5 px-2 py-0.5 rounded text-white/30 border border-white/5">Soon</span>
                    </div>

                    <div
                        onClick={() => { setActiveView('settings'); setIsSidebarOpen(false); }}
                        className={`flex items-center gap-4 px-4 py-4 font-medium rounded-2xl cursor-pointer transition-all duration-300 group
                        ${activeView === 'settings' ? 'bg-white/10 text-white shadow-lg backdrop-blur-sm border border-white/10' : 'text-white/60 hover:text-white hover:bg-white/5 hover:translate-x-1'}`}
                    >
                        <i className={`fa-solid fa-gear text-lg w-6 text-center ${activeView === 'settings' ? 'text-white' : 'text-white/50 group-hover:text-white transition-colors'}`}></i>
                        <span className="text-base">Settings</span>
                        {activeView === 'settings' && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]"></div>}
                    </div>
                </nav>

                <div className="p-6 relative z-10">
                    <div className="p-4 bg-gradient-to-br from-white/10 to-transparent rounded-2xl border border-white/5 backdrop-blur-md shadow-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-white/20 to-transparent flex items-center justify-center font-bold text-white text-lg shadow-inner border border-white/10">
                                {user?.username?.charAt(0).toUpperCase()}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-bold text-white truncate">{user?.username}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <div className={`w-2 h-2 rounded-full ${user?.role === 'admin' ? 'bg-blue-400' : 'bg-emerald-400'} animate-pulse`}></div>
                                    <p className="text-xs text-white/60 truncate capitalize font-medium">{user?.role?.replace('_', ' ')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden relative h-screen">
                {/* Header */}
                <header className="bg-white/70 backdrop-blur-xl sticky top-0 z-30 px-4 md:px-10 py-5 flex flex-col md:flex-row md:justify-between items-start md:items-center border-b border-gray-100 shadow-sm transition-all gap-4 md:gap-0">

                    <div className="w-full md:w-auto flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-800 truncate">
                                {activeView === 'settings' ? 'Settings' : (
                                    user?.role === 'admin' ? 'Admin Dashboard' :
                                        user?.role === 'team_lead' ? 'Team Lead Overview' :
                                            user?.role === 'devops' ? 'DevOps Control Center' : 'Developer Workspace'
                                )}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1 truncate">
                                {activeView === 'settings' ? 'Manage your account and preferences.' : "TicketSys"}
                            </p>
                        </div>

                        {/* Hamburger Button (Mobile & Desktop) */}
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="text-gray-500 hover:text-blue-600 transition-colors p-1"
                        >
                            <i className="fa-solid fa-bars text-2xl"></i>
                        </button>
                    </div>

                    <div className="flex items-center justify-between w-full md:w-auto gap-6 border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className={`transition-colors relative ${showNotifications ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`}
                            >
                                <i className="fa-solid fa-bell text-xl"></i>
                                {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>}
                            </button>
                            {showNotifications && (
                                <NotificationDropdown
                                    notifications={notifications}
                                    onMarkRead={handleMarkRead}
                                    onClose={() => setShowNotifications(false)}
                                />
                            )}
                        </div>
                        <button
                            onClick={handleLogout}
                            className="bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center gap-2 group"
                        >
                            <i className="fa-solid fa-right-from-bracket group-hover:rotate-180 transition-transform duration-300"></i>
                            Logout
                        </button>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto relative p-6 transition-all duration-500">
                    {/* Dynamic Role Background */}
                    <div className="absolute inset-0 z-0 pointer-events-none"
                        style={{
                            backgroundImage: getRoleGradient(user?.role)
                        }}
                    ></div>

                    <div className="relative z-10">
                        {activeView === 'tickets' && (
                            <>
                                {/* Action Bar */}
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-2xl font-bold text-gray-800">Tickets Overview</h3>
                                    {(user?.role === 'developer' || user?.role === 'devops') && (
                                        <button
                                            onClick={() => setIsModalOpen(true)}
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-md transition-all flex items-center gap-2"
                                        >
                                            <i className="fa-solid fa-plus"></i>
                                            Create Ticket
                                        </button>
                                    )}
                                </div>

                                {/* Stats Card for Admin and DevOps */}
                                {(user?.role === 'admin' || user?.role === 'devops') && (
                                    <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {/* Total Tickets */}
                                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between transition-transform hover:scale-[1.02]">
                                            <div>
                                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Tickets</p>
                                                <p className="text-3xl font-black text-gray-800 mt-2">{totalTickets}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
                                                <i className="fa-solid fa-ticket text-xl"></i>
                                            </div>
                                        </div>

                                        {/* Approved Tickets */}
                                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between transition-transform hover:scale-[1.02]">
                                            <div>
                                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Approved</p>
                                                <p className="text-3xl font-black text-green-600 mt-2">{approvedTickets}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shadow-inner">
                                                <i className="fa-solid fa-check-circle text-xl"></i>
                                            </div>
                                        </div>

                                        {/* Rejected Tickets */}
                                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between transition-transform hover:scale-[1.02]">
                                            <div>
                                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Rejected</p>
                                                <p className="text-3xl font-black text-red-600 mt-2">{rejectedTickets}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600 shadow-inner">
                                                <i className="fa-solid fa-xmark text-xl"></i>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Ticket List Section */}
                                <TicketList key={refreshKey} />
                            </>
                        )}

                        {activeView === 'settings' && (
                            <Settings />
                        )}
                    </div>
                </main>
            </div>

            <TicketFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleSuccess}
            />
        </div>
    );
};

export default Dashboard;
