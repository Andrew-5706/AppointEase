import React from 'react';

const SlotCalendar = ({ selectedDate, onDateChange }) => {
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
        Select Date
      </label>
      <input
        type="date"
        min={today}
        value={selectedDate}
        onChange={(e) => onDateChange(e.target.value)}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
      />
    </div>
  );
};

export default SlotCalendar;
