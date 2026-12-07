import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Star } from 'lucide-react';
import { hotelService } from '../../services/hotelService';
import { roomService } from '../../services/roomService';
import { useAuth } from '../../hooks/useAuth';
import type { Hotel } from '../../types/Hotel';
import type { Room } from '../../types/Room';
import { calculateNights, extractApiError, formatCurrency, getOffsetDateISO, getTodayISO } from '../../utils/formatters';
import { RoomCard } from '../../components/hotel/RoomCard';
import { Loader } from '../../components/common/Loader';

export const HotelDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([]);
  const [checkInDate, setCheckInDate] = useState(searchParams.get('checkInDate') || getOffsetDateISO(1));
  const [checkOutDate, setCheckOutDate] = useState(searchParams.get('checkOutDate') || getOffsetDateISO(3));
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || '2'));
  const [loading, setLoading] = useState(true);
  const [checkingRooms, setCheckingRooms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    hotelService
      .getHotelById(Number(id))
      .then(setHotel)
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !checkInDate || !checkOutDate) return;
    setCheckingRooms(true);
    setError(null);
    roomService
      .checkAvailability(Number(id), checkInDate, checkOutDate, guests)
      .then((list) => {
        setRooms(list);
        setSelectedRoomIds((prev) =>
          prev.filter((roomId) => list.some((r) => r.id === roomId && r.availableForDates))
        );
      })
      .catch((err) => setError(extractApiError(err)))
      .finally(() => setCheckingRooms(false));
  }, [id, checkInDate, checkOutDate, guests]);

  const toggleRoom = (room: Room) => {
    setSelectedRoomIds((prev) =>
      prev.includes(room.id) ? prev.filter((item) => item !== room.id) : [...prev, room.id]
    );
  };

  const handleProceedToCheckout = () => {
    if (!hotel || selectedRoomIds.length === 0) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const params = new URLSearchParams({
      hotelId: String(hotel.id),
      roomIds: selectedRoomIds.join(','),
      checkInDate,
      checkOutDate,
      guests: String(guests),
    });
    navigate(`/customer/checkout?${params.toString()}`);
  };

  if (loading) return <Loader label="Loading property details..." />;

  if (!hotel) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-14">
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
          {error || 'Hotel not found.'}
        </div>
      </div>
    );
  }

  const selectedRooms = rooms.filter((r) => selectedRoomIds.includes(r.id));
  const nights = calculateNights(checkInDate, checkOutDate);
  const nightlySum = selectedRooms.reduce((sum, r) => sum + Number(r.pricePerNight), 0);
  const heroImage = hotel.imageUrls?.[0] || '/images/hero_courtyard_hotel.jpg';

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-10">
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E5E2DC] bg-[#ECE9E2] min-h-[320px]">
          <img
            src={heroImage}
            alt={hotel.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-7 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {hotel.city}, {hotel.state}, {hotel.country}
              </span>
              <span className="flex items-center gap-1 font-mono-tabular font-semibold text-[#18181B]">
                <Star className="h-3.5 w-3.5 fill-[#B08943] text-[#B08943]" /> {hotel.starRating}.0
              </span>
            </div>

            <h1 className="font-display text-4xl font-semibold text-[#18181B]">{hotel.name}</h1>
            <p className="text-sm leading-relaxed text-[#52525B]">{hotel.description}</p>
          </div>

          <div className="space-y-2 border-t border-[#EFECE6] pt-4 text-xs text-[#52525B]">
            <p>{hotel.address}, {hotel.postalCode}</p>
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" /> Check-in {hotel.checkInTime} · Check-out {hotel.checkOutTime}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" /> {hotel.contactNumber}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" /> {hotel.email}
            </p>
          </div>

          {hotel.amenities && hotel.amenities.length > 0 && (
            <div className="border-t border-[#EFECE6] pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Property Amenities
              </p>
              <p className="mt-1.5 text-sm text-[#3F3F46]">
                {hotel.amenities.map((a) => a.name).join(' · ')}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-[#E5E2DC] bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col text-xs font-medium text-[#52525B]">
            Check-in Date
            <input
              type="date"
              min={getTodayISO()}
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
          <label className="flex flex-col text-xs font-medium text-[#52525B]">
            Check-out Date
            <input
              type="date"
              min={checkInDate || getTodayISO()}
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
          <label className="flex flex-col text-xs font-medium text-[#52525B]">
            Guests
            <input
              type="number"
              min={1}
              max={12}
              value={guests}
              onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1.5 rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-display text-3xl font-semibold text-[#18181B]">
            Room Categories & Availability
          </h2>

          {checkingRooms ? (
            <Loader label="Verifying room availability..." />
          ) : rooms.length === 0 ? (
            <div className="rounded-xl border border-[#E5E2DC] bg-white p-8 text-center text-sm text-[#52525B]">
              No rooms match your guest count for this property.
            </div>
          ) : (
            rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                selected={selectedRoomIds.includes(room.id)}
                onToggleSelect={toggleRoom}
              />
            ))
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5">
            <h3 className="font-display text-2xl font-semibold text-[#18181B]">Your Selection</h3>

            {selectedRooms.length === 0 ? (
              <p className="text-sm text-[#52525B]">
                Select one or more available rooms to review pricing and proceed to checkout.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                {selectedRooms.map((room) => (
                  <div key={room.id} className="flex justify-between text-[#3F3F46]">
                    <span>{room.categoryName} #{room.roomNumber}</span>
                    <span className="font-mono-tabular">{formatCurrency(room.pricePerNight)}/nt</span>
                  </div>
                ))}
                <div className="border-t border-[#EFECE6] pt-3 flex justify-between font-semibold text-[#18181B]">
                  <span>Estimated ({nights} nights)</span>
                  <span className="font-mono-tabular">{formatCurrency(nightlySum * nights)}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={selectedRooms.length === 0 || nights <= 0 || isAdmin}
              onClick={handleProceedToCheckout}
              className="w-full rounded-lg bg-[#1B263B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-45 transition-colors cursor-pointer"
            >
              {isAdmin
                ? 'Switch to Customer Account to Book'
                : isAuthenticated
                  ? 'Proceed to Checkout'
                  : 'Sign In to Book'}
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
};
