package com.hotelbooking.dto.response;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.List;

public class HotelResponse {

    private Long id;
    private String name;
    private String description;
    private String location;
    private String address;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String contactNumber;
    private String email;
    private Integer starRating;
    private LocalTime checkInTime;
    private LocalTime checkOutTime;
    private boolean active;
    private List<String> imageUrls;
    private List<AmenitySummary> amenities;
    private BigDecimal startingPrice;
    private Integer availableRoomCount;
    private OffsetDateTime createdAt;

    public static class AmenitySummary {
        private Long id;
        private String name;
        private String description;
        private String iconName;

        public AmenitySummary() {}

        public AmenitySummary(Long id, String name, String description, String iconName) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.iconName = iconName;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getIconName() { return iconName; }
        public void setIconName(String iconName) { this.iconName = iconName; }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getStarRating() { return starRating; }
    public void setStarRating(Integer starRating) { this.starRating = starRating; }

    public LocalTime getCheckInTime() { return checkInTime; }
    public void setCheckInTime(LocalTime checkInTime) { this.checkInTime = checkInTime; }

    public LocalTime getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(LocalTime checkOutTime) { this.checkOutTime = checkOutTime; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }

    public List<AmenitySummary> getAmenities() { return amenities; }
    public void setAmenities(List<AmenitySummary> amenities) { this.amenities = amenities; }

    public BigDecimal getStartingPrice() { return startingPrice; }
    public void setStartingPrice(BigDecimal startingPrice) { this.startingPrice = startingPrice; }

    public Integer getAvailableRoomCount() { return availableRoomCount; }
    public void setAvailableRoomCount(Integer availableRoomCount) { this.availableRoomCount = availableRoomCount; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
