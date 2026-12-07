import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface AdminNavbarProps {
  title?: string;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ title = 'Operations Console' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between gap-6 border-b border-[#E5E2DC] bg-white px-6 py-4">
      <div className="min-w-0">
        <p className="text-xs text-[#71717A]">Administrator</p>
        <h1 className="font-display text-2xl font-semibold text-[#18181B] truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <Link
          to="/"
          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] whitespace-nowrap"
        >
          Public Storefront
        </Link>
        <span className="hidden sm:inline text-xs text-[#71717A]">{user?.email}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-[#D4CFC7] px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F1EFEA] transition-colors whitespace-nowrap cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
};
