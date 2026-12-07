import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E5E2DC] bg-[#F1EFEA] text-[#52525B]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-xl font-semibold text-[#18181B]">Aurelia Stay</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Curated architectural hotels and real-time room reservations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <Link to="/" className="hover:text-[#18181B] transition-colors whitespace-nowrap">
            Home
          </Link>
          <Link to="/search" className="hover:text-[#18181B] transition-colors whitespace-nowrap">
            Browse Hotels
          </Link>
          <Link to="/customer/bookings" className="hover:text-[#18181B] transition-colors whitespace-nowrap">
            Manage Reservations
          </Link>
          <Link to="/login" className="hover:text-[#18181B] transition-colors whitespace-nowrap">
            Account Access
          </Link>
        </div>

        <p className="text-xs text-[#71717A]">
          © {new Date().getFullYear()} Aurelia Stay Hospitality Platform
        </p>
      </div>
    </footer>
  );
};
