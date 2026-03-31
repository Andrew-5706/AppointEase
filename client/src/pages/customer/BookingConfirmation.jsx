import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, DollarSign, User, ChevronLeft, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useState } from 'react';

const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSuccess, setIsSuccess] = useState(false);
  const [appointmentData, setAppointmentData] = useState(null);

  // Data passed from ServiceDetails page
  const { service, slot, date } = location.state || {};

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/appointments', {
        serviceId: service._id,
        startTime: slot.startTime,
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      setIsSuccess(true);
      setAppointmentData(data);
      queryClient.invalidateQueries(['slots', service._id, date]);
    },
  });

  if (!service || !slot) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Missing Booking Info</h2>
        <p className="mt-2 text-gray-600">We couldn't find the booking details. Please try again.</p>
        <Link to="/services" className="mt-6 inline-block text-blue-600 font-medium">
          Browse Services
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formattedTime = new Date(slot.startTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center border border-green-100">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 p-4 rounded-full">
              <CheckCircle2 size={48} className="text-green-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-500 mb-8">
            Your appointment has been successfully scheduled. An email has been sent to you.
          </p>

          <div className="bg-gray-50 rounded-xl p-6 mb-8 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Appointment ID:</span>
              <span className="font-mono font-medium text-gray-900">{appointmentData?._id?.substring(0, 8)}...</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Service:</span>
              <span className="font-medium text-gray-900">{service.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time:</span>
              <span className="font-medium text-gray-900">{formattedTime}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            Go to My Appointments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-8 transition-colors"
      >
        <ChevronLeft size={20} className="mr-1" />
        Change date/time
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Booking Summary */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirm Your Booking</h1>

            <div className="space-y-6">
              <div className="flex items-start">
                <div className="bg-blue-50 p-3 rounded-xl mr-4">
                  <Calendar className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</p>
                  <p className="text-lg font-semibold text-gray-900">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-50 p-3 rounded-xl mr-4">
                  <Clock className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Time & Duration</p>
                  <p className="text-lg font-semibold text-gray-900">{formattedTime} ({service.durationMinutes} mins)</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="bg-blue-50 p-3 rounded-xl mr-4">
                  <User className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Provider</p>
                  <p className="text-lg font-semibold text-gray-900">{service.providerId?.name}</p>
                </div>
              </div>
            </div>
          </div>

          {mutation.isError && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-6 flex items-start">
              <AlertCircle className="text-red-500 mr-4 mt-0.5" size={24} />
              <div>
                <h3 className="font-bold text-red-800">Booking Error</h3>
                <p className="text-red-700 text-sm mt-1">
                  {mutation.error.response?.status === 409
                    ? "Sorry, this slot was just taken by someone else."
                    : mutation.error.response?.data?.message || "Something went wrong while booking."}
                </p>
                {mutation.error.response?.status === 409 && (
                  <Link to={`/services/${service._id}`} className="inline-block mt-3 text-sm font-bold text-red-800 underline">
                    Pick another slot
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Payment Summary Box */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sticky top-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Price Summary</h3>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-600">
                <span>{service.name}</span>
                <span>${service.price}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Service Fee</span>
                <span>$0.00</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-xl text-gray-900">
                <span>Total</span>
                <span className="text-blue-600">${service.price}</span>
              </div>
            </div>

            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Confirming...
                </>
              ) : (
                'Confirm Booking'
              )}
            </button>
            <p className="mt-4 text-center text-xs text-gray-400 leading-relaxed">
              By clicking "Confirm Booking", you agree to our terms of service and cancellation policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
