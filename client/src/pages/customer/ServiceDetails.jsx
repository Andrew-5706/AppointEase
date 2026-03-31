import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, Tag, User, Calendar as CalendarIcon, Loader2, ChevronLeft } from 'lucide-react';
import api from '../../api/axios';

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const { data: service, isLoading: isServiceLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: async () => {
      const response = await api.get(`/services/${id}`);
      return response.data.data;
    },
  });

  const { data: slots, isLoading: isSlotsLoading } = useQuery({
    queryKey: ['slots', id, selectedDate],
    queryFn: async () => {
      const response = await api.get(`/services/${id}/slots?date=${selectedDate}`);
      return response.data.data;
    },
    enabled: !!id && !!selectedDate,
  });

  const handleBook = () => {
    if (!selectedSlot) return;
    // Redirect to booking confirmation / payment page (Phase 3)
    navigate('/bookings/confirm', {
      state: {
        service,
        slot: selectedSlot,
        date: selectedDate
      }
    });
  };

  if (isServiceLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-6 transition-colors"
      >
        <ChevronLeft size={20} />
        Back to search
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Service Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 mb-3">
                  {service.category}
                </span>
                <h1 className="text-3xl font-bold text-gray-900">{service.name}</h1>
              </div>
              <div className="text-3xl font-bold text-blue-600">${service.price}</div>
            </div>

            <div className="flex flex-wrap gap-6 mb-8 text-gray-600">
              <div className="flex items-center">
                <Clock size={20} className="mr-2 text-blue-500" />
                <span className="font-medium">{service.durationMinutes} Minutes</span>
              </div>
              <div className="flex items-center">
                <Tag size={20} className="mr-2 text-blue-500" />
                <span className="font-medium">{service.category}</span>
              </div>
            </div>

            <div className="prose prose-blue max-w-none">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">About this service</h3>
              <p className="text-gray-600 leading-relaxed">{service.description}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">About the Provider</h3>
            <div className="flex items-center">
              <img
                src={service.providerId?.profilePhoto || 'https://via.placeholder.com/80'}
                alt={service.providerId?.name}
                className="w-16 h-16 rounded-full border-2 border-blue-50"
              />
              <div className="ml-4">
                <h4 className="text-xl font-bold text-gray-900">{service.providerId?.name}</h4>
                <p className="text-gray-500 text-sm">Professional Provider</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Booking Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
              <CalendarIcon size={20} className="mr-2 text-blue-600" />
              Select Date & Time
            </h3>

            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Choose Date</label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Available Slots</label>
              {isSlotsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-blue-600" size={24} />
                </div>
              ) : slots?.length === 0 ? (
                <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <p className="text-sm text-gray-500">No availability on this date.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  {slots.map((slot, idx) => {
                    const time = new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return (
                      <button
                        key={idx}
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-3 rounded-xl text-sm font-semibold border transition-all ${
                          selectedSlot === slot
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                            : slot.available
                            ? 'bg-white border-gray-200 text-gray-700 hover:border-blue-500 hover:text-blue-600'
                            : 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={handleBook}
              disabled={!selectedSlot}
              className="w-full mt-8 py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center"
            >
              Book Appointment Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;
