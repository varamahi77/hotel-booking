import React, { useState } from 'react';
import { Calendar, MapPin, Search, Users } from 'lucide-react';
import { getOffsetDateISO, getTodayISO } from '../../utils/formatters';

export interface SearchBarValues {
  location: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
}

interface HotelSearchBarProps {
  initialValues?: Partial<SearchBarValues>;
  onSearch: (values: SearchBarValues) => void;
}

export const HotelSearchBar: React.FC<HotelSearchBarProps> = ({ initialValues, onSearch }) => {
  const [location, setLocation] = useState(initialValues?.location ?? '');
  const [checkInDate, setCheckInDate] = useState(initialValues?.checkInDate ?? getOffsetDateISO(1));
  const [checkOutDate, setCheckOutDate] = useState(initialValues?.checkOutDate ?? getOffsetDateISO(3));
  const [guests, setGuests] = useState(initialValues?.guests ?? 2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ location: location.trim(), checkInDate, checkOutDate, guests });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E2DC] bg-white p-3 md:grid-cols-12 md:items-center"
    >
      <label className="md:col-span-4 flex flex-col px-3 py-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
          <MapPin className="h-3.5 w-3.5" /> Destination
        </span>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City, region, or hotel name"
          className="mt-1 w-full bg-transparent text-sm font-medium text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
        />
      </label>

      <label className="md:col-span-3 flex flex-col border-t border-[#EFECE6] px-3 py-1.5 md:border-l md:border-t-0">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
          <Calendar className="h-3.5 w-3.5" /> Check-in
        </span>
        <input
          type="date"
          min={getTodayISO()}
          value={checkInDate}
          onChange={(e) => setCheckInDate(e.target.value)}
          className="mt-1 w-full bg-transparent font-mono-tabular text-sm text-[#18181B] focus:outline-none"
        />
      </label>

      <label className="md:col-span-3 flex flex-col border-t border-[#EFECE6] px-3 py-1.5 md:border-l md:border-t-0">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
          <Calendar className="h-3.5 w-3.5" /> Check-out
        </span>
        <input
          type="date"
          min={checkInDate || getTodayISO()}
          value={checkOutDate}
          onChange={(e) => setCheckOutDate(e.target.value)}
          className="mt-1 w-full bg-transparent font-mono-tabular text-sm text-[#18181B] focus:outline-none"
        />
      </label>

      <div className="md:col-span-2 flex items-center justify-between gap-2 border-t border-[#EFECE6] pl-3 pt-2 md:border-l md:border-t-0 md:pt-0">
        <label className="flex flex-col">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
            <Users className="h-3.5 w-3.5" /> Guests
          </span>
          <input
            type="number"
            min={1}
            max={12}
            value={guests}
            onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1 w-14 bg-transparent font-mono-tabular text-sm font-medium text-[#18181B] focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B263B] px-5 py-3 text-xs font-semibold text-white hover:bg-[#273856] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="h-3.5 w-3.5" />
          Search
        </button>
      </div>
    </form>
  );
};
