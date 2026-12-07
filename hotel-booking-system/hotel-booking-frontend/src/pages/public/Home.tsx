import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { hotelService } from '../../services/hotelService';
import type { Hotel } from '../../types/Hotel';
import { extractApiError } from '../../utils/formatters';
import { HotelCard } from '../../components/hotel/HotelCard';
import { HotelSearchBar, type SearchBarValues } from '../../components/hotel/HotelSearch';
import { Loader } from '../../components/common/Loader';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      try {
        const page = await hotelService.getActiveHotels(0, 6);
        if (active) {
          setHotels(page.content);
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (values: SearchBarValues) => {
    const params = new URLSearchParams();
    if (values.location) params.set('location', values.location);
    if (values.checkInDate) params.set('checkInDate', values.checkInDate);
    if (values.checkOutDate) params.set('checkOutDate', values.checkOutDate);
    params.set('guests', String(values.guests));
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#E5E2DC] bg-[#18181B]">
        <div className="relative mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="absolute inset-0">
            <img
              src="/images/hero_courtyard_hotel.jpg"
              alt="Sunlit stone courtyard of an Aurelia Stay boutique hotel"
              className="h-full w-full object-cover opacity-55"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6D5B8]">
              Architectural Hospitality · Direct Reservations
            </p>
            <h1 className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl" style={{ textWrap: 'balance' }}>
              Thoughtfully crafted stays with verified room availability.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#E4E4E7]">
              Search real-time room inventory, compare curated sanctuaries, apply seasonal promotions, and confirm your stay with confidence.
            </p>
          </div>

          <div className="relative z-10 mt-10">
            <HotelSearchBar onSearch={handleSearch} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#71717A]">
              Collection
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B] sm:text-4xl">
              Featured Properties
            </h2>
          </div>

          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B263B] hover:underline underline-offset-4"
          >
            Browse all hotels <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && <Loader label="Loading hotels from database..." />}

        {!loading && error && (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-8 text-center">
            <p className="font-display text-2xl font-semibold text-[#18181B]">
              Backend Connection Required
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#52525B]">{error}</p>
            <p className="mt-3 text-xs text-[#71717A]">
              Start PostgreSQL and the Spring Boot API locally to view and manage live properties.
            </p>
          </div>
        )}

        {!loading && !error && hotels.length === 0 && (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center">
            <p className="font-display text-2xl font-semibold text-[#18181B]">
              No Active Hotels Published Yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#52525B]">
              Sign in as an administrator to add properties, rooms, and amenities to PostgreSQL.
            </p>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#273856]"
            >
              Sign In to Admin Console
            </Link>
          </div>
        )}

        {!loading && !error && hotels.length > 0 && (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-[#E5E2DC] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-3">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-[#B08943]">01.</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
              Live Overlap Protection
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Every room reservation runs inside a pessimistic database lock so overlapping dates are never double-booked.
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-[#B08943]">02.</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
              Transparent Pricing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Nightly rates, occupancy taxes, and promotional code discounts are computed and verified server-side before checkout.
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-[#B08943]">03.</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
              Self-Service Reservations
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Review past stays, complete pending holds, cancel eligible bookings, or rebook previous trips in one click.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
