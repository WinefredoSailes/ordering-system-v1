import type { User } from '../types/models';


const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY = 'current_user';


export function getApiBase() {
const base = import.meta.env.VITE_API_BASE_URL as string | undefined;
if (!base) throw new Error('VITE_API_BASE_URL is not set');
return base;
}


export function getAccessToken() {
return localStorage.getItem(ACCESS_KEY);
}
export function getRefreshToken() {
return localStorage.getItem(REFRESH_KEY);
}
export function setTokens(access: string, refresh: string) {
localStorage.setItem(ACCESS_KEY, access);
localStorage.setItem(REFRESH_KEY, refresh);
}
export function clearTokens() {
localStorage.removeItem(ACCESS_KEY);
localStorage.removeItem(REFRESH_KEY);
}


export function setUser(user: User | null) {
if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
else localStorage.removeItem(USER_KEY);
}
export function getUser(): User | null {
const raw = localStorage.getItem(USER_KEY);
return raw ? JSON.parse(raw) as User : null;
}


export function logoutAll() {
clearTokens();
setUser(null);
}