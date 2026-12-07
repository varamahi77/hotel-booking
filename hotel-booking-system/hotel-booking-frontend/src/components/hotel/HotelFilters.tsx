import React from 'react';
import type { Amenity } from '../../types/Hotel';

export interface HotelFilterValues {
  minPrice: string;
  maxPrice: string;
  minRating: string;
  amenityIds: number[];
}

interface HotelFiltersProps {
  amenities: Amenity[];
  values: HotelFilterValues;
  onChange: (next: HotelFilterValues) => void;
  onReset: () => void;
}

export const HotelFilters: React.FC<HotelFiltersProps> = ({ amenities, values, onChange, onReset }) => {
  const toggleAmenity = (id: number) => {
    const exists = values.amenityIds.includes(id);
    const nextIds = exists
      ? values.amenityIds.filter((item) => item !== id)
      : [...values.amenityIds, id];
    onChange({ ...values, amenityIds: nextIds });
  };

  return (
    <aside className="rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
        <h2 className="font-display text-xl font-semibold text-[#18181B]">Refine Results</h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] underline underline-offset-4 cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Nightly Rate (USD)</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col text-xs text-[#52525B]">
            Min
            <input
              type="number"
              min={0}
              placeholder="0"
              value={values.minPrice}
              onChange={(e) => onChange({ ...values, minPrice: e.target.value })}
              className="mt-1 rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>
          <label className="flex flex-col text-xs text-[#52525B]">
            Max
            <input
              type="number"
              min={0}
              placeholder="1500"
              value={values.maxPrice}
              onChange={(e) => onChange({ ...values, maxPrice: e.target.value })}
              className="mt-1 rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Minimum Star Rating</p>
        <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-[#F1EFEA] p-1">
          {['', '3', '4', '5'].map((rating) => (
            <button
              key={rating || 'any'}
              type="button"
              onClick={() => onChange({ ...values, minRating: rating })}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                values.minRating === rating
                  ? 'bg-white text-[#18181B] shadow-sm'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {rating ? `${rating}+ ★` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Amenities</p>
        {amenities.length === 0 ? (
          <p className="text-xs text-[#71717A]">No amenities configured yet.</p>
        ) : (
          <div className="space-y-2">
            {amenities.map((amenity) => (
              <label key={amenity.id} className="flex items-center gap-2.5 text-sm text-[#3F3F46] cursor-pointer">
                <input
                  type="checkbox"
                  checked={values.amenityIds.includes(amenity.id)}
                  onChange={() => toggleAmenity(amenity.id)}
                  className="h-4 w-4 rounded border-[#D4CFC7] accent-[#1B263B]"
                />
                <span>{amenity.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
