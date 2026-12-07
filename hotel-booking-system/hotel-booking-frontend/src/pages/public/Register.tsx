import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { extractApiError } from '../../utils/formatters';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({ fullName, email, phone, password });
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-xl border border-[#E5E2DC] bg-white p-8 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Guest Membership</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Create Account</h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Register to reserve rooms, apply promotional offers, and manage stays.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-medium text-[#52525B]">
            Full Name
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-medium text-[#52525B]">
            Email Address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-medium text-[#52525B]">
            Phone Number
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 019 2834"
              className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>

          <label className="block text-xs font-medium text-[#52525B]">
            Password (minimum 8 characters)
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#1B263B] py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="border-t border-[#EFECE6] pt-4 text-center text-xs text-[#52525B]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#1B263B] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};
