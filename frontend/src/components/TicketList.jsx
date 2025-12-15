import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import DeleteModal from './DeleteModal';
import TicketFormModal from './TicketFormModal';

const TicketList = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteId, setDeleteId] = useState(null);
    const [expandedTicketId, setExpandedTicketId] = useState(null); // Track expanded ticket
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTicket, setEditingTicket] = useState(null);
    const { user } = useAuth();

    const [devOpsUsers, setDevOpsUsers] = useState([]);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [selectedDevOpsId, setSelectedDevOpsId] = useState('');

    useEffect(() => {
        fetchTickets();
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const devops = response.data.filter(u => u.role === 'devops');
            setDevOpsUsers(devops);
            if (devops.length > 0) setSelectedDevOpsId(devops[0].id);
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const fetchTickets = async () => {
        try {
            const token = localStorage.getItem('token');
            // Assuming localhost:5000 for now. In prod, use env.
            const response = await axios.get('http://localhost:5000/api/tickets', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTickets(response.data);
            return response.data; // Return data for chaining
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch tickets');
            return [];
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/tickets/${deleteId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Ticket deleted successfully');
            fetchTickets();
            setDeleteId(null);
        } catch (error) {
            console.error('Delete error (verifying success anyway):', error);

            // Self-healing: Check if ticket was actually deleted despite error
            const currentTickets = await fetchTickets();
            const stillExists = currentTickets.find(t => t.id === deleteId);

            if (!stillExists) {
                toast.success('Ticket deleted (Backend warning ignored)');
                setDeleteId(null);
            } else {
                const errorMessage = error.response?.data?.message || 'Failed to delete ticket';
                const errorDetails = error.response?.data?.error || '';
                toast.error(`${errorMessage}: ${errorDetails}`);
            }
        }
    };

    const updateStatus = async (id, newStatus, assignedTo = null) => {
        try {
            const token = localStorage.getItem('token');
            const payload = { status: newStatus };
            if (assignedTo) payload.assigned_to = assignedTo;

            await axios.put(`http://localhost:5000/api/tickets/${id}`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`Status updated to ${newStatus.replace(/_/g, ' ')}`);
            fetchTickets();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const openAssignModal = (ticketId) => {
        setSelectedTicketId(ticketId);
        setIsAssignModalOpen(true);
    };

    const handleAssignAndApprove = async () => {
        if (!selectedDevOpsId) {
            toast.error('Please select a DevOps engineer');
            return;
        }
        await updateStatus(selectedTicketId, 'pending_devops_approval', selectedDevOpsId);
        setIsAssignModalOpen(false);
        setSelectedTicketId(null);
    };

    const toggleDetails = (id) => {
        if (expandedTicketId === id) {
            setExpandedTicketId(null);
        } else {
            setExpandedTicketId(id);
        }
    };

    const handleEdit = (ticket) => {
        setEditingTicket(ticket);
        setIsEditModalOpen(true);
    };

    const handleEditSuccess = () => {
        fetchTickets();
        setIsEditModalOpen(false);
        setEditingTicket(null);
    };

    const filteredTickets = tickets.filter(ticket => {
        // Developers see only their own tickets
        if (user.role === 'developer' && ticket.created_by !== user.id) {
            return false;
        }

        // Team Leads see only tickets assigned to them
        if (user.role === 'team_lead' && ticket.assigned_to !== user.id) {
            return false;
        }

        const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
        const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (ticket.description && ticket.description.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesStatus && matchesSearch;
    });

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );

    const StatusBadge = ({ status }) => {
        const styles = {
            pending_tl_approval: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
            pending_devops_approval: 'bg-purple-50 text-purple-700 ring-1 ring-purple-600/20',
            approved: 'bg-green-50 text-green-700 ring-1 ring-green-600/20',
            rejected: 'bg-red-50 text-red-700 ring-1 ring-red-600/20',
        };

        const labels = {
            pending_tl_approval: 'Pending TL',
            pending_devops_approval: 'Pending DevOps',
            approved: 'Approved',
            rejected: 'Rejected'
        };

        return (
            <span className={`px-3 py-1 inline-flex items-center text-xs font-bold uppercase tracking-wider rounded-lg ${styles[status] || 'bg-gray-50 text-gray-600 ring-1 ring-gray-600/20'}`}>
                <span className={`mr-2 w-1.5 h-1.5 rounded-full bg-current opacity-60`}></span>
                {labels[status] || status.replace(/_/g, ' ')}
            </span>
        );
    };

    const TableContent = ({ ticketsToRender, isRejectedTable = false }) => (
        <div className={`rounded-2xl shadow-xl overflow-hidden border ${isRejectedTable ? 'bg-red-50/40 shadow-red-100/50 border-red-100' : 'bg-white shadow-gray-200/50 border-gray-100'}`}>
            <div className="overflow-x-auto">
                <table className={`min-w-full divide-y ${isRejectedTable ? 'divide-red-100' : 'divide-gray-100'}`}>
                    <thead>
                        <tr className={isRejectedTable ? 'bg-red-50/80' : 'bg-gray-50/80'}>
                            <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-widest ${isRejectedTable ? 'text-red-400' : 'text-gray-400'}`}>Details</th>
                            <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-widest ${isRejectedTable ? 'text-red-400' : 'text-gray-400'}`}>Status</th>
                            <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-widest ${isRejectedTable ? 'text-red-400' : 'text-gray-400'}`}>
                                {user.role === 'developer' ? 'Environment' : 'Priority'}
                            </th>
                            <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-widest ${isRejectedTable ? 'text-red-400' : 'text-gray-400'}`}>Assignee</th>
                            {!isRejectedTable && user.role !== 'developer' && (
                                <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className={`bg-white divide-y ${isRejectedTable ? 'divide-red-50' : 'divide-gray-100'}`}>
                        {ticketsToRender.map(ticket => (
                            <>
                                <tr key={ticket.id} className={`${isRejectedTable ? 'hover:bg-red-50/30' : 'hover:bg-blue-50/30'} transition-colors group`}>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`font-semibold text-base transition-colors ${isRejectedTable ? 'text-gray-800 group-hover:text-red-700' : 'text-gray-800 group-hover:text-blue-700'}`}>{ticket.title}</span>
                                                {/* Developer Edit for Rejected Tickets */}
                                                {(user.role === 'developer' && ticket.status === 'rejected') && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleEdit(ticket); }}
                                                        className="text-indigo-600 hover:text-indigo-900 flex items-center gap-1 text-[10px] font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 uppercase tracking-wide hover:bg-indigo-100 transition-colors"
                                                        title="Edit and Resubmit"
                                                    >
                                                        <i className="fa-solid fa-pen-to-square"></i>
                                                        Edit
                                                    </button>
                                                )}
                                            </div>
                                            <span className="text-xs text-gray-400 truncate max-w-xs">{ticket.description || 'No description'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={ticket.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {user.role === 'developer' ? (
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize 
                                                ${ticket.environment === 'live' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                                                <i className={`fa-solid ${ticket.environment === 'live' ? 'fa-globe' : 'fa-code'} text-[10px]`}></i>
                                                {ticket.environment || 'Dev'}
                                            </span>
                                        ) : (
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize
                                                ${ticket.priority === 'high' ? 'bg-red-50 text-red-600 border border-red-100' :
                                                    ticket.priority === 'medium' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                                                        'bg-green-50 text-green-600 border border-green-100'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${ticket.priority === 'high' ? 'bg-red-500' :
                                                    ticket.priority === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                                                    }`}></span>
                                                {ticket.priority}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-base text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                                                {ticket.Assignee?.username ? ticket.Assignee.username.charAt(0).toUpperCase() : '?'}
                                            </div>
                                            {ticket.Assignee?.username || 'Unassigned'}
                                        </div>
                                    </td>
                                    {user.role !== 'developer' && (
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center justify-center gap-2">
                                                {(user.role === 'admin' || user.role === 'devops') && (
                                                    <button
                                                        onClick={() => toggleDetails(ticket.id)}
                                                        className={`text-gray-500 hover:text-blue-600 transition-colors ${expandedTicketId === ticket.id ? 'text-blue-600' : ''}`}
                                                        title="View Details"
                                                    >
                                                        <i className="fa-solid fa-eye text-lg"></i>
                                                    </button>
                                                )}
                                                {/* Team Lead Actions */}
                                                {ticket.status === 'pending_tl_approval' && (user.role === 'team_lead') && (
                                                    <>
                                                        <button onClick={() => openAssignModal(ticket.id)} className="text-green-600 hover:text-green-800 bg-green-50 px-2 py-1 rounded text-xs font-bold border border-green-200">Approve</button>
                                                        <button onClick={() => updateStatus(ticket.id, 'rejected')} className="text-red-600 hover:text-red-800 bg-red-50 px-2 py-1 rounded text-xs font-bold border border-red-200 ml-2">Reject</button>
                                                    </>
                                                )}
                                                {/* DevOps Actions */}
                                                {ticket.status === 'pending_devops_approval' && (user.role === 'devops') && (
                                                    <>
                                                        <button onClick={() => updateStatus(ticket.id, 'approved')} className="text-green-600 hover:text-green-800 bg-green-50 px-2 py-1 rounded text-xs font-bold border border-green-200">Approve</button>
                                                        <button onClick={() => updateStatus(ticket.id, 'rejected')} className="text-red-600 hover:text-red-800 bg-red-50 px-2 py-1 rounded text-xs font-bold border border-red-200">Reject</button>
                                                    </>
                                                )}
                                                {/* DevOps Actions: Edit & Delete */}
                                                {(user.role === 'devops') && (
                                                    <>
                                                        <button onClick={() => { handleEdit(ticket); }} className="text-blue-400 hover:text-blue-600 p-2" title="Edit Ticket"><i className="fa-regular fa-pen-to-square"></i></button>
                                                        <button onClick={() => { setDeleteId(ticket.id); }} className="text-red-400 hover:text-red-600 p-2" title="Delete Ticket"><i className="fa-regular fa-trash-can"></i></button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                                {/* Expanded Details Row */}
                                {expandedTicketId === ticket.id && (user.role === 'admin' || user.role === 'devops') && (
                                    <tr className="bg-gray-50/50 animate-fadeIn">
                                        <td colSpan="5" className="px-6 py-4">
                                            <div className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm flex flex-wrap gap-8 text-base">
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Created By</p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                                                            {ticket.Creator?.username ? ticket.Creator.username.charAt(0).toUpperCase() : '?'}
                                                        </div>
                                                        <span className="font-semibold text-gray-700">{ticket.Creator?.username || 'Unknown'}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Created Date</p>
                                                    <p className="mt-1 font-semibold text-gray-700">
                                                        <i className="fa-regular fa-calendar mr-2 text-gray-400"></i>
                                                        {new Date(ticket.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Created Time</p>
                                                    <p className="mt-1 font-semibold text-gray-700">
                                                        <i className="fa-regular fa-clock mr-2 text-gray-400"></i>
                                                        {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Ticket ID</p>
                                                    <p className="mt-1 font-mono text-gray-500">#{ticket.id}</p>
                                                </div>
                                            </div>

                                            {/* History / Timeline Section - Chronological Order (1. Created... 2. Approved...) */}
                                            <div className="mt-4 bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                                <h4 className="text-base font-bold text-gray-800 mb-6 border-b border-gray-100 pb-2">Ticket Journey</h4>
                                                <div className="space-y-6 relative ml-3">
                                                    {/* Vertical Line */}
                                                    <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gray-100"></div>

                                                    {ticket.ActivityLogs && ticket.ActivityLogs.length > 0 ? (
                                                        // Create a copy and reverse to show Oldest -> Newest (Chronological)
                                                        [...ticket.ActivityLogs].reverse().map((log, index) => {
                                                            // Color Logic
                                                            const isCreated = log.action.includes('CREATED');
                                                            const isApproved = log.action.includes('APPROVED');
                                                            const isRejected = log.action.includes('REJECTED');
                                                            const isResubmitted = log.action.includes('RESUBMITTED');

                                                            let actionColor = 'text-gray-800';
                                                            if (isCreated) actionColor = 'text-blue-600';
                                                            if (isApproved) actionColor = 'text-green-600';
                                                            if (isRejected) actionColor = 'text-red-600';
                                                            if (isResubmitted) actionColor = 'text-purple-600';

                                                            return (
                                                                <div key={log.id || index} className="relative flex items-start gap-4">
                                                                    {/* Numbered Step Bubble */}
                                                                    <div className={`w-8 h-8 rounded-full z-10 flex items-center justify-center border-2 bg-white text-xs font-bold shadow-sm
                                                                        ${isCreated ? 'border-blue-100 text-blue-600' :
                                                                            isApproved ? 'border-green-100 text-green-600' :
                                                                                isRejected ? 'border-red-100 text-red-600' :
                                                                                    isResubmitted ? 'border-purple-100 text-purple-600' :
                                                                                        'border-gray-200 text-gray-500'}`}>
                                                                        {index + 1}
                                                                    </div>

                                                                    <div className="flex-1 bg-gray-50 rounded-xl p-4 border border-gray-100 hover:bg-blue-50/30 transition-colors">
                                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                                                                            <div>
                                                                                <p className={`text-sm font-bold uppercase tracking-wide ${actionColor}`}>
                                                                                    {log.action === 'APPROVED' ? 'APPROVED BY DEVOPS' : log.action.replace(/_/g, ' ')}
                                                                                </p>
                                                                                <p className="text-xs text-gray-500 mt-1">
                                                                                    by <span className="font-medium text-gray-700">{log.User?.username || 'System'}</span>
                                                                                    {log.User?.role && <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-white border border-gray-200 capitalize text-gray-500">{log.User.role.replace(/_/g, ' ')}</span>}
                                                                                </p>
                                                                            </div>
                                                                            <span className="text-[11px] text-gray-400 font-mono whitespace-nowrap bg-white px-2 py-1 rounded border border-gray-100">
                                                                                {new Date(log.createdAt).toLocaleString()}
                                                                            </span>
                                                                        </div>
                                                                        {log.details && (
                                                                            <p className="text-sm text-gray-600 mt-3 pl-3 border-l-2 border-gray-200/60 italic">
                                                                                {log.details}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        <div className="text-sm text-gray-400 italic pl-8">No history recorded</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </>
                        ))}
                    </tbody>
                </table>
            </div>
            {ticketsToRender.length === 0 && <div className="p-8 text-center text-gray-500">No tickets found.</div>}
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="relative w-full md:w-96 group">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <i className="fa-solid fa-magnifying-glass"></i>
                    </span>
                    <input
                        type="text"
                        placeholder="Search tickets..."
                        className="pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl w-full text-base font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder-gray-400 text-gray-700 shadow-sm hover:border-blue-300"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="relative w-full md:w-64 group">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <i className="fa-solid fa-filter"></i>
                    </span>
                    <select
                        className="pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-2xl w-full text-base font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer hover:border-blue-300 text-gray-700 shadow-sm"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending_tl_approval">Pending TL</option>
                        <option value="pending_devops_approval">Pending DevOps</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                    <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                        <i className="fa-solid fa-chevron-down text-xs"></i>
                    </span>
                </div>
            </div>

            {/* List Containers */}
            <div className="space-y-8">
                {/* 1. REJECTED TICKETS TABLE (Only for Developers) */}
                {user.role === 'developer' && filteredTickets.some(t => t.status === 'rejected') && (
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-red-600 flex items-center gap-2 pl-1 animate-pulse-slow">
                            <i className="fa-solid fa-circle-exclamation"></i>
                            Action Required: Rejected Tickets
                        </h3>
                        <TableContent
                            ticketsToRender={filteredTickets.filter(t => t.status === 'rejected')}
                            isRejectedTable={true}
                        />
                    </div>
                )}

                {/* 2. MAIN TICKETS TABLE (Active for Devs, All for Others) */}
                <div className="space-y-3">
                    {user.role === 'developer' && filteredTickets.some(t => t.status !== 'rejected') && filteredTickets.some(t => t.status === 'rejected') && (
                        <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2 pl-1">
                            <i className="fa-solid fa-list-check"></i>
                            Active Tickets
                        </h3>
                    )}

                    <TableContent
                        ticketsToRender={user.role === 'developer'
                            ? filteredTickets.filter(t => t.status !== 'rejected')
                            : filteredTickets
                        }
                        isRejectedTable={false}
                    />
                </div>
            </div>

            <DeleteModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={handleDelete}
                title="Delete Ticket"
                message="Are you sure you want to delete this ticket? This action cannot be undone."
            />

            {/* Assignment Modal for Team Lead */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
                    <div className="bg-white p-5 rounded-lg shadow-xl w-96">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">Assign to DevOps</h3>
                        <p className="text-gray-600 mb-4 text-sm">Select a DevOps engineer to approve this ticket.</p>

                        <select
                            className="w-full p-2 border border-gray-300 rounded-md mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={selectedDevOpsId}
                            onChange={(e) => setSelectedDevOpsId(e.target.value)}
                        >
                            <option value="" disabled>Select DevOps</option>
                            {devOpsUsers.map(user => (
                                <option key={user.id} value={user.id}>{user.username}</option>
                            ))}
                        </select>

                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setIsAssignModalOpen(false)}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAssignAndApprove}
                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                            >
                                Assign & Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <TicketFormModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={handleEditSuccess}
                initialData={editingTicket}
            />
        </div>
    );
};

export default TicketList;
