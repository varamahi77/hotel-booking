import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from '../components/common/ProtectedRoute';

import { Home } from '../pages/public/Home';
import { HotelSearch } from '../pages/public/HotelSearch';
import { HotelDetails } from '../pages/public/HotelDetails';
import { Login } from '../pages/public/Login';
import { Register } from '../pages/public/Register';

import { CustomerDashboard } from '../pages/customer/CustomerDashboard';
import { MyBookings } from '../pages/customer/MyBookings';
import { BookingDetails } from '../pages/customer/BookingDetails';
import { Checkout } from '../pages/customer/Checkout';
import { PaymentPage } from '../pages/customer/Payment';
import { Profile } from '../pages/customer/Profile';

import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ManageHotels } from '../pages/admin/ManageHotels';
import { ManageRooms } from '../pages/admin/ManageRooms';
import { ManageAmenities } from '../pages/admin/ManageAmenities';
import { ManageBookings } from '../pages/admin/ManageBookings';
import { ManageCustomers } from '../pages/admin/ManageCustomers';
import { ManagePromotions } from '../pages/admin/ManagePromotions';

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<HotelSearch />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route
          path="/customer"
          element={
            <ProtectedRoute allowedRole="CUSTOMER">
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="bookings/:id" element={<BookingDetails />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="payment/:bookingId" element={<PaymentPage />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="hotels" element={<ManageHotels />} />
          <Route path="rooms" element={<ManageRooms />} />
          <Route path="amenities" element={<ManageAmenities />} />
          <Route path="bookings" element={<ManageBookings />} />
          <Route path="customers" element={<ManageCustomers />} />
          <Route path="promotions" element={<ManagePromotions />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
