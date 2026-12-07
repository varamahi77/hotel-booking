export interface Amenity {
  id: number;
  name: string;
  description?: string;
  iconName?: string;
}

export interface Hotel {
  id: number;
  name: string;
  description: string;
  location: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  contactNumber: string;
  email: string;
  starRating: number;
  checkInTime: string;
  checkOutTime: string;
  active: boolean;
  imageUrls: string[];
  amenities: Amenity[];
  startingPrice?: number | null;
  availableRoomCount?: number | null;
  createdAt?: string;
}

export interface HotelRequest {
  name: string;
  description: string;
  location: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  contactNumber: string;
  email: string;
  starRating: number;
  checkInTime: string;
  checkOutTime: string;
  active: boolean;
  imageUrls: string[];
  amenityIds: number[];
}

export interface HotelSearchParams {
  location?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  amenityIds?: number[];
  minRating?: number;
  page?: number;
  size?: number;
}
