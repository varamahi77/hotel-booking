import React from 'react';
import type { Room } from '../../types/Room';
import { calculateNights, formatCurrency, formatDate } from '../../utils/formatters';

interface BookingSummaryProps {
  hotelName: string;
  hotelLocation: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  rooms: Room[];
  discountAmount?: number;
  promotionCode?: string | null;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  hotelName,
  hotelLocation,
  checkInDate,
  checkOutDate,
  guests,
  rooms,
  discountAmount = 0,
  promotionCode,
}) => {
  const nights = calculateNights(checkInDate, checkOutDate);
  const nightlySum = rooms.reduce((acc, r) => acc + Number(r.pricePerNight), 0);
  const subtotal = nightlySum * nights;
  const taxes = subtotal * 0.12;
  const total = Math.max(0, subtotal + taxes - discountAmount);

  return (
    <aside className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Stay Summary</p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-[#18181B]">{hotelName}</h3>
        <p className="text-xs text-[#71717A]">{hotelLocation}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 border-y border-[#EFECE6] py-4 text-xs">
        <div>
          <p className="text-[#71717A]">Check-in</p>
          <p className="mt-0.5 font-mono-tabular font-medium text-[#18181B]">{formatDate(checkInDate)}</p>
        </div>
        <div>
          <p className="text-[#71717A]">Check-out</p>
          <p className="mt-0.5 font-mono-tabular font-medium text-[#18181B]">{formatDate(checkOutDate)}</p>
        </div>
        <div>
          <p className="text-[#71717A]">Duration</p>
          <p className="mt-0.5 font-mono-tabular font-medium text-[#18181B]">{nights} nights</p>
        </div>
        <div>
          <p className="text-[#71717A]">Guests</p>
          <p className="mt-0.5 font-mono-tabular font-medium text-[#18181B]">{guests} guests</p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        {rooms.map((room) => (
          <div key={room.id} className="flex items-center justify-between text-[#3F3F46]">
            <span>{room.categoryName} (#{room.roomNumber})</span>
            <span className="font-mono-tabular">{formatCurrency(room.pricePerNight)}/nt</span>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t border-[#EFECE6] pt-4 text-sm">
        <div className="flex justify-between text-[#52525B]">
          <span>Room Subtotal</span>
          <span className="font-mono-tabular">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#52525B]">
          <span>Occupancy Taxes (12%)</span>
          <span className="font-mono-tabular">{formatCurrency(taxes)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-[#15803D]">
            <span>Promo Discount {promotionCode ? `(${promotionCode})` : ''}</span>
            <span className="font-mono-tabular">-{formatCurrency(discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-[#EFECE6] pt-3 text-base font-semibold text-[#18181B]">
          <span>Total Due</span>
          <span className="font-mono-tabular">{formatCurrency(total)}</span>
        </div>
      </div>
    </aside>
  );
};
