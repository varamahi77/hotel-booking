import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';

const customerLinks = [
  { to: '/customer/dashboard', label: 'Overview' },
  { to: '/customer/bookings', label: 'My Bookings' },
  { to: '/customer/profile', label: 'Profile' },
  { to: '/search', label: 'Browse Hotels' },
];

export const CustomerLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B]">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <nav className="mb-8 flex items-center gap-2 overflow-x-auto border-b border-[#E5E2DC] pb-3">
          {customerLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#1B263B] text-white'
                    : 'text-[#52525B] hover:bg-[#EFECE6] hover:text-[#18181B]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};
