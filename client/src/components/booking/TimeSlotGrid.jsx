import React from 'react';

const TimeSlotGrid = ({ slots, selectedSlot, onSlotSelect }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
      {slots.map((slot, index) => {
        const startTime = new Date(slot.startTime);
        const timeString = startTime.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        });

        return (
          <button
            key={index}
            type="button"
            disabled={!slot.available}
            onClick={() => onSlotSelect(slot)}
            className={`
              relative py-3 px-4 rounded-xl text-sm font-bold border transition-all duration-200
              ${selectedSlot?.startTime === slot.startTime
                ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 scale-95'
                : slot.available
                  ? 'bg-white border-gray-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                  : 'bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed opacity-60'
              }
            `}
          >
            {timeString}
            {!slot.available && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TimeSlotGrid;
