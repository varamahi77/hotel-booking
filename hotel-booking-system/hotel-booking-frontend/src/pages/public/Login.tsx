import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/formatters';

export const Login: React.FC = () => {
  const { login, setupInitialAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [adminSetupRequired, setAdminSetupRequired] = useState(false);
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminFullName, setAdminFullName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  useEffect(() => {
    authService
      .getSetupStatus()
      .then((res) => setAdminSetupRequired(res.adminSetupRequired))
      .catch(() => setAdminSetupRequired(false));
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const user = await login({ email, password });
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await setupInitialAdmin({
        fullName: adminFullName,
        email: adminEmail,
        phone: adminPhone,
        password: adminPassword,
      });
      navigate('/admin/dashboard', { replace: true });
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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
            {showAdminSetup ? 'Initial System Setup' : 'Account Access'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">
            {showAdminSetup ? 'Claim Administrator Account' : 'Sign In'}
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            {showAdminSetup
              ? 'No administrator account exists in PostgreSQL yet. Create the initial admin credentials below.'
              : 'Access your reservations, checkout, or hospitality operations.'}
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {!showAdminSetup ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <label className="block text-xs font-medium text-[#52525B]">
              Email Address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
              />
            </label>

            <label className="block text-xs font-medium text-[#52525B]">
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#1B263B] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#1B263B] py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAdminSetupSubmit} className="space-y-4">
            <label className="block text-xs font-medium text-[#52525B]">
              Administrator Name
              <input
                type="text"
                required
                value={adminFullName}
                onChange={(e) => setAdminFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
              />
            </label>
            <label className="block text-xs font-medium text-[#52525B]">
              Administrator Email
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
              />
            </label>
            <label className="block text-xs font-medium text-[#52525B]">
              Phone Number
              <input
                type="tel"
                required
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
              />
            </label>
            <label className="block text-xs font-medium text-[#52525B]">
              Password (min 8 characters)
              <input
                type="password"
                required
                minLength={8}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D4CFC7] px-3.5 py-2.5 text-sm text-[#18181B]"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#1B263B] py-3 text-sm font-semibold text-white hover:bg-[#273856] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating Admin...' : 'Create Initial Administrator'}
            </button>
          </form>
        )}

        <div className="space-y-3 border-t border-[#EFECE6] pt-4 text-center text-xs text-[#52525B]">
          <p>
            New guest?{' '}
            <Link to="/register" className="font-semibold text-[#1B263B] hover:underline">
              Create a customer account
            </Link>
          </p>

          {adminSetupRequired && (
            <button
              type="button"
              onClick={() => {
                setShowAdminSetup(!showAdminSetup);
                setError(null);
              }}
              className="font-semibold text-[#B08943] hover:underline cursor-pointer"
            >
              {showAdminSetup ? 'Back to Sign In' : 'First-run setup: Claim Administrator Account'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
