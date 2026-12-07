import React, { useCallback, useEffect, useState } from 'react';
import { bookingService } from '../../services/bookingService';
import type { User } from '../../types/User';
import { extractApiError, formatDate } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

export const ManageCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const page = await bookingService.getCustomersAdmin(0, 50);
      setCustomers(page.content);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const handleToggleActive = async (customer: User) => {
    setError(null);
    try {
      await bookingService.toggleCustomerStatus(customer.id, !customer.active);
      await loadCustomers();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Directory</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Customers</h2>
      </div>

      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        {loading ? (
          <Loader label="Loading customer accounts..." />
        ) : customers.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No registered customers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Phone</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-6 py-3 font-medium">{customer.fullName}</td>
                    <td className="px-6 py-3 text-[#52525B]">{customer.email}</td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">{customer.phone}</td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">{formatDate(customer.createdAt)}</td>
                    <td className="px-6 py-3 text-xs font-semibold">
                      {customer.active ? 'Active' : 'Suspended'}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(customer)}
                        className="text-xs font-semibold text-[#1B263B] hover:underline cursor-pointer"
                      >
                        {customer.active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
