'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const TIME_SLOTS = [
  '09 AM - 10 AM',
  '10 AM - 11 AM',
  '11 AM - 12 PM',
  '12 PM - 01 PM',
  '01 PM - 02 PM',
  '02 PM - 03 PM',
  '03 PM - 04 PM',
  '04 PM - 05 PM',
  '05 PM - 06 PM',
  '06 PM - 07 PM',
];

interface TimeSlotDropdownProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  selectedDate?: Date | null; 
  floating?: boolean;
  className?: string;
  labelClassName?: string;
}
const parseSlotEndHour = (slot: string): number => {
  // "04 PM - 05 PM" → extract end time "05 PM" → 17
  const endPart = slot.split(' - ')[1]; // "05 PM"
  const [hourStr, period] = endPart.split(' '); // "05", "PM"
  let hour = parseInt(hourStr, 10);
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  return hour;
};

const isSlotPassed = (slot: string, selectedDate?: Date | null): boolean => {
  if (!selectedDate) return false;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const selected = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());

  // Only disable for today
  if (selected.getTime() !== today.getTime()) return false;

  const slotEndHour = parseSlotEndHour(slot);
  return now.getHours() >= slotEndHour;
};

export default function TimeSlotDropdown({ labelClassName = '', value, onChange, error , selectedDate, floating = false, className = '' }: TimeSlotDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (slot: string) => {
    onChange(slot);
    setIsOpen(false);
  };

  return (
    <div className={`space-y-2 flex flex-col w-full ${floating ? 'relative' : ''}`} ref={dropdownRef}>
      <label className={`text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px] ${labelClassName}`}>
        Time
      </label>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`
          w-full flex items-center justify-between px-4 py-3 bg-transparent 
          border text-left text-[14px] transition-colors focus:outline-none
          ${error ? 'border-red-500' : 'border-[#25252533]'}
          ${className}
        `}
      >
        <span className={`leading-5 font-normal ${value ? 'text-[#252525]' : 'text-[#9E9E9E]'}`}>
          {value || 'Select time'}
        </span>
        <ChevronDown
          size={16}
          className={`text-[#252525] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div
          className={`w-full border border-[#25252533] h-[150px] overflow-auto rounded-none ${floating ? 'absolute left-0 top-full z-50 mt-2 shadow-lg' : ''}`}
          style={{ backgroundColor: '#F7F6EA', padding: '12px' }}
        >
          <div className="flex flex-col gap-4">
            {TIME_SLOTS.map((slot) => {
              const isSelected = value === slot;
              const isPassed = isSlotPassed(slot, selectedDate);
              return (
                <button
                  key={slot}
                  type="button"
                  // onClick={() => handleSelect(slot)}
                   onClick={() => !isPassed && handleSelect(slot)}
                   disabled={isPassed} 
                  className={`w-full flex items-center justify-between text-left bg-transparent focus:outline-none  ${isPassed ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span
                    style={{ fontSize: '12px', lineHeight: '16px', fontWeight: 400 }}
                    className="text-[#252525]"
                  >
                    {slot}
                  </span>

                  {/* Radio circle — 16×16, color #D35565 */}
                  <span
                    style={{
                      width: '16px',
                      height: '16px',
                      minWidth: '16px',
                      minHeight: '16px',
                      maxWidth: '16px',
                      maxHeight: '16px',
                      borderRadius: '50%',
                      border: '1.5px solid #D35565',
                      backgroundColor: isSelected ? '#D35565' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isSelected && <Check size={10} color="white" strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}