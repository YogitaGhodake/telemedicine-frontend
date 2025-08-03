/**
 * Session Service for the Telemedicine Admin Dashboard
 * Handles session-related API calls
 */

import { fetchData, postData, updateData } from './apiClient';

export interface Session {
  id: number;
  doctorId: number;
  deviceId: string;
  patientName: string;
  startTime: string;
  endTime: string | null;
  status: 'active' | 'completed' | 'cancelled';
  symptoms: string;
}

/**
 * Fetch all sessions
 */
export async function getAllSessions(): Promise<Session[]> {
  return fetchData<Session[]>('/api/sessions', 'sessions');
}

/**
 * Fetch active sessions only
 */
export async function getActiveSessions(): Promise<Session[]> {
  const sessions = await fetchData<Session[]>('/api/sessions/active', 'sessions');
  return sessions.filter(session => session.status === 'active');
}

/**
 * Initiate a new session
 */
export async function initiateSession(
  doctorId: number, 
  deviceId: string, 
  patientName: string,
  symptoms: string
): Promise<Session> {
  const newSession = {
    doctorId,
    deviceId,
    patientName,
    symptoms,
    startTime: new Date().toISOString(),
    endTime: null,
    status: 'active'
  };
  
  return postData<Session>('/api/sessions/initiate', newSession);
}

/**
 * End an active session
 */
export async function endSession(sessionId: number): Promise<Session> {
  return updateData<Session>(`/api/sessions/${sessionId}/end`, {
    endTime: new Date().toISOString(),
    status: 'completed'
  });
}

/**
 * Get session by ID
 */
export async function getSessionById(id: number): Promise<Session | null> {
  const sessions = await fetchData<Session[]>('/api/sessions', 'sessions');
  return sessions.find(session => session.id === id) || null;
}

/**
 * Get sessions for a specific doctor
 */
export async function getSessionsByDoctor(doctorId: number): Promise<Session[]> {
  const sessions = await fetchData<Session[]>('/api/sessions', 'sessions');
  return sessions.filter(session => session.doctorId === doctorId);
}

/**
 * Get sessions for a specific device
 */
export async function getSessionsByDevice(deviceId: string): Promise<Session[]> {
  const sessions = await fetchData<Session[]>('/api/sessions', 'sessions');
  return sessions.filter(session => session.deviceId === deviceId);
}
