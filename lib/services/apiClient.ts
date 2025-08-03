/**
 * API Client for the Telemedicine Admin Dashboard
 * Handles data fetching with MOCK_MODE toggle
 */

import axios from 'axios';

// Toggle between mock data and real API
// Use localStorage to persist the mock mode setting
export const getMockMode = (): boolean => {
  if (typeof window === 'undefined') return true; // Default to true on server-side
  
  const storedValue = localStorage.getItem('MOCK_MODE');
  return storedValue === null ? true : storedValue === 'true';
};

export const setMockMode = (value: boolean): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('MOCK_MODE', value.toString());
  }
};

// Initial value
export const MOCK_MODE = true;

// API Base URL management
export const getApiBaseUrl = (): string => {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.telemedicine-example.com';
  }
  
  const storedValue = localStorage.getItem('API_BASE_URL');
  return storedValue || process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.telemedicine-example.com';
};

export const setApiBaseUrl = (url: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('API_BASE_URL', url);
  }
};

/**
 * Fetch data from either mock files or real API
 * @param endpoint - API endpoint path
 * @param mockFile - Mock file name without extension
 */
export async function fetchData<T>(endpoint: string, mockFile: string): Promise<T> {
  if (getMockMode()) {
    // In mock mode, fetch from local JSON files
    const response = await fetch(`/mock/${mockFile}.json`);
    if (!response.ok) {
      throw new Error(`Failed to fetch mock data: ${response.statusText}`);
    }
    return response.json() as Promise<T>;
  } else {
    // In real API mode, use axios to call the API
    const response = await axios.get<T>(`${getApiBaseUrl()}${endpoint}`);
    return response.data;
  }
}

/**
 * Post data to either mock (simulated) or real API
 * @param endpoint - API endpoint path
 * @param data - Data to post
 */
export async function postData<T>(endpoint: string, data: any): Promise<T> {
  if (getMockMode()) {
    // Simulate a successful POST request
    console.log(`Mock POST to ${endpoint}:`, data);
    return { success: true } as unknown as T;
  } else {
    // In real API mode, use axios to call the API
    const response = await axios.post<T>(`${getApiBaseUrl()}${endpoint}`, data);
    return response.data;
  }
}

/**
 * Update data via either mock (simulated) or real API
 * @param endpoint - API endpoint path
 * @param data - Data to update
 */
export async function updateData<T>(endpoint: string, data: any): Promise<T> {
  if (getMockMode()) {
    // Simulate a successful PATCH request
    console.log(`Mock PATCH to ${endpoint}:`, data);
    return { success: true, ...data } as unknown as T;
  } else {
    // In real API mode, use axios to call the API
    const response = await axios.patch<T>(`${getApiBaseUrl()}${endpoint}`, data);
    return response.data;
  }
}

/**
 * Delete data via either mock (simulated) or real API
 * @param endpoint - API endpoint path
 */
export async function deleteData<T>(endpoint: string): Promise<T> {
  if (getMockMode()) {
    // Simulate a successful DELETE request
    console.log(`Mock DELETE to ${endpoint}`);
    return { success: true } as unknown as T;
  } else {
    // In real API mode, use axios to call the API
    const response = await axios.delete<T>(`${getApiBaseUrl()}${endpoint}`);
    return response.data;
  }
}
