import React, { useCallback, useEffect, useState } from 'react';
import { hotelService } from '../../services/hotelService';
import { roomService } from '../../services/roomService';
import type { Hotel } from '../../types/Hotel';
import type { Room, RoomCategory, RoomRequest } from '../../types/Room';
import { extractApiError, formatCurrency } from '../../utils/formatters';
import { Loader } from '../../components/common/Loader';

export const ManageRooms: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RoomRequest>({
    hotelId: 0,
    categoryId: 0,
    roomNumber: '',
    description: '',
    pricePerNight: 180,
    maxGuests: 2,
    bedCount: 1,
    roomAmenities: 'King Bed, Rain Shower, Desk',
    imageUrl: '/images/room_deluxe_suite.jpg',
    active: true,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [hPage, cats, rPage] = await Promise.all([
        hotelService.getAllHotelsAdmin(0, 50),
        roomService.getCategories(),
        roomService.getRooms(undefined, 0, 100),
      ]);
      setHotels(hPage.content);
      setCategories(cats);
      setRooms(rPage.content);
      setForm((prev) => ({
        ...prev,
        hotelId: prev.hotelId || hPage.content[0]?.id || 0,
        categoryId: prev.categoryId || cats[0]?.id || 0,
      }));
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await roomService.createCategory({ name: catName, description: catDesc });
      setCatName('');
      setCatDesc('');
      setNotice('Room category added.');
      await loadData();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      if (editingId) {
        await roomService.updateRoom(editingId, form);
        setNotice('Room updated.');
      } else {
        await roomService.createRoom(form);
        setNotice('Room added.');
      }
      setEditingId(null);
      setForm((prev) => ({ ...prev, roomNumber: '', description: '' }));
      await loadData();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleEditRoom = (room: Room) => {
    setEditingId(room.id);
    setForm({
      hotelId: room.hotelId,
      categoryId: room.categoryId,
      roomNumber: room.roomNumber,
      description: room.description,
      pricePerNight: room.pricePerNight,
      maxGuests: room.maxGuests,
      bedCount: room.bedCount,
      roomAmenities: room.roomAmenities || '',
      imageUrl: room.imageUrl || '/images/room_deluxe_suite.jpg',
      active: room.active,
    });
  };

  const handleDeleteRoom = async (id: number) => {
    setError(null);
    try {
      await roomService.deleteRoom(id);
      setNotice('Room deleted.');
      await loadData();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">Inventory</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">Manage Rooms & Categories</h2>
      </div>

      {notice && <div className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4 text-sm text-[#166534]">{notice}</div>}
      {error && <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">{error}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleCreateCategory} className="lg:col-span-4 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#18181B]">Add Room Category</h3>
          <label className="block text-xs font-medium text-[#52525B]">
            Category Name
            <input
              required
              placeholder="e.g. Deluxe, Suite, Standard"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-[#52525B]">
            Description
            <input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>
          <button type="submit" className="rounded-lg bg-[#1B263B] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
            Add Category
          </button>
        </form>

        <form onSubmit={handleSaveRoom} className="lg:col-span-8 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-[#18181B]">
              {editingId ? 'Edit Room' : 'Add Room'}
            </h3>
            {editingId && (
              <button type="button" onClick={() => setEditingId(null)} className="text-xs underline cursor-pointer">
                Cancel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="text-xs font-medium text-[#52525B]">
              Hotel
              <select
                required
                value={form.hotelId}
                onChange={(e) => setForm({ ...form, hotelId: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] bg-white px-3 py-2 text-sm"
              >
                <option value={0} disabled>Select hotel</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Category
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] bg-white px-3 py-2 text-sm"
              >
                <option value={0} disabled>Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Room Number
              <input
                required
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Price Per Night (USD)
              <input
                type="number"
                required
                min={1}
                step="0.01"
                value={form.pricePerNight}
                onChange={(e) => setForm({ ...form, pricePerNight: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Max Guests
              <input
                type="number"
                required
                min={1}
                value={form.maxGuests}
                onChange={(e) => setForm({ ...form, maxGuests: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Bed Count
              <input
                type="number"
                required
                min={1}
                value={form.bedCount}
                onChange={(e) => setForm({ ...form, bedCount: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 font-mono-tabular text-sm"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-[#52525B]">
            Description
            <input
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-[#52525B]">
              Room Amenities
              <input
                value={form.roomAmenities}
                onChange={(e) => setForm({ ...form, roomAmenities: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#D4CFC7] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[#52525B]">
              Image URL
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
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
            Room Active for Booking
          </label>

          <div>
            <button type="submit" className="rounded-lg bg-[#1B263B] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer">
              {editingId ? 'Update Room' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>

      <section className="rounded-xl border border-[#E5E2DC] bg-white">
        <div className="border-b border-[#EFECE6] px-6 py-4">
          <h3 className="font-display text-2xl font-semibold text-[#18181B]">Room Inventory</h3>
        </div>
        {loading ? (
          <Loader label="Loading rooms..." />
        ) : rooms.length === 0 ? (
          <p className="p-6 text-sm text-[#52525B]">No rooms configured yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EFECE6] text-xs text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Hotel</th>
                  <th className="px-6 py-3 font-medium">Room #</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Rate</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {rooms.map((room) => (
                  <tr key={room.id}>
                    <td className="px-6 py-3">{room.hotelName}</td>
                    <td className="px-6 py-3 font-mono-tabular">{room.roomNumber}</td>
                    <td className="px-6 py-3">{room.categoryName}</td>
                    <td className="px-6 py-3 font-mono-tabular">{formatCurrency(room.pricePerNight)}</td>
                    <td className="px-6 py-3 text-xs font-semibold">{room.active ? 'Active' : 'Inactive'}</td>
                    <td className="px-6 py-3 text-right space-x-2">
                      <button type="button" onClick={() => handleEditRoom(room)} className="text-xs font-semibold text-[#1B263B] hover:underline cursor-pointer">
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteRoom(room.id)} className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer">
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
