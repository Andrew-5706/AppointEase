import React from 'react';
import { Calendar, Clock, User, AlertCircle, CheckCircle2, XCircle, Clock3, MoreVertical } from 'lucide-react';

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock3 },
  confirmed: { color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  completed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle2 },
  cancelled: { color: 'bg-red-100 text-red-800', icon: XCircle },
};

const AppointmentCard = ({ appointment, onCancel, onReschedule, isPast }) => {
  const { serviceId, providerId, startTime, status, cancellationReason } = appointment;
  const ConfigIcon = statusConfig[status]?.icon || AlertCircle;

  const date = new Date(startTime).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const time = new Date(startTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[status]?.color}`}>
            <ConfigIcon size={14} className="mr-1" />
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
          <h3 className="text-lg font-bold text-gray-900 mt-2">{serviceId?.name}</h3>
        </div>
        {!isPast && (
          <div className="relative group">
            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors">
              <MoreVertical size={20} className="text-gray-400" />
            </button>
            {/* Simple dropdown for demo - in real app use a proper menu component */}
            <div className="hidden group-hover:block absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1">
              <button
                onClick={() => onReschedule(appointment)}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Reschedule
              </button>
              <button
                onClick={() => onCancel(appointment)}
                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                Cancel Appointment
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600 mb-6">
        <div className="flex items-center">
          <Calendar size={16} className="mr-2 text-blue-500" />
          {date}
        </div>
        <div className="flex items-center">
          <Clock size={16} className="mr-2 text-blue-500" />
          {time}
        </div>
        <div className="flex items-center">
          <User size={16} className="mr-2 text-blue-500" />
          {providerId?.name}
        </div>
      </div>

      {status === 'cancelled' && cancellationReason && (
        <div className="mt-4 p-3 bg-red-50 rounded-lg text-xs text-red-700">
          <span className="font-bold">Reason:</span> {cancellationReason}
        </div>
      )}

      {!isPast && status !== 'cancelled' && (
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => onReschedule(appointment)}
            className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Reschedule
          </button>
          <button
            onClick={() => onCancel(appointment)}
            className="flex-1 py-2 px-4 border border-red-200 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
