import { useRef, useEffect } from 'react';
import { format } from 'date-fns';

const NotificationDropdown = ({ notifications, onMarkRead, onClose }) => {
    const dropdownRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    if (notifications.length === 0) {
        return (
            <div ref={dropdownRef} className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 py-4 z-50 animate-fadeIn relative">
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                    title="Close"
                >
                    <i className="fa-solid fa-xmark text-sm"></i>
                </button>
                <div className="text-center text-gray-400 py-4">
                    <i className="fa-regular fa-bell-slash text-2xl mb-2"></i>
                    <p className="text-sm">No new notifications</p>
                </div>
            </div>
        );
    }

    return (
        <div ref={dropdownRef} className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-fadeIn">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-700 text-sm">Notifications</h3>
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                        {notifications.length} New
                    </span>
                </div>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
                    title="Close"
                >
                    <i className="fa-solid fa-xmark text-sm"></i>
                </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.map((notif) => (
                    <div
                        key={notif.id}
                        onClick={() => onMarkRead(notif.id)}
                        className={`p-4 border-b border-gray-50 hover:bg-blue-50/50 cursor-pointer transition-colors group relative ${!notif.is_read ? 'bg-white' : 'bg-gray-50'}`}
                    >
                        <div className="flex gap-3">
                            <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${notif.type === 'success' ? 'bg-green-500' :
                                notif.type === 'error' ? 'bg-red-500' :
                                    notif.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                                }`}></div>
                            <div className="flex-1">
                                <p className={`text-sm ${!notif.is_read ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>
                                    {notif.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    {notif.createdAt ? format(new Date(notif.createdAt), 'MMM d, h:mm a') : 'Just now'}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NotificationDropdown;
