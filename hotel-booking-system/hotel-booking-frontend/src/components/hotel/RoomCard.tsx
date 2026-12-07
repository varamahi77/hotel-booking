import React, { useState } from 'react';
import { BedDouble, Check, Users } from 'lucide-react';
import type { Room } from '../../types/Room';
import { formatCurrency } from '../../utils/formatters';

interface RoomCardProps {
  room: Room;
  selected: boolean;
  onToggleSelect: (room: Room) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, selected, onToggleSelect }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = room.imageUrl || '/images/room_deluxe_suite.jpg';

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border transition-colors md:flex-row ${
        selected ? 'border-[#1B263B] bg-[#F6F7FA]' : 'border-[#E5E2DC] bg-white'
      }`}
    >
      <div className="relative aspect-[4/3] w-full bg-[#ECE9E2] md:w-64 md:shrink-0">
        {!imageFailed ? (
          <img
            src={imageSrc}
            alt={`${room.categoryName} Room ${room.roomNumber}`}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#EAE6DE] text-xs font-medium text-[#52525B]">
            {room.categoryName}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#71717A]">
              {room.categoryName} · Room #{room.roomNumber}
            </p>
            <span
              className={`text-xs font-semibold ${
                room.availableForDates ? 'text-[#15803D]' : 'text-[#B91C1C]'
              }`}
            >
              {room.availableForDates ? 'Available' : 'Unavailable for dates'}
            </span>
          </div>

          <h4 className="mt-1 font-display text-2xl font-semibold text-[#18181B]">
            {room.categoryName} Residence
          </h4>
          <p className="mt-1.5 text-sm text-[#52525B]">{room.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#52525B]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Up to {room.maxGuests} guests
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5" /> {room.bedCount} {room.bedCount === 1 ? 'bed' : 'beds'}
            </span>
            {room.roomAmenities && <span className="text-[#71717A]">{room.roomAmenities}</span>}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE6] pt-4">
          <div>
            <p className="font-mono-tabular text-lg font-semibold text-[#18181B]">
              {formatCurrency(room.pricePerNight)}
              <span className="text-xs font-normal text-[#71717A]"> / night</span>
            </p>
          </div>

          <button
            type="button"
            disabled={!room.availableForDates}
            onClick={() => onToggleSelect(room)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
              selected
                ? 'bg-[#B08943] text-white hover:bg-[#997536]'
                : 'bg-[#1B263B] text-white hover:bg-[#273856]'
            }`}
          >
            {selected && <Check className="h-3.5 w-3.5" />}
            {selected ? 'Selected' : 'Select Room'}
          </button>
        </div>
      </div>
    </div>
  );
};
