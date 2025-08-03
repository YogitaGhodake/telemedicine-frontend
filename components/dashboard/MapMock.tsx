"use client";

import React from 'react';
import { Device } from '@/lib/services/deviceService';

interface MapMockProps {
  devices: Device[];
}

export function MapMock({ devices }: MapMockProps) {
  // This is a simplified mock map component
  // In a real application, you would use a library like Leaflet, Google Maps, or Mapbox
  
  return (
    <div className="relative w-full aspect-video bg-muted/20 overflow-hidden rounded-b-lg">
      {/* Map background with grid lines */}
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-6">
        {Array.from({ length: 48 }).map((_, i) => (
          <div key={i} className="border border-muted/30" />
        ))}
      </div>
      
      {/* City names */}
      <div className="absolute text-xs text-muted-foreground font-medium top-4 left-4">New Delhi</div>
      <div className="absolute text-xs text-muted-foreground font-medium bottom-4 right-4">Gurgaon</div>
      <div className="absolute text-xs text-muted-foreground font-medium top-4 right-4">Noida</div>
      <div className="absolute text-xs text-muted-foreground font-medium bottom-4 left-4">Faridabad</div>
      
      {/* Device markers */}
      {devices.map((device) => {
        // Convert GPS coordinates to relative positions within the map container
        // This is a simplified calculation for demonstration
        const left = `${((device.gps.lng - 77.1) / 0.2) * 100}%`;
        const top = `${100 - ((device.gps.lat - 28.5) / 0.3) * 100}%`;
        
        return (
          <div
            key={device.id}
            className="absolute w-3 h-3 rounded-full bg-primary animate-pulse"
            style={{
              left,
              top,
              transform: 'translate(-50%, -50%)',
            }}
            title={`${device.name} - ${device.location}`}
          >
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-background text-xs px-1 py-0.5 rounded whitespace-nowrap shadow-sm border">
              {device.name}
            </span>
            <span className="absolute w-5 h-5 rounded-full border-4 border-primary/30 animate-ping" />
          </div>
        );
      })}
      
      {/* Map attribution */}
      <div className="absolute bottom-1 right-1 text-[10px] text-muted-foreground/50">
        Mock Map (Simulation Only)
      </div>
    </div>
  );
}
