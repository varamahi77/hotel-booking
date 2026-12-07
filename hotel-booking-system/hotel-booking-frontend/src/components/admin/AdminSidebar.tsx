import React from 'react';
import { NavLink } from 'react-router-dom';
import { BedDouble, Building2, CalendarCheck2, LayoutDashboard, Sparkles, Tag, Users } from 'lucide-react';

const navItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/hotels', label: 'Hotels', icon: Building2 },
  { to: '/admin/rooms', label: 'Rooms & Categories', icon: BedDouble },
  { to: '/admin/amenities', label: 'Amenities', icon: Sparkles },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/promotions', label: 'Promotions', icon: Tag },
];

export const AdminSidebar: React.FC = () => {
  return (
    <aside className="w-full border-b border-[#E5E2DC] bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="p-6">
        <p className="font-display text-xl font-semibold text-[#18181B]">Aurelia Admin</p>
        <p className="mt-0.5 text-xs text-[#71717A]">Hospitality Operations</p>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#1B263B] text-white'
                    : 'text-[#52525B] hover:bg-[#F1EFEA] hover:text-[#18181B]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
