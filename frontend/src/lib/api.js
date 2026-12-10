import { supabase } from './supabase';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export const apiFetch = async (endpoint, options = {}) => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  if (!session?.access_token) {
    throw new Error('Silakan login terlebih dahulu');
  }

  const url = `${API_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  const text = await response.text();
  let result = null;

  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(
      `Server tidak mengembalikan JSON (${response.status}) dari ${url}. Periksa VITE_API_URL dan path route backend.`
    );
  }

  if (!response.ok) {
    throw new Error(result?.message || 'Terjadi kesalahan pada server');
  }

  return result;
};