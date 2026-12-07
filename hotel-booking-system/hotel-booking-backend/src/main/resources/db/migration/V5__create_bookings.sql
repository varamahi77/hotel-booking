CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    booking_reference VARCHAR(32) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL REFERENCES users(id),
    hotel_id BIGINT NOT NULL REFERENCES hotels(id),
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    guests INTEGER NOT NULL CHECK (guests >= 1),
    nights INTEGER NOT NULL CHECK (nights >= 1),
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    taxes NUMERIC(12, 2) NOT NULL CHECK (taxes >= 0),
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
    final_amount NUMERIC(12, 2) NOT NULL CHECK (final_amount >= 0),
    promotion_code VARCHAR(50),
    special_requests TEXT,
    status VARCHAR(30) NOT NULL CHECK (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'FAILED', 'EXPIRED')),
    hold_expires_at TIMESTAMPTZ,
    booking_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_booking_dates CHECK (check_out_date > check_in_date)
);

CREATE TABLE booking_rooms (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    room_id BIGINT NOT NULL REFERENCES rooms(id),
    price_per_night NUMERIC(12, 2) NOT NULL CHECK (price_per_night > 0),
    CONSTRAINT uq_booking_room UNIQUE (booking_id, room_id)
);

CREATE INDEX idx_bookings_customer_id ON bookings (customer_id);
CREATE INDEX idx_bookings_hotel_id ON bookings (hotel_id);
CREATE INDEX idx_bookings_status ON bookings (status);
CREATE INDEX idx_bookings_dates ON bookings (check_in_date, check_out_date);
CREATE INDEX idx_booking_rooms_room_id ON booking_rooms (room_id);
