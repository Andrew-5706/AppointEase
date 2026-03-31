import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, ChevronLeft, Check, Clock, DollarSign, Tag, Info, Calendar as CalendarIcon } from 'lucide-react';
import api from '../../api/axios';

const serviceSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Please select a category'),
  durationMinutes: z.coerce.number().min(15, 'Minimum duration is 15 minutes'),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  availability: z.array(z.object({
    dayOfWeek: z.number(),
    startTime: z.string(),
    endTime: z.string(),
  })).min(1, 'Please add at least one availability slot'),
});

const CATEGORIES = ['Health', 'Wellness', 'Education', 'Beauty', 'Consulting', 'Fitness', 'Other'];
const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];
const DAYS = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

const CreateService = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      category: 'Health',
      durationMinutes: 30,
      availability: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'availability',
  });

  const mutation = useMutation({
    mutationFn: (newService) => api.post('/services', newService),
    onSuccess: () => {
      queryClient.invalidateQueries(['provider-services']);
      navigate('/provider/services');
    },
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const selectedAvailability = watch('availability');

  const toggleDay = (dayValue) => {
    const index = selectedAvailability.findIndex(a => a.dayOfWeek === dayValue);
    if (index === -1) {
      append({ dayOfWeek: dayValue, startTime: '09:00', endTime: '17:00' });
    } else {
      remove(index);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Service</h1>
        <div className="mt-4 flex items-center">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                step === i ? 'bg-blue-600 border-blue-600 text-white' :
                step > i ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-gray-500'
              }`}>
                {step > i ? <Check size={16} /> : i}
              </div>
              {i < 3 && <div className={`w-12 h-1 mx-2 ${step > i ? 'bg-green-500' : 'bg-gray-300'}`} />}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow-lg rounded-xl p-8 border border-gray-100">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center">
              <Info className="mr-2 text-blue-600" size={20} />
              Basic Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Service Name</label>
                <input
                  {...register('name')}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Deep Tissue Massage"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Describe your service in detail..."
                />
                {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select
                    {...register('category')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Duration (mins)</label>
                  <select
                    {...register('durationMinutes')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    {DURATIONS.map(d => <option key={d} value={d}>{d} minutes</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price ($)</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      {...register('price')}
                      type="number"
                      className="block w-full pl-7 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Next Step
                <ChevronRight size={18} className="ml-1" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center">
              <Clock className="mr-2 text-blue-600" size={20} />
              Set Availability
            </h2>
            <p className="text-sm text-gray-500">Select the days you are available and set your working hours.</p>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const isActive = selectedAvailability.some(a => a.dayOfWeek === day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                        isActive ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="w-24 font-medium text-gray-700">
                      {DAYS.find(d => d.value === field.dayOfWeek)?.label}
                    </span>
                    <div className="flex items-center space-x-2">
                      <input
                        type="time"
                        {...register(`availability.${index}.startTime`)}
                        className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                      <span>to</span>
                      <input
                        type="time"
                        {...register(`availability.${index}.endTime`)}
                        className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                  </div>
                ))}
                {errors.availability && <p className="text-sm text-red-600">{errors.availability.message}</p>}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <ChevronLeft size={18} className="mr-1" />
                Back
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Next Step
                <ChevronRight size={18} className="ml-1" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center">
              <Check className="mr-2 text-blue-600" size={20} />
              Review & Submit
            </h2>

            <div className="space-y-4 divide-y divide-gray-100">
              <div className="pt-0">
                <h3 className="text-sm font-medium text-gray-500">Service Details</h3>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Name</p>
                    <p className="font-medium">{watch('name')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Category</p>
                    <p className="font-medium">{watch('category')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Duration</p>
                    <p className="font-medium">{watch('durationMinutes')} minutes</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Price</p>
                    <p className="font-medium text-green-600">${watch('price')}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-sm font-medium text-gray-500">Availability</h3>
                <div className="mt-2 space-y-1">
                  {selectedAvailability.sort((a,b) => a.dayOfWeek - b.dayOfWeek).map((a) => (
                    <div key={a.dayOfWeek} className="flex justify-between text-sm">
                      <span className="text-gray-600">{DAYS.find(d => d.value === a.dayOfWeek)?.label}</span>
                      <span className="font-medium">{a.startTime} - {a.endTime}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <ChevronLeft size={18} className="mr-1" />
                Back
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {mutation.isPending ? 'Creating...' : 'Create Service'}
              </button>
            </div>
            {mutation.isError && <p className="text-sm text-red-600 mt-2">{mutation.error.message}</p>}
          </div>
        )}
      </form>
    </div>
  );
};

export default CreateService;
