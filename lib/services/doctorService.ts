/**
 * Doctor Service for the Telemedicine Admin Dashboard
 * Handles doctor-related API calls
 */

import { fetchData, updateData, postData, deleteData } from './apiClient';

export interface Doctor {
  id: number;
  name: string;
  online: boolean;
  specialty: string;
  patients: number;
  rating: number;
  image: string;
}

/**
 * Fetch all doctors
 */
export async function getAllDoctors(): Promise<Doctor[]> {
  return fetchData<Doctor[]>('/api/doctors', 'doctors');
}

/**
 * Fetch online doctors only
 */
export async function getOnlineDoctors(): Promise<Doctor[]> {
  const doctors = await fetchData<Doctor[]>('/api/doctors/online', 'doctors');
  return doctors.filter(doctor => doctor.online);
}

/**
 * Update doctor availability status
 */
export async function updateDoctorAvailability(id: number, online: boolean): Promise<Doctor> {
  return updateData<Doctor>(`/api/doctors/${id}/availability`, { online });
}

/**
 * Get doctor by ID
 */
export async function getDoctorById(id: number): Promise<Doctor | null> {
  const doctors = await fetchData<Doctor[]>('/api/doctors', 'doctors');
  return doctors.find(doctor => doctor.id === id) || null;
}
