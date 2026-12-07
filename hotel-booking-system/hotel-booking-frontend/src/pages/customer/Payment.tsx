import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/paymentService';
import type { Booking, Payment, PaymentMethod } from '../../types/Booking';
import { extractApiError, formatCurrency, formatDate } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'CREDIT_CARD', label: 'Credit Card (Simulated)' },
  { value: 'DEBIT_CARD', label: 'Debit Card (Simulated)' },
  { value: 'UPI', label: 'UPI (Simulated)' },
  { value: 'NET_BANKING', label: 'Net Banking (Simulated)' },
];

export const PaymentPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [simulatedLast4, setSimulatedLast4] = useState('4242');
  const [simulateSuccess, setSimulateSuccess] = useState(true);
  const [result, setResult] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    bookingService
      .getBookingById(Number(bookingId))
      .then(setBooking)
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSubmitting(true);
    setError(null);
    try {
      const payment = await paymentService.processSimulatedPayment({
        bookingId: booking.id,
        paymentMethod,
        simulatedLast4: simulatedLast4.trim() || undefined,
        simulateSuccess,
      });
      setResult(payment);
      const updated = await bookingService.getBookingById(booking.id);
      setBooking(updated);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading payment summary..." />;

  if (!booking) {
    return (
      <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
        {error || 'Booking not found.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Step 2 of 2</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">
          Simulated Payment Gateway
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Academic simulation only. Do not enter real credit card numbers, CVVs, UPI PINs, or banking passwords.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {result && (
        <div
          className={`rounded-xl border p-6 space-y-3 ${
            result.status === 'SUCCESS'
              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <p className="font-display text-2xl font-semibold">
            {result.status === 'SUCCESS' ? 'Reservation Confirmed' : 'Simulated Payment Declined'}
          </p>
          <p className="text-sm">
            Transaction Reference: <span className="font-mono-tabular font-semibold">{result.transactionReference}</span>
          </p>
          {result.failureReason && <p className="text-sm">{result.failureReason}</p>}
          <div className="pt-2">
            <Link
              to={`/customer/bookings/${booking.id}`}
              className="inline-block rounded-lg bg-[#1B263B] px-4 py-2 text-xs font-semibold text-white"
            >
              View Booking Confirmation
            </Link>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] pb-4">
          <div>
            <p className="font-mono-tabular text-xs text-[#71717A]">{booking.bookingReference}</p>
            <h2 className="font-display text-2xl font-semibold text-[#18181B]">{booking.hotelName}</h2>
            <p className="text-xs text-[#52525B]">
              {formatDate(booking.checkInDate)} to {formatDate(booking.checkOutDate)} · {booking.nights} nights
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#71717A]">Total Payable</p>
            <p className="font-mono-tabular text-2xl font-semibold text-[#18181B]">
              {formatCurrency(booking.finalAmount)}
            </p>
          </div>
        </div>

        {booking.status === 'PENDING_PAYMENT' && (
          <form onSubmit={handlePaymentSubmit} className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Select Payment Method
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`flex items-center gap-2.5 rounded-lg border p-3 text-sm cursor-pointer ${
                      paymentMethod === method.value
                        ? 'border-[#1B263B] bg-[#F6F7FA] font-semibold'
                        : 'border-[#D4CFC7]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="accent-[#1B263B]"
                    />
                    <span>{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#52525B]">
                Simulated Reference Suffix (4 digits)
                <input
                  type="text"
                  maxLength={4}
                  pattern="[0-9]{4}"
                  value={simulatedLast4}
                  onChange={(e) => setSimulatedLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-[#52525B]">
                Simulated Gateway Outcome
                <select
                  value={simulateSuccess ? 'success' : 'fail'}
                  onChange={(e) => setSimulateSuccess(e.target.value === 'success')}
                  className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm bg-white"
                >
                  <option value="success">Approve Simulated Payment</option>
                  <option value="fail">Simulate Declined Authorization</option>
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-[#F8F7F4] p-3 text-xs text-[#52525B]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1B263B]" />
              <span>
                No banking credentials are collected or persisted. Duplicate payment submissions are blocked transactionally.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#1B263B] py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Processing Simulated Payment...' : `Pay ${formatCurrency(booking.finalAmount)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
