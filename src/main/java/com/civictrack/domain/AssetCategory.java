package com.civictrack.domain;

public enum AssetCategory {
    ROAD("Roads", "/images/cat-road.jpg"),
    STREETLIGHT("Streetlights", "/images/cat-streetlight.jpg"),
    WATER_TANK("Public water tanks", "/images/cat-utility.jpg"),
    DRAINAGE("Drainage", "/images/cat-utility.jpg"),
    PARK("Public parks", "/images/cat-park.jpg"),
    BUS_STOP("Bus stops", "/images/cat-transit.jpg"),
    PUBLIC_TOILET("Public toilets", "/images/cat-civic.jpg"),
    GARBAGE_BIN("Garbage bins", "/images/cat-civic.jpg"),
    OTHER("Other", "/images/hero-civic-urban.jpg");

    private final String label;
    private final String imagePath;

    AssetCategory(String label, String imagePath) {
        this.label = label;
        this.imagePath = imagePath;
    }

    public String getLabel() { return label; }
    public String getImagePath() { return imagePath; }
}
