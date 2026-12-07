import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { hotelService } from '../../services/hotelService';
import type { Amenity, Hotel } from '../../types/Hotel';
import { extractApiError, getOffsetDateISO } from '../../utils/formatters';
import { HotelSearchBar, type SearchBarValues } from '../../components/hotel/HotelSearch';
import { HotelFilters, type HotelFilterValues } from '../../components/hotel/HotelFilters';
import { HotelCard } from '../../components/hotel/HotelCard';
import { Loader } from '../../components/common/Loader';

export const HotelSearch: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const location = searchParams.get('location') || '';
  const checkInDate = searchParams.get('checkInDate') || getOffsetDateISO(1);
  const checkOutDate = searchParams.get('checkOutDate') || getOffsetDateISO(3);
  const guests = Number(searchParams.get('guests') || '2');

  const [filters, setFilters] = useState<HotelFilterValues>({
    minPrice: '',
    maxPrice: '',
    minRating: '',
    amenityIds: [],
  });

  useEffect(() => {
    hotelService.getAmenities().then(setAmenities).catch(() => setAmenities([]));
  }, []);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await hotelService.searchHotels({
        location: location || undefined,
        checkInDate: checkInDate || undefined,
        checkOutDate: checkOutDate || undefined,
        guests: guests || undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
        minRating: filters.minRating ? Number(filters.minRating) : undefined,
        amenityIds: filters.amenityIds.length > 0 ? filters.amenityIds : undefined,
        page: 0,
        size: 24,
      });
      setHotels(page.content);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [location, checkInDate, checkOutDate, guests, filters]);

  useEffect(() => {
    void runSearch();
  }, [runSearch]);

  const handleBarSearch = (values: SearchBarValues) => {
    const next = new URLSearchParams();
    if (values.location) next.set('location', values.location);
    if (values.checkInDate) next.set('checkInDate', values.checkInDate);
    if (values.checkOutDate) next.set('checkOutDate', values.checkOutDate);
    next.set('guests', String(values.guests));
    setSearchParams(next);
  };

  const resetFilters = () => {
    setFilters({ minPrice: '', maxPrice: '', minRating: '', amenityIds: [] });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Search Inventory</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">
            Available Hotels
          </h1>
        </div>
        <HotelSearchBar
          initialValues={{ location, checkInDate, checkOutDate, guests }}
          onSearch={handleBarSearch}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <HotelFilters
            amenities={amenities}
            values={filters}
            onChange={setFilters}
            onReset={resetFilters}
          />
        </div>

        <div className="lg:col-span-9">
          {loading && <Loader label="Checking hotel availability..." />}

          {!loading && error && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
              {error}
            </div>
          )}

          {!loading && !error && hotels.length === 0 && (
            <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center">
              <h2 className="font-display text-2xl font-semibold text-[#18181B]">No Matching Hotels Found</h2>
              <p className="mt-2 text-sm text-[#52525B]">
                Try broadening your dates, lowering the guest count, or resetting active filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-[#1B263B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#273856] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {!loading && !error && hotels.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#71717A]">
                Showing {hotels.length} {hotels.length === 1 ? 'property' : 'properties'}
              </p>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {hotels.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    checkInDate={checkInDate}
                    checkOutDate={checkOutDate}
                    guests={guests}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
