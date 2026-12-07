import React, { useCallback, useEffect, useState } from 'react';
import { hotelService } from '../../services/hotelService';
import type { Amenity } from '../../types/Hotel';
import { extractApiError } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

export const ManageAmenities: React.FC = () => {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAmenities = useCallback(async () => {
    setLoading(true);
    try {
      setAmenities(await hotelService.getAmenities());
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAmenities();
  }, [loadAmenities]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await hotelService.updateAmenity(editingId, { name, description });
      } else {
        await hotelService.createAmenity({ name, description });
      }
      setName('');
      setDescription('');
      setEditingId(null);
      await loadAmenities();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await hotelService.deleteAmenity(id);
      await loadAmenities();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Features</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Amenities</h2>
      </div>

      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4 max-w-2xl">
        <h3 className="font-display text-2xl font-semibold text-[#18181B]">
          {editingId ? 'Update Amenity' : 'Add Amenity'}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-[#52525B]">
            Amenity Name
            <input
              required
              placeholder="e.g. Free Wi-Fi, Swimming Pool"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Description
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-[#1B263B] px-5 py-2 text-xs font-semibold text-white cursor-pointer">
            {editingId ? 'Save Amenity' : 'Create Amenity'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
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
          <Loader label="Loading amenities..." />
        ) : amenities.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No amenities configured yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Description</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {amenities.map((amenity) => (
                <tr key={amenity.id}>
                  <td className="px-6 py-3 font-medium">{amenity.name}</td>
                  <td className="px-6 py-3 text-[#52525B]">{amenity.description || '—'}</td>
                  <td className="px-6 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(amenity.id);
                        setName(amenity.name);
                        setDescription(amenity.description || '');
                      }}
                      className="text-xs font-semibold text-[#1B263B] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(amenity.id)}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};
