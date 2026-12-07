import React from 'react';
import type { Room } from '../../types/Room';
import { calculateNights, formatCurrency, getTodayISO } from '../../utils/formatters';

interface BookingFormProps {
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  selectedRooms: Room[];
  promotionCode: string;
  specialRequests: string;
  submitting: boolean;
  onDatesChange: (checkIn: string, checkOut: string) => void;
  onGuestsChange: (guests: number) => void;
  onPromotionCodeChange: (code: string) => void;
  onSpecialRequestsChange: (requests: string) => void;
  onApplyPromotion: () => void;
  onSubmit: (e: React.FormEvent) => void;
  promoMessage?: string | null;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  checkInDate,
  checkOutDate,
  guests,
  selectedRooms,
  promotionCode,
  specialRequests,
  submitting,
  onDatesChange,
  onGuestsChange,
  onPromotionCodeChange,
  onSpecialRequestsChange,
  onApplyPromotion,
  onSubmit,
  promoMessage,
}) => {
  const nights = calculateNights(checkInDate, checkOutDate);
  const nightlyTotal = selectedRooms.reduce((sum, r) => sum + Number(r.pricePerNight), 0);

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-[#E5E2DC] bg-white p-6">
      <h3 className="font-display text-2xl font-semibold text-[#18181B]">Reservation Details</h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="flex flex-col text-xs font-medium text-[#52525B]">
          Check-in Date
          <input
            type="date"
            required
            min={getTodayISO()}
            value={checkInDate}
            onChange={(e) => onDatesChange(e.target.value, checkOutDate)}
            className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2.5 font-mono-tabular text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
          />
        </label>

        <label className="flex flex-col text-xs font-medium text-[#52525B]">
          Check-out Date
          <input
            type="date"
            required
            min={checkInDate || getTodayISO()}
            value={checkOutDate}
            onChange={(e) => onDatesChange(checkInDate, e.target.value)}
            className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2.5 font-mono-tabular text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
          />
        </label>

        <label className="flex flex-col text-xs font-medium text-[#52525B]">
          Guests
          <input
            type="number"
            required
            min={1}
            max={20}
            value={guests}
            onChange={(e) => onGuestsChange(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2.5 font-mono-tabular text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
          />
        </label>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#52525B]">Promotional Code (Optional)</label>
        <div className="mt-1.5 flex gap-2">
          <input
            type="text"
            value={promotionCode}
            onChange={(e) => onPromotionCodeChange(e.target.value.toUpperCase())}
            placeholder="Enter promo code"
            className="flex-1 rounded-lg border border-[#D4CFC7] px-3 py-2.5 font-mono-tabular text-sm uppercase text-[#18181B] focus:border-[#1B263B] focus:outline-none"
          />
          <button
            type="button"
            onClick={onApplyPromotion}
            disabled={!promotionCode.trim() || nights <= 0 || selectedRooms.length === 0}
            className="rounded-lg border border-[#D4CFC7] bg-[#F8F7F4] px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] disabled:opacity-50 cursor-pointer"
          >
            Apply
          </button>
        </div>
        {promoMessage && <p className="mt-1.5 text-xs text-[#52525B]">{promoMessage}</p>}
      </div>

      <label className="block text-xs font-medium text-[#52525B]">
        Special Requests
        <textarea
          rows={3}
          value={specialRequests}
          onChange={(e) => onSpecialRequestsChange(e.target.value)}
          placeholder="Early check-in preference, quiet floor, airport transfer notes..."
          className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
        />
      </label>

      <div className="flex items-center justify-between border-t border-[#EFECE6] pt-4 text-sm">
        <span className="text-[#52525B]">
          {selectedRooms.length} {selectedRooms.length === 1 ? 'room' : 'rooms'} · {nights} {nights === 1 ? 'night' : 'nights'}
        </span>
        <span className="font-mono-tabular font-semibold text-[#18181B]">
          {formatCurrency(nightlyTotal * nights)} subtotal
        </span>
      </div>

      <button
        type="submit"
        disabled={submitting || selectedRooms.length === 0 || nights <= 0}
        className="w-full rounded-lg bg-[#1B263B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-50 transition-colors cursor-pointer"
      >
        {submitting ? 'Creating Reservation Hold...' : 'Continue to Simulated Payment'}
      </button>
    </form>
  );
};
