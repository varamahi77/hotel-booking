import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Star } from 'lucide-react';
import type { Hotel } from '../../types/Hotel';
import { formatCurrency } from '../../utils/formatters';

interface HotelCardProps {
  hotel: Hotel;
  checkInDate?: string;
  checkOutDate?: string;
  guests?: number;
}

export const HotelCard: React.FC<HotelCardProps> = ({ hotel, checkInDate, checkOutDate, guests }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryImage = hotel.imageUrls?.[0] || '/images/hotel_coastal_pavilion.jpg';

  const searchSuffix = new URLSearchParams();
  if (checkInDate) searchSuffix.set('checkInDate', checkInDate);
  if (checkOutDate) searchSuffix.set('checkOutDate', checkOutDate);
  if (guests) searchSuffix.set('guests', String(guests));
  const detailUrl = `/hotels/${hotel.id}${searchSuffix.toString() ? `?${searchSuffix.toString()}` : ''}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E2DC] bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <Link to={detailUrl} className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE9E2]">
        {!imageFailed ? (
          <img
            src={primaryImage}
            alt={hotel.name}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDEAE2] to-[#DDD8CE] p-6 text-center text-[#52525B]">
            <Building2 className="h-8 w-8 text-[#8A8275]" />
            <span className="mt-2 font-display text-lg font-semibold text-[#18181B]">{hotel.name}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{hotel.city}, {hotel.country}</span>
            </span>
            <span className="flex items-center gap-1 font-mono-tabular text-[#18181B] shrink-0">
              <Star className="h-3.5 w-3.5 fill-[#B08943] text-[#B08943]" />
              {hotel.starRating}.0
            </span>
          </div>

          <Link to={detailUrl} className="mt-2 block">
            <h3 className="font-display text-2xl font-semibold text-[#18181B] group-hover:text-[#1B263B] transition-colors line-clamp-1">
              {hotel.name}
            </h3>
          </Link>

          <p className="mt-2 text-sm leading-relaxed text-[#52525B] line-clamp-2">
            {hotel.description}
          </p>

          {hotel.amenities && hotel.amenities.length > 0 && (
            <p className="mt-3 text-xs text-[#71717A] line-clamp-1">
              {hotel.amenities.slice(0, 3).map((a) => a.name).join(' · ')}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-[#EFECE6] pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#71717A]">From</p>
            <p className="font-mono-tabular text-base font-semibold text-[#18181B]">
              {hotel.startingPrice != null ? `${formatCurrency(hotel.startingPrice)} / night` : 'Rates on request'}
            </p>
          </div>
          <Link
            to={detailUrl}
            className="rounded-lg bg-[#1B263B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#273856] transition-colors whitespace-nowrap shrink-0"
          >
            View Rooms
          </Link>
        </div>
      </div>
    </article>
  );
};
