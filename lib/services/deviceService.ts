/**
 * Device Service for the Telemedicine Admin Dashboard
 * Handles device-related API calls
 */

import { fetchData, postData, updateData } from './apiClient';

export interface GpsCoordinates {
  lat: number;
  lng: number;
}

export interface Device {
  id: string;
  name: string;
  location: string;
  gps: GpsCoordinates;
  status: 'online' | 'offline';
  lastPing: string;
}

/**
 * Fetch all devices
 */
export async function getAllDevices(): Promise<Device[]> {
  return fetchData<Device[]>('/api/devices', 'devices');
}

/**
 * Fetch online devices only
 */
export async function getOnlineDevices(): Promise<Device[]> {
  const devices = await fetchData<Device[]>('/api/devices/online', 'devices');
  return devices.filter(device => device.status === 'online');
}

/**
 * Register a new device
 */
export async function registerDevice(
  name: string,
  location: string,
  gps: GpsCoordinates
): Promise<Device> {
  const newDevice = {
    name,
    location,
    gps,
    status: 'online',
    lastPing: new Date().toISOString()
  };
  
  return postData<Device>('/api/devices/register', newDevice);
}

/**
 * Update device status
 */
export async function updateDeviceStatus(id: string, status: 'online' | 'offline'): Promise<Device> {
  return updateData<Device>(`/api/devices/${id}/status`, { 
    status,
    lastPing: status === 'online' ? new Date().toISOString() : undefined
  });
}

/**
 * Get device by ID
 */
export async function getDeviceById(id: string): Promise<Device | null> {
  const devices = await fetchData<Device[]>('/api/devices', 'devices');
  return devices.find(device => device.id === id) || null;
}

/**
 * Update device location
 */
export async function updateDeviceLocation(
  id: string, 
  location: string, 
  gps: GpsCoordinates
): Promise<Device> {
  return updateData<Device>(`/api/devices/${id}/location`, { location, gps });
}
