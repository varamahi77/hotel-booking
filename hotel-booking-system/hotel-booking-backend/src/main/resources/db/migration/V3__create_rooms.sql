CREATE TABLE room_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rooms (
    id BIGSERIAL PRIMARY KEY,
    hotel_id BIGINT NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES room_categories(id),
    room_number VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    price_per_night NUMERIC(12, 2) NOT NULL CHECK (price_per_night > 0),
    max_guests INTEGER NOT NULL CHECK (max_guests >= 1),
    bed_count INTEGER NOT NULL CHECK (bed_count >= 1),
    room_amenities TEXT,
    image_url VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hotel_room_number UNIQUE (hotel_id, room_number)
);

CREATE INDEX idx_rooms_hotel_id ON rooms (hotel_id);
CREATE INDEX idx_rooms_category_id ON rooms (category_id);
CREATE INDEX idx_rooms_price ON rooms (price_per_night);
CREATE INDEX idx_rooms_active ON rooms (active);
