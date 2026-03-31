import React, { useState } from 'react';
import { X, Clock, Calendar, User, Phone, Mail, FileText, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';

const AppointmentDetailPanel = ({ appointment, isOpen, onClose }) => {
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(appointment?.providerNotes || '');
  const isProvider = currentUser?.role === 'provider';

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, reason, notes }) => {
      const endpoint = `/appointments/${appointment._id}/${status}`;
      return api.patch(endpoint, { reason, providerNotes: notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-appointments']);
      queryClient.invalidateQueries(['provider-appointments']);
      onClose();
    },
  });

  if (!isOpen || !appointment) return null;

  const isWithinOneHour = () => {
    const now = new Date();
    const startTime = new Date(appointment.startTime);
    const diffInHours = (startTime - now) / (1000 * 60 * 60);
    return diffInHours < 1;
  };

  const handleAction = (status) => {
    let reason = '';
    if (status === 'cancel') {
      reason = window.prompt('Please provide a reason for cancellation:');
      if (reason === null) return;
    }
    updateStatusMutation.mutate({ status, reason, notes: isProvider ? notes : undefined });
  };

  const otherParty = isProvider ? appointment.customerId : appointment.providerId;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex">
        <div className="w-screen max-w-md">
          <div className="h-full flex flex-col bg-white shadow-xl">
            <div className="flex-1 h-0 overflow-y-auto">
              <div className="py-6 px-4 bg-blue-600 sm:px-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">Appointment Details</h2>
                  <button onClick={onClose} className="text-white hover:text-blue-100 transition-colors">
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div className="px-4 divide-y divide-gray-200 sm:px-6">
                  <div className="space-y-6 pt-6 pb-5">
                    {/* Status Banner */}
                    <div className={`p-4 rounded-lg flex items-center ${
                      appointment.status === 'confirmed' ? 'bg-green-50 text-green-700' :
                      appointment.status === 'pending' ? 'bg-yellow-50 text-yellow-700' :
                      appointment.status === 'completed' ? 'bg-blue-50 text-blue-700' :
                      'bg-red-50 text-red-700'
                    }`}>
                      {appointment.status === 'confirmed' ? <CheckCircle2 size={20} className="mr-2" /> :
                       appointment.status === 'cancelled' ? <XCircle size={20} className="mr-2" /> :
                       <Clock size={20} className="mr-2" />}
                      <span className="font-bold uppercase tracking-wide text-sm">
                        {appointment.status}
                      </span>
                    </div>

                    {/* Date & Time */}
                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl">
                      <div className="flex items-center">
                        <Calendar size={20} className="text-blue-500 mr-3" />
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">{new Date(appointment.startTime).toLocaleDateString()}</p>
                          <p className="text-gray-500">Date</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Clock size={20} className="text-blue-500 mr-3" />
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">
                            {new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p className="text-gray-500">Time</p>
                        </div>
                      </div>
                    </div>

                    {/* Service Info */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Service</h3>
                      <div className="text-lg font-bold text-gray-900">{appointment.serviceId?.name}</div>
                      <div className="text-sm text-gray-500 mt-1">${appointment.serviceId?.price} • {appointment.serviceId?.durationMinutes} mins</div>
                    </div>

                    {/* Contact Info */}
                    <div className="pt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-3">{isProvider ? 'Customer' : 'Provider'} Information</h3>
                      <div className="flex items-center mb-4">
                        <img className="h-10 w-10 rounded-full mr-3 border border-gray-200" src={otherParty?.profilePhoto || 'https://via.placeholder.com/40'} alt="" />
                        <div>
                          <p className="text-sm font-bold text-gray-900">{otherParty?.name}</p>
                          <p className="text-xs text-gray-500 capitalize">{otherParty?.role}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail size={16} className="mr-2 text-gray-400" />
                          {otherParty?.email}
                        </div>
                        {otherParty?.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone size={16} className="mr-2 text-gray-400" />
                            {otherParty.phone}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Provider Notes Section */}
                    {isProvider && (
                      <div className="pt-4">
                        <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center">
                          <FileText size={16} className="mr-2" />
                          Internal Notes
                        </h3>
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Add notes about this session..."
                          className="w-full border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    )}

                    {/* Status History Timeline */}
                    <div className="pt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-4">Timeline</h3>
                      <div className="flow-root">
                        <ul className="-mb-8">
                          {appointment.statusHistory?.map((event, idx) => (
                            <li key={idx}>
                              <div className="relative pb-8">
                                {idx !== appointment.statusHistory.length - 1 && (
                                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                )}
                                <div className="relative flex space-x-3">
                                  <div>
                                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                                      event.status === 'confirmed' ? 'bg-green-500' :
                                      event.status === 'cancelled' ? 'bg-red-500' :
                                      'bg-blue-500'
                                    }`}>
                                      <CheckCircle2 className="h-5 w-5 text-white" aria-hidden="true" />
                                    </span>
                                  </div>
                                  <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                    <div>
                                      <p className="text-sm text-gray-500">
                                        Status changed to <span className="font-medium text-gray-900">{event.status}</span>
                                      </p>
                                    </div>
                                    <div className="text-right text-xs whitespace-nowrap text-gray-500">
                                      {new Date(event.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex-shrink-0 px-4 py-4 flex justify-end gap-3 border-t border-gray-200 bg-gray-50">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>

              {isProvider ? (
                <div className="flex gap-2">
                  {appointment.status === 'pending' && (
                    <button
                      onClick={() => handleAction('confirm')}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700"
                    >
                      Confirm
                    </button>
                  )}
                  {appointment.status === 'confirmed' && (
                    <button
                      onClick={() => handleAction('complete')}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      Complete
                    </button>
                  )}
                  {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                    <button
                      onClick={() => handleAction('cancel')}
                      className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  {!['cancelled', 'completed'].includes(appointment.status) && (
                    <div className="flex items-center gap-2">
                      {isWithinOneHour() && (
                        <div className="group relative">
                          <AlertCircle size={20} className="text-yellow-500 cursor-help" />
                          <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                            Cannot cancel or reschedule within 1 hour of appointment time.
                          </div>
                        </div>
                      )}
                      <button
                        disabled={isWithinOneHour()}
                        onClick={() => handleAction('cancel')}
                        className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetailPanel;
