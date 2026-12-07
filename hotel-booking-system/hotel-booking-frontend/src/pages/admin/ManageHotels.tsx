import React, { useCallback, useEffect, useState } from 'react';
import { hotelService } from '../../services/hotelService';
import type { Amenity, Hotel, HotelRequest } from '../../types/Hotel';
import { extractApiError } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

const emptyForm: HotelRequest = {
  name: '',
  description: '',
  location: '',
  address: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  contactNumber: '',
  email: '',
  starRating: 5,
  checkInTime: '15:00',
  checkOutTime: '11:00',
  active: true,
  imageUrls: ['/images/hotel_coastal_pavilion.jpg'],
  amenityIds: [],
};

export const ManageHotels: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [form, setForm] = useState<HotelRequest>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [imageInput, setImageInput] = useState('/images/hotel_coastal_pavilion.jpg');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [hotelsPage, amenityList] = await Promise.all([
        hotelService.getAllHotelsAdmin(0, 50),
        hotelService.getAmenities(),
      ]);
      setHotels(hotelsPage.content);
      setAmenities(amenityList);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    const payload: HotelRequest = {
      ...form,
      imageUrls: imageInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) {
        await hotelService.updateHotel(editingId, payload);
        setNotice('Hotel updated successfully.');
      } else {
        await hotelService.createHotel(payload);
        setNotice('Hotel created successfully.');
      }
      setForm(emptyForm);
      setImageInput('/images/hotel_coastal_pavilion.jpg');
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hotel: Hotel) => {
    setEditingId(hotel.id);
    setForm({
      name: hotel.name,
      description: hotel.description,
      location: hotel.location,
      address: hotel.address,
      city: hotel.city,
      state: hotel.state,
      country: hotel.country,
      postalCode: hotel.postalCode,
      contactNumber: hotel.contactNumber,
      email: hotel.email,
      starRating: hotel.starRating,
      checkInTime: hotel.checkInTime.slice(0, 5),
      checkOutTime: hotel.checkOutTime.slice(0, 5),
      active: hotel.active,
      imageUrls: hotel.imageUrls,
      amenityIds: hotel.amenities.map((a) => a.id),
    });
    setImageInput(hotel.imageUrls.join(', '));
  };

  const handleDelete = async (id: number) => {
    setError(null);
    setNotice(null);
    try {
      await hotelService.deleteHotel(id);
      setNotice('Hotel removed.');
      await loadData();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const toggleAmenity = (id: number) => {
    setForm((prev) => ({
      ...prev,
      amenityIds: prev.amenityIds.includes(id)
        ? prev.amenityIds.filter((a) => a !== id)
        : [...prev.amenityIds, id],
    }));
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Properties</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Hotels</h2>
      </div>

      {notice && <div className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-sm text-[#166534]">{notice}</div>}
      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-[#18181B]">
            {editingId ? 'Update Property' : 'Add New Hotel'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="text-xs font-semibold text-[#52525B] underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="text-xs font-medium text-[#52525B]">
            Hotel Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Location / District
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Star Rating (1–5)
            <input
              type="number"
              required
              min={1}
              max={5}
              value={form.starRating}
              onChange={(e) => setForm({ ...form, starRating: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Address
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            City
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            State / Province
            <input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Country
            <input
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Postal Code
            <input
              required
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Contact Number
            <input
              required
              value={form.contactNumber}
              onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Hotel Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Check-in Time
            <input
              type="time"
              required
              value={form.checkInTime}
              onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
          <label className="text-xs font-medium text-[#52525B]">
            Check-out Time
            <input
              type="time"
              required
              value={form.checkOutTime}
              onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm text-[#18181B]"
            />
          </label>
        </div>

        <label className="block text-xs font-medium text-[#52525B]">
          Description
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
          />
        </label>

        <label className="block text-xs font-medium text-[#52525B]">
          Image URLs (comma-separated)
          <input
            value={imageInput}
            onChange={(e) => setImageInput(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm text-[#18181B]"
          />
        </label>

        {amenities.length > 0 && (
          <div>
            <p className="text-xs font-medium text-[#52525B]">Amenities</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {amenities.map((amenity) => (
                <label key={amenity.id} className="inline-flex items-center gap-1.5 text-xs text-[#3F3F46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.amenityIds.includes(amenity.id)}
                    onChange={() => toggleAmenity(amenity.id)}
                    className="accent-[#1B263B]"
                  />
                  <span>{amenity.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#18181B] cursor-pointer">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="accent-[#1B263B]"
          />
          Property Active (visible to customers)
        </label>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#273856] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : editingId ? 'Update Hotel' : 'Create Hotel'}
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        <div className="border-b border-[#EFECE6] px-6 py-4">
          <h3 className="font-display text-2xl font-semibold text-[#18181B]">Registered Hotels</h3>
        </div>
        {loading ? (
          <Loader label="Loading hotels..." />
        ) : hotels.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No hotels created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Hotel</th>
                  <th className="px-6 py-3 font-medium">City</th>
                  <th className="px-6 py-3 font-medium">Rating</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {hotels.map((hotel) => (
                  <tr key={hotel.id}>
                    <td className="px-6 py-3 font-medium text-[#18181B]">{hotel.name}</td>
                    <td className="px-6 py-3 text-[#52525B]">{hotel.city}, {hotel.country}</td>
                    <td className="px-6 py-3 font-mono-tabular">{hotel.starRating} ★</td>
                    <td className="px-6 py-3 text-xs font-semibold">
                      {hotel.active ? 'Active' : 'Inactive'}
                    </td>
                    <td className="px-6 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(hotel)}
                        className="text-xs font-semibold text-[#1B263B] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(hotel.id)}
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
