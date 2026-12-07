import React from 'react';
import { Link } from 'react-router-dom';
import type { Booking } from '../../types/Booking';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (id: number) => void;
  onRebook?: (booking: Booking) => void;
}

const statusTone: Record<Booking['status'], string> = {
  CONFIRMED: 'text-[#15803D]',
  PENDING_PAYMENT: 'text-[#B45309]',
  CANCELLED: 'text-[#71717A]',
  FAILED: 'text-[#B91C1C]',
  EXPIRED: 'text-[#71717A]',
};

export const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancel, onRebook }) => {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E2DC] bg-white p-5 md:flex-row md:items-center">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
          <span className="font-mono-tabular font-semibold text-[#18181B]">{booking.bookingReference}</span>
          <span>·</span>
          <span className={`font-semibold ${statusTone[booking.status]}`}>{booking.status.replace('_', ' ')}</span>
          <span>·</span>
          <span>Booked {formatDate(booking.bookingDate)}</span>
        </div>

        <h3 className="font-display text-2xl font-semibold text-[#18181B]">{booking.hotelName}</h3>

        <p className="text-sm text-[#52525B]">
          {booking.hotelLocation} · {formatDate(booking.checkInDate)} to {formatDate(booking.checkOutDate)} ({booking.nights} nights) · {booking.guests} guests
        </p>

        <p className="text-xs text-[#71717A]">
          Rooms: {booking.rooms.map((r) => `${r.categoryName} #${r.roomNumber}`).join(', ')}
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 md:items-end shrink-0">
        <p className="font-mono-tabular text-lg font-semibold text-[#18181B]">
          {formatCurrency(booking.finalAmount)}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/customer/bookings/${booking.id}`}
            className="rounded-lg border border-[#D4CFC7] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F1EFEA] transition-colors whitespace-nowrap"
          >
            View Details
          </Link>

          {booking.status === 'PENDING_PAYMENT' && (
            <Link
              to={`/customer/payment/${booking.id}`}
              className="rounded-lg bg-[#1B263B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#273856] transition-colors whitespace-nowrap"
            >
              Complete Payment
            </Link>
          )}

          {(booking.status === 'CONFIRMED' || booking.status === 'PENDING_PAYMENT') && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(booking.id)}
              className="rounded-lg border border-[#FCA5A5] px-3.5 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
          )}

          {onRebook && (
            <button
              type="button"
              onClick={() => onRebook(booking)}
              className="rounded-lg border border-[#D4CFC7] bg-[#F8F7F4] px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] transition-colors whitespace-nowrap cursor-pointer"
            >
              Rebook
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
