export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED' | 'FAILED' | 'EXPIRED';
export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface BookedRoomItem {
  roomId: number;
  roomNumber: string;
  categoryName: string;
  pricePerNight: number;
}

export interface Payment {
  id: number;
  bookingId: number;
  bookingReference: string;
  transactionReference: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  simulatedLast4?: string;
  failureReason?: string;
  paymentDate: string;
  simulated: boolean;
}

export interface Booking {
  id: number;
  bookingReference: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  hotelId: number;
  hotelName: string;
  hotelLocation: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  nights: number;
  subtotal: number;
  taxes: number;
  discountAmount: number;
  finalAmount: number;
  promotionCode?: string;
  specialRequests?: string;
  status: BookingStatus;
  holdExpiresAt?: string;
  bookingDate: string;
  rooms: BookedRoomItem[];
  latestPayment?: Payment | null;
}

export interface BookingRequest {
  hotelId: number;
  roomIds: number[];
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  promotionCode?: string;
  specialRequests?: string;
}

export interface PaymentRequest {
  bookingId: number;
  paymentMethod: PaymentMethod;
  simulatedLast4?: string;
  simulateSuccess: boolean;
  failureReason?: string;
}

export interface Promotion {
  id: number;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minBookingAmount: number;
  maxDiscount?: number | null;
  startDate: string;
  endDate: string;
  active: boolean;
  maxUses?: number | null;
  usedCount: number;
}

export interface PromotionRequest {
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minBookingAmount: number;
  maxDiscount?: number | null;
  startDate: string;
  endDate: string;
  active: boolean;
  maxUses?: number | null;
}

export interface AdminDashboardStats {
  totalHotels: number;
  totalRooms: number;
  totalCustomers: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalPromotions: number;
}
