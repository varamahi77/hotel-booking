package com.hotelbooking.dto.response;

import java.math.BigDecimal;

public class RoomResponse {

    private Long id;
    private Long hotelId;
    private String hotelName;
    private Long categoryId;
    private String categoryName;
    private String roomNumber;
    private String description;
    private BigDecimal pricePerNight;
    private Integer maxGuests;
    private Integer bedCount;
    private String roomAmenities;
    private String imageUrl;
    private boolean active;
    private boolean availableForDates = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getHotelId() { return hotelId; }
    public void setHotelId(Long hotelId) { this.hotelId = hotelId; }

    public String getHotelName() { return hotelName; }
    public void setHotelName(String hotelName) { this.hotelName = hotelName; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPricePerNight() { return pricePerNight; }
    public void setPricePerNight(BigDecimal pricePerNight) { this.pricePerNight = pricePerNight; }

    public Integer getMaxGuests() { return maxGuests; }
    public void setMaxGuests(Integer maxGuests) { this.maxGuests = maxGuests; }

    public Integer getBedCount() { return bedCount; }
    public void setBedCount(Integer bedCount) { this.bedCount = bedCount; }

    public String getRoomAmenities() { return roomAmenities; }
    public void setRoomAmenities(String roomAmenities) { this.roomAmenities = roomAmenities; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public boolean isAvailableForDates() { return availableForDates; }
    public void setAvailableForDates(boolean availableForDates) { this.availableForDates = availableForDates; }
}
