import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E2DC] bg-[#F8F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
        >
          Aurelia Stay
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]">
          <Link to="/" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Home
          </Link>
          <Link to="/search" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
            Hotels
          </Link>
          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/customer/dashboard" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                Dashboard
              </Link>
              <Link to="/customer/bookings" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                My Bookings
              </Link>
              <Link to="/customer/profile" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                Profile
              </Link>
            </>
          )}
          {isAuthenticated && isAdmin && (
            <Link to="/admin/dashboard" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              Admin Console
            </Link>
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                Sign In
              </Link>
              <Link to="/register" className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                Register
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#D4CFC7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F1EFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={`Signed in as ${user?.email}`}
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/search"
              className="rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#273856] transition-colors whitespace-nowrap shrink-0"
            >
              Book a Stay
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
