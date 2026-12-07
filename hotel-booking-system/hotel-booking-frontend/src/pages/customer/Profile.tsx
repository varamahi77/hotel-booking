import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export const Profile: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      await authService.updateProfile({ fullName, phone });
      await refreshUser();
      setMessage('Profile details updated in PostgreSQL.');
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Account Settings</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#18181B]">Guest Profile</h1>
      </div>

      {message && (
        <div className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-sm text-[#166534]">{message}</div>
      )}
      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
        <label className="block text-xs font-medium text-[#52525B]">
          Email Address
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="mt-1.5 w-full rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#71717A]"
          />
        </label>

        <label className="block text-xs font-medium text-[#52525B]">
          Full Name
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
          />
        </label>

        <label className="block text-xs font-medium text-[#52525B]">
          Phone Number
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#273856] disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};
