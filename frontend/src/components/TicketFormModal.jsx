import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const TicketFormModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'low',
        environment: 'dev',
        assigned_to: ''
    });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchUsers();
            if (initialData) {
                setFormData({
                    title: initialData.title,
                    description: initialData.description || '',
                    priority: initialData.priority,
                    environment: initialData.environment || 'dev',
                    assigned_to: initialData.assigned_to || ''
                });
            } else {
                setFormData({ title: '', description: '', priority: 'low', environment: 'dev', assigned_to: '' });
            }
        }
    }, [isOpen, initialData]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = initialData
                ? `http://localhost:5000/api/tickets/${initialData.id}`
                : 'http://localhost:5000/api/tickets';
            const method = initialData ? 'put' : 'post';

            await axios[method](url, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success(initialData ? 'Ticket updated' : 'Ticket created');
            onSuccess();
            onClose();
        } catch (error) {
            toast.error('Operation failed');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">{initialData ? 'Edit Ticket' : 'Create New Ticket'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Title</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                        <textarea
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows="3"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        ></textarea>
                    </div>

                    <div className="flex gap-4 mb-6">
                        <div className="w-1/3">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Environment</label>
                            <select
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
                                value={formData.environment}
                                onChange={(e) => setFormData({ ...formData, environment: e.target.value, assigned_to: '' })}
                            >
                                <option value="dev">Dev</option>
                                <option value="live">Live</option>
                            </select>
                        </div>
                        <div className="w-1/3">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Priority</label>
                            <select
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>
                        <div className="w-1/3">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Assign To</label>
                            <select
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.assigned_to}
                                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                            >
                                <option value="">Select User</option>
                                {users
                                    .filter(u => {
                                        if (formData.environment === 'dev') return u.role === 'devops';
                                        if (formData.environment === 'live') return u.role === 'team_lead';
                                        return true;
                                    })
                                    .map(u => (
                                        <option key={u.id} value={u.id}>{u.username} ({u.role})</option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {loading && <i className="fa-solid fa-circle-notch animate-spin"></i>}
                            {loading ? 'Saving...' : 'Save Ticket'}
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
};
export default TicketFormModal;
