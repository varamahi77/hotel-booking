import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import type { Booking } from '../../types/Booking';
import { extractApiError } from '../../utils/formatters';
import { BookingCard } from '../../components/booking/BookingCard';
import { Loader } from '../../components/common/Loader';

export const MyBookings: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await bookingService.getMyBookings(0, 30);
      setBookings(page.content);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!confirmCancelId) return;
    setCancelling(true);
    setError(null);
    try {
      await bookingService.cancelBooking(confirmCancelId);
      setNotice('Booking cancelled successfully.');
      setConfirmCancelId(null);
      await loadBookings();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleRebook = (booking: Booking) => {
    navigate(`/hotels/${booking.hotelId}?guests=${booking.guests}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">History</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">My Bookings</h1>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-sm text-[#166534]">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {confirmCancelId !== null && (
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-medium text-[#18181B]">
            Confirm cancellation of this reservation? Room inventory will be released immediately.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmCancelId(null)}
              className="rounded-lg border border-[#D4CFC7] px-3.5 py-2 text-xs font-semibold text-[#18181B] cursor-pointer"
            >
              Keep Booking
            </button>
            <button
              type="button"
              disabled={cancelling}
              onClick={handleConfirmCancel}
              className="rounded-lg bg-[#B91C1C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      )}

      {loading && <Loader label="Loading your booking history..." />}

      {!loading && bookings.length === 0 && !error && (
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center text-sm text-[#52525B]">
          No bookings found in your account.
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={(id) => setConfirmCancelId(id)}
              onRebook={handleRebook}
            />
          ))}
        </div>
      )}
    </div>
  );
};
