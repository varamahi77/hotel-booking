export interface RoomCategory {
  id: number;
  name: string;
  description?: string;
}

export interface Room {
  id: number;
  hotelId: number;
  hotelName?: string;
  categoryId: number;
  categoryName: string;
  roomNumber: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedCount: number;
  roomAmenities?: string;
  imageUrl?: string;
  active: boolean;
  availableForDates: boolean;
}

export interface RoomRequest {
  hotelId: number;
  categoryId: number;
  roomNumber: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedCount: number;
  roomAmenities?: string;
  imageUrl?: string;
  active: boolean;
}
