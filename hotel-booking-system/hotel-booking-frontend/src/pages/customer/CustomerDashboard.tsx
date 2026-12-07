import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/bookingService';
import type { Booking } from '../../types/Booking';
import { extractApiError, formatCurrency } from '../../utils/formatters';
import { BookingCard } from '../../components/booking/BookingCard';
import { Loader } from '../../components/common/Loader';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    bookingService
      .getMyBookings(0, 5)
      .then((page) => setBookings(page.content))
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const pendingCount = bookings.filter((b) => b.status === 'PENDING_PAYMENT').length;
  const totalSpent = bookings
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((sum, b) => sum + Number(b.finalAmount), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Guest Account</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">
            Welcome, {user?.fullName}
          </h1>
        </div>
        <Link
          to="/search"
          className="rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#273856] transition-colors"
        >
          Search Hotels
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
          <p className="text-xs text-[#71717A]">Confirmed Stays</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#18181B]">{confirmedCount}</p>
        </div>
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
          <p className="text-xs text-[#71717A]">Pending Payment</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#18181B]">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
          <p className="text-xs text-[#71717A]">Total Confirmed Spend</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-[#18181B]">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#18181B]">Recent Reservations</h2>
          <Link to="/customer/bookings" className="text-xs font-semibold text-[#1B263B] hover:underline">
            View All Bookings
          </Link>
        </div>

        {loading && <Loader label="Loading reservations..." />}
        {!loading && error && (
          <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>
        )}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-8 text-center">
            <p className="text-sm text-[#52525B]">You have no reservations yet.</p>
            <Link
              to="/search"
              className="mt-4 inline-block rounded-lg bg-[#1B263B] px-4 py-2 text-xs font-semibold text-white"
            >
              Explore Hotels
            </Link>
          </div>
        )}
        {!loading && !error && bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))}
      </section>
    </div>
  );
};
