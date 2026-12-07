import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import type { Booking } from '../../types/Booking';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

export const BookingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    bookingService
      .getBookingById(Number(id))
      .then(setBooking)
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader label="Loading reservation details..." />;

  if (!booking) {
    return (
      <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
        {error || 'Booking not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tabular text-xs font-semibold text-[#71717A]">
            {booking.bookingReference} · {booking.status.replace('_', ' ')}
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">
            {booking.hotelName}
          </h1>
          <p className="text-sm text-[#52525B]">{booking.hotelLocation}</p>
        </div>

        <div className="flex gap-2">
          {booking.status === 'PENDING_PAYMENT' && (
            <Link
              to={`/customer/payment/${booking.id}`}
              className="rounded-lg bg-[#1B263B] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Complete Payment
            </Link>
          )}
          <button
            type="button"
            onClick={() => navigate(`/hotels/${booking.hotelId}?guests=${booking.guests}`)}
            className="rounded-lg border border-[#D4CFC7] bg-white px-4 py-2.5 text-xs font-semibold text-[#18181B] cursor-pointer"
          >
            Rebook Hotel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#18181B]">Itinerary & Rooms</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#71717A]">Check-in</dt>
              <dd className="mt-0.5 font-mono-tabular font-medium">{formatDate(booking.checkInDate)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#71717A]">Check-out</dt>
              <dd className="mt-0.5 font-mono-tabular font-medium">{formatDate(booking.checkOutDate)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#71717A]">Duration</dt>
              <dd className="mt-0.5 font-mono-tabular font-medium">{booking.nights} nights</dd>
            </div>
            <div>
              <dt className="text-xs text-[#71717A]">Guests</dt>
              <dd className="mt-0.5 font-mono-tabular font-medium">{booking.guests}</dd>
            </div>
          </dl>

          <div className="border-t border-[#EFECE6] pt-4 space-y-2 text-sm">
            {booking.rooms.map((room) => (
              <div key={room.roomId} className="flex justify-between">
                <span>{room.categoryName} (#{room.roomNumber})</span>
                <span className="font-mono-tabular">{formatCurrency(room.pricePerNight)}/night</span>
              </div>
            ))}
          </div>

          {booking.specialRequests && (
            <div className="border-t border-[#EFECE6] pt-4 text-xs text-[#52525B]">
              <p className="font-semibold text-[#18181B]">Special Requests</p>
              <p className="mt-1">{booking.specialRequests}</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#18181B]">Financial Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span className="font-mono-tabular">{formatCurrency(booking.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#52525B]">
              <span>Taxes</span>
              <span className="font-mono-tabular">{formatCurrency(booking.taxes)}</span>
            </div>
            {Number(booking.discountAmount) > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Discount {booking.promotionCode ? `(${booking.promotionCode})` : ''}</span>
                <span className="font-mono-tabular">-{formatCurrency(booking.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#EFECE6] pt-3 text-base font-semibold text-[#18181B]">
              <span>Total Amount</span>
              <span className="font-mono-tabular">{formatCurrency(booking.finalAmount)}</span>
            </div>
          </div>

          {booking.latestPayment && (
            <div className="border-t border-[#EFECE6] pt-4 text-xs text-[#52525B] space-y-1">
              <p className="font-semibold text-[#18181B]">Simulated Payment Record</p>
              <p>Reference: <span className="font-mono-tabular">{booking.latestPayment.transactionReference}</span></p>
              <p>Method: {booking.latestPayment.paymentMethod.replace('_', ' ')}</p>
              <p>Status: {booking.latestPayment.status}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
