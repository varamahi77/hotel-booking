import React, { useCallback, useEffect, useState } from 'react';
import { promotionService } from '../../services/promotionService';
import type { Promotion, PromotionRequest } from '../../types/Booking';
import { extractApiError, formatCurrency, formatDate, getOffsetDateISO, getTodayISO } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

const initialPromo: PromotionRequest = {
  code: '',
  description: '',
  discountType: 'PERCENTAGE',
  discountValue: 15,
  minBookingAmount: 100,
  maxDiscount: 200,
  startDate: getTodayISO(),
  endDate: getOffsetDateISO(30),
  active: true,
  maxUses: 100,
};

export const ManagePromotions: React.FC = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [form, setForm] = useState<PromotionRequest>(initialPromo);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPromotions = useCallback(async () => {
    setLoading(true);
    try {
      setPromotions(await promotionService.getPromotions());
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPromotions();
  }, [loadPromotions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await promotionService.updatePromotion(editingId, form);
      } else {
        await promotionService.createPromotion(form);
      }
      setEditingId(null);
      setForm(initialPromo);
      await loadPromotions();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await promotionService.deletePromotion(id);
      await loadPromotions();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Offers</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Promotions</h2>
      </div>

      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold text-[#18181B]">
          {editingId ? 'Edit Promotion' : 'Create Promotional Code'}
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="text-xs font-medium text-[#52525B]">
            Code
            <input
              required
              placeholder="AUTUMN20"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm uppercase"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Discount Type
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as 'PERCENTAGE' | 'FIXED' })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] bg-white px-3 py-2 text-sm"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount ($)</option>
            </select>
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Discount Value
            <input
              type="number"
              required
              min={1}
              step="0.01"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Min Booking Amount ($)
            <input
              type="number"
              min={0}
              value={form.minBookingAmount}
              onChange={(e) => setForm({ ...form, minBookingAmount: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Max Discount Cap ($)
            <input
              type="number"
              min={0}
              value={form.maxDiscount ?? ''}
              onChange={(e) => setForm({ ...form, maxDiscount: e.target.value ? Number(e.target.value) : null })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Usage Limit
            <input
              type="number"
              min={1}
              value={form.maxUses ?? ''}
              onChange={(e) => setForm({ ...form, maxUses: e.target.value ? Number(e.target.value) : null })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Start Date
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            End Date
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Description
            <input
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="accent-[#1B263B]"
          />
          Promotion Active
        </label>

        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-[#1B263B] px-5 py-2 text-xs font-semibold text-white cursor-pointer">
            {editingId ? 'Save Promotion' : 'Create Promotion'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialPromo);
              }}
              className="rounded-lg border border-[#D4CFC7] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        {loading ? (
          <Loader label="Loading promotions..." />
        ) : promotions.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No promotional codes configured yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Code</th>
                  <th className="px-6 py-3 font-medium">Discount</th>
                  <th className="px-6 py-3 font-medium">Validity</th>
                  <th className="px-6 py-3 font-medium">Usage</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {promotions.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3 font-mono-tabular font-semibold">{p.code}</td>
                    <td className="px-6 py-3 font-mono-tabular">
                      {p.discountType === 'PERCENTAGE' ? `${p.discountValue}%` : formatCurrency(p.discountValue)}
                    </td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">
                      {formatDate(p.startDate)} — {formatDate(p.endDate)}
                    </td>
                    <td className="px-6 py-3 font-mono-tabular text-xs">
                      {p.usedCount}{p.maxUses ? ` / ${p.maxUses}` : ''}
                    </td>
                    <td className="px-6 py-3 text-xs font-semibold">{p.active ? 'Active' : 'Inactive'}</td>
                    <td className="px-6 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setForm({
                            code: p.code,
                            description: p.description,
                            discountType: p.discountType,
                            discountValue: p.discountValue,
                            minBookingAmount: p.minBookingAmount,
                            maxDiscount: p.maxDiscount ?? null,
                            startDate: p.startDate,
                            endDate: p.endDate,
                            active: p.active,
                            maxUses: p.maxUses ?? null,
                          });
                        }}
                        className="text-xs font-semibold text-[#1B263B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                      >
                        Delete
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
