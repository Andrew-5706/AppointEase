import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Calendar, History, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import AppointmentCard from '../../components/dashboard/AppointmentCard';

const CustomerDashboard = () => {
  const [activeTab, setActiveTab] = useState('upcoming');
  const queryClient = useQueryClient();

  const { data: appointments, isLoading, error } = useQuery({
    queryKey: ['my-appointments'],
    queryFn: async () => {
      const response = await api.get('/appointments');
      return response.data.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }) => {
      return api.patch(`/appointments/${id}/cancel`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-appointments']);
    },
  });

  const handleCancel = (appointment) => {
    const reason = window.prompt('Please enter a reason for cancellation:');
    if (reason !== null) {
      cancelMutation.mutate({ id: appointment._id, reason: reason || 'Cancelled by customer' });
    }
  };

  const handleReschedule = (appointment) => {
    // Navigate to service details to pick a new slot
    // In a real app, this would pre-fill the rescheduling state
    window.location.href = `/services/${appointment.serviceId._id}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  const upcoming = appointments?.filter(a => ['pending', 'confirmed'].includes(a.status)) || [];
  const past = appointments?.filter(a => ['completed', 'cancelled'].includes(a.status)) || [];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h1>

      <div className="flex border-b border-gray-200 mb-8">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
            activeTab === 'upcoming'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Calendar size={18} className="mr-2" />
          Upcoming
          <span className="ml-2 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
            {upcoming.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
            activeTab === 'past'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <History size={18} className="mr-2" />
          Past Activity
        </button>
      </div>

      <div>
        {activeTab === 'upcoming' ? (
          upcoming.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No upcoming appointments</h3>
              <p className="text-gray-500 mt-2 mb-6">You don't have any appointments scheduled.</p>
              <button
                onClick={() => window.location.href = '/services'}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Book a Service
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
              {upcoming.map(appointment => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  onCancel={handleCancel}
                  onReschedule={handleReschedule}
                />
              ))}
            </div>
          )
        ) : (
          past.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <History size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No past activity to show.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {past.map(appointment => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  isPast={true}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
