import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Settings = () => {
    const { user, login } = useAuth(); // Need login to update stored user data
    const [darkMode, setDarkMode] = useState(false);
    const [emailUpdates, setEmailUpdates] = useState(true);

    // Form State
    const [formData, setFormData] = useState({
        username: user?.username || '',
        role: user?.role || '',
        currentPassword: '',
        newPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Update form if user changes (e.g. after refresh)
    // useEffect(() => {
    //     if (user) {
    //         setFormData(prev => ({ ...prev, username: user.username, role: user.role }));
    //     }
    // }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/users/my-profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Settings saved successfully!');
                // Update local user state
                // This assumes login function can accept partial updates or we just rely on next fetch
                // Ideally, update the context
                // Ensure token persists if password changed? Usually token is fine.
                setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
            } else {
                toast.error(data.message || 'Failed to save settings');
            }
        } catch (error) {
            toast.error('Error saving settings');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Account Settings</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Role {user?.role !== 'admin' && <span className="text-xs text-slate-400 font-normal ml-2">(Admin only)</span>}</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            disabled={user?.role !== 'admin'}
                            className={`w-full px-4 py-2 border rounded-lg transition-all appearance-none capitalize
                            ${user?.role === 'admin'
                                    ? 'bg-white border-gray-300 focus:ring-2 focus:ring-blue-500 cursor-pointer'
                                    : 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed'}`}
                        >
                            <option value="admin">Admin</option>
                            <option value="team_lead">Team Lead</option>
                            <option value="developer">Developer</option>
                            <option value="devops">DevOps</option>
                        </select>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                                <i className="fa-solid fa-shield-halved"></i> Change Password
                            </h4>
                            <p className="text-sm text-blue-600 mb-4">To change your password, you must enter your current password first.</p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            name="currentPassword"
                                            value={formData.currentPassword}
                                            onChange={handleChange}
                                            placeholder="Enter current password"
                                            className="w-full pl-4 pr-12 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-600 cursor-pointer focus:outline-none"
                                        >
                                            <i className={`fa-solid ${showCurrentPassword ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="newPassword"
                                            value={formData.newPassword}
                                            onChange={handleChange}
                                            placeholder="Enter new password"
                                            className="w-full pl-4 pr-12 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-blue-600 cursor-pointer focus:outline-none"
                                        >
                                            <i className={`fa-solid ${showPassword ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Preferences</h3>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                            <p className="font-semibold text-gray-800">Dark Mode</p>
                            <p className="text-sm text-gray-500">Switch between light and dark themes</p>
                        </div>
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-gray-300'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                            <p className="font-semibold text-gray-800">Email Notifications</p>
                            <p className="text-sm text-gray-500">Receive updates about ticket status</p>
                        </div>
                        <button
                            onClick={() => setEmailUpdates(!emailUpdates)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${emailUpdates ? 'bg-blue-600' : 'bg-gray-300'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${emailUpdates ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-semibold shadow-md transition-all flex items-center gap-2 ${isSaving ? 'opacity-70 cursor-wait' : ''}`}
                    >
                        {isSaving && <i className="fa-solid fa-circle-notch animate-spin text-sm"></i>}
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;
