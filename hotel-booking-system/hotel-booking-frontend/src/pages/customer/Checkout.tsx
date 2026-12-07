import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { hotelService } from '../../services/hotelService';
import { roomService } from '../../services/roomService';
import { bookingService } from '../../services/bookingService';
import { promotionService } from '../../services/promotionService';
import type { Hotel } from '../../types/Hotel';
import type { Room } from '../../types/Room';
import { calculateNights, extractApiError, getOffsetDateISO } from '../../utils/formatters';
import { BookingForm } from '../../components/booking/BookingForm';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { Loader } from '../../components/common/Loader';

export const Checkout: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const hotelId = Number(searchParams.get('hotelId') || '0');
  const roomIdParam = searchParams.get('roomIds') || '';
  const initialRoomIds = roomIdParam
    .split(',')
    .map((v) => Number(v.trim()))
    .filter((n) => n > 0);

  const [checkInDate, setCheckInDate] = useState(searchParams.get('checkInDate') || getOffsetDateISO(1));
  const [checkOutDate, setCheckOutDate] = useState(searchParams.get('checkOutDate') || getOffsetDateISO(3));
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || '2'));
  const [promotionCode, setPromotionCode] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [specialRequests, setSpecialRequests] = useState('');

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [selectedRooms, setSelectedRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hotelId || initialRoomIds.length === 0) {
      setError('No hotel or rooms selected for checkout.');
      setLoading(false);
      return;
    }

    Promise.all([
      hotelService.getHotelById(hotelId),
      roomService.checkAvailability(hotelId, checkInDate, checkOutDate),
    ])
      .then(([hotelData, availableRooms]) => {
        setHotel(hotelData);
        const picked = availableRooms.filter((r) => initialRoomIds.includes(r.id));
        setSelectedRooms(picked);
      })
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [hotelId, roomIdParam, checkInDate, checkOutDate]);

  const handleApplyPromotion = async () => {
    setPromoMessage(null);
    const nights = calculateNights(checkInDate, checkOutDate);
    const subtotal = selectedRooms.reduce((sum, r) => sum + Number(r.pricePerNight), 0) * nights;
    try {
      const res = await promotionService.validateCode(promotionCode, subtotal);
      setDiscountAmount(Number(res.discountAmount));
      setAppliedPromoCode(res.code);
      setPromoMessage(res.description ? `Applied: ${res.description}` : 'Promotional discount applied.');
    } catch (err) {
      setDiscountAmount(0);
      setAppliedPromoCode(null);
      setPromoMessage(extractApiError(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotel || selectedRooms.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const booking = await bookingService.createBooking({
        hotelId: hotel.id,
        roomIds: selectedRooms.map((r) => r.id),
        checkInDate,
        checkOutDate,
        guests,
        promotionCode: appliedPromoCode || (promotionCode.trim() ? promotionCode.trim() : undefined),
        specialRequests: specialRequests.trim() || undefined,
      });
      navigate(`/customer/payment/${booking.id}`);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Preparing reservation checkout..." />;

  if (!hotel || selectedRooms.length === 0) {
    return (
      <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
        {error || 'Selected rooms are unavailable for checkout.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Step 1 of 2</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">Review & Checkout</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BookingForm
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            guests={guests}
            selectedRooms={selectedRooms}
            promotionCode={promotionCode}
            specialRequests={specialRequests}
            submitting={submitting}
            onDatesChange={(cin, cout) => {
              setCheckInDate(cin);
              setCheckOutDate(cout);
            }}
            onGuestsChange={setGuests}
            onPromotionCodeChange={setPromotionCode}
            onSpecialRequestsChange={setSpecialRequests}
            onApplyPromotion={handleApplyPromotion}
            onSubmit={handleSubmit}
            promoMessage={promoMessage}
          />
        </div>

        <div className="lg:col-span-5">
          <BookingSummary
            hotelName={hotel.name}
            hotelLocation={`${hotel.city}, ${hotel.country}`}
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            guests={guests}
            rooms={selectedRooms}
            discountAmount={discountAmount}
            promotionCode={appliedPromoCode}
          />
        </div>
      </div>
    </div>
  );
};
