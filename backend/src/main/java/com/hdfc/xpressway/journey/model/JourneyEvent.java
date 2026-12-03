package com.hdfc.xpressway.journey.model;

import java.time.Instant;

public class JourneyEvent {
    private String eventType;
    private String description;
    private Instant timestamp;
    private String actor;

    public JourneyEvent() {}

    public JourneyEvent(String eventType, String description, String actor) {
        this.eventType = eventType;
        this.description = description;
        this.actor = actor;
        this.timestamp = Instant.now();
    }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }
}
