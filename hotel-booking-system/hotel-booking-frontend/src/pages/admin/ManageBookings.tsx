import React, { useCallback, useEffect, useState } from 'react';
import { bookingService } from '../../services/bookingService';
import type { Booking, BookingStatus } from '../../types/Booking';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

const STATUS_OPTIONS: BookingStatus[] = ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'FAILED', 'EXPIRED'];

export const ManageBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const page = await bookingService.getAllBookingsAdmin(0, 50);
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

  const handleStatusChange = async (id: number, status: BookingStatus) => {
    setError(null);
    try {
      await bookingService.updateBookingStatusAdmin(id, status);
      await loadBookings();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Reservations</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Bookings</h2>
      </div>

      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        {loading ? (
          <Loader label="Loading customer bookings..." />
        ) : bookings.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No bookings found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Hotel</th>
                  <th className="px-6 py-3 font-medium">Stay Dates</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-6 py-3 font-mono-tabular text-xs font-semibold">{b.bookingReference}</td>
                    <td className="px-6 py-3">
                      <p className="font-medium">{b.customerName}</p>
                      <p className="text-xs text-[#71717A]">{b.customerEmail}</p>
                    </td>
                    <td className="px-6 py-3">{b.hotelName}</td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">
                      {formatDate(b.checkInDate)} — {formatDate(b.checkOutDate)}
                    </td>
                    <td className="px-6 py-3 font-mono-tabular font-semibold">{formatCurrency(b.finalAmount)}</td>
                    <td className="px-6 py-3">
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.id, e.target.value as BookingStatus)}
                        className="rounded-lg border border-[#D4CFC7] bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
