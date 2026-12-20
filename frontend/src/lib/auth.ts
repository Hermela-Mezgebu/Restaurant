import { apiFetch } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'diner' | 'staff' | 'admin';
}

interface LoginResponse {
  success?: boolean;
  message?: string;
  data: {
    access_token: string;
    token_type?: string;
    expires_in?: number;
    user: User;
  };
}

export const login = async (
  email: string,
  password: string
) => {
  const response = await apiFetch<LoginResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  const token = response.data.access_token;
  const user = response.data.user;

  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('dineet-auth-change'));
  }

  return user;
};

export const register = async (
  name: string,
  email: string,
  password: string,
  role: string
) => {
  const response = await apiFetch(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        role,
      }),
    }
  );

  return response;
};

export const logout = async () => {
  try {
    await apiFetch('/auth/logout', {
      method: 'POST',
    });
  } catch (error) {
    // Even if the server rejects the token,
    // we still want to log the user out locally.
    console.error('Logout request failed:', error);
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('dineet-auth-change'));
    }
  }
};

export const getToken = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem('token');
};

export const getUser = (): User | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const user = localStorage.getItem('user');

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user) as User;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
};

export const isAuthenticated = () => {
  return !!getToken();
};

export const isAdmin = () => {
  const user = getUser();

  return user?.role === 'admin';
};

export const isStaff = () => {
  const user = getUser();

  return user?.role === 'staff' || user?.role === 'admin';
};