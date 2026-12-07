import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import type { AdminDashboardStats, Booking } from '../../types/Booking';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([bookingService.getDashboardStats(), bookingService.getAllBookingsAdmin(0, 8)])
      .then(([s, b]) => {
        setStats(s);
        setRecentBookings(b.content);
      })
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading dashboard metrics..." />;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Analytics</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Operations Summary</h2>
      </div>

      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>
      )}

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <p className="text-xs text-[#71717A]">Confirmed Revenue</p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#18181B]">
              {formatCurrency(stats.totalRevenue)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <p className="text-xs text-[#71717A]">Total Bookings</p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#18181B]">
              {stats.totalBookings}
            </p>
            <p className="mt-1 text-xs text-[#71717A] tabular-nums">
              {stats.confirmedBookings} confirmed · {stats.pendingBookings} pending
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <p className="text-xs text-[#71717A]">Properties & Rooms</p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#18181B]">
              {stats.totalHotels} / {stats.totalRooms}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            <p className="text-xs text-[#71717A]">Registered Customers</p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#18181B]">
              {stats.totalCustomers}
            </p>
          </div>
        </div>
      )}

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFECE6] px-6 py-4">
          <h3 className="font-display text-2xl font-semibold text-[#18181B]">Recent Bookings</h3>
          <Link to="/admin/bookings" className="text-xs font-semibold text-[#1B263B] hover:underline">
            Manage All
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No bookings recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium">Guest</th>
                  <th className="px-6 py-3 font-medium">Hotel</th>
                  <th className="px-6 py-3 font-medium">Dates</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-6 py-3 font-mono-tabular text-xs font-semibold">{b.bookingReference}</td>
                    <td className="px-6 py-3">{b.customerName}</td>
                    <td className="px-6 py-3">{b.hotelName}</td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">
                      {formatDate(b.checkInDate)} — {formatDate(b.checkOutDate)}
                    </td>
                    <td className="px-6 py-3 text-xs font-medium">{b.status}</td>
                    <td className="px-6 py-3 text-right font-mono-tabular font-semibold">
                      {formatCurrency(b.finalAmount)}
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
