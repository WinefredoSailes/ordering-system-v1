import { getApiBase, getAccessToken, getRefreshToken, setTokens, logoutAll } from '../lib/auth'

// Remove incorrect usage of 'data' and misplaced code.
// If you need a function to refresh access token, define it properly below.
async function refreshAccessToken(): Promise<string | null> {
	const refresh = getRefreshToken();
	if (!refresh) return null;
	const res = await fetch(`${getApiBase()}/api/token/refresh/`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ refresh })
	});
	if (!res.ok) return null;
	const data = await res.json();
	setTokens(data.access, refresh);
	return data.access as string;
}


export async function apiFetch(input: string, init: RequestInit = {}, retry = true): Promise<Response> {
const headers = new Headers(init.headers || {});
headers.set('Accept', 'application/json');
if (!(init.body instanceof FormData)) headers.set('Content-Type', headers.get('Content-Type') || 'application/json');
const token = getAccessToken();
if (token) headers.set('Authorization', `Bearer ${token}`);


const res = await fetch(`${getApiBase()}${input}`, { ...init, headers });


if (res.status === 401 && retry) {
const newAccess = await refreshAccessToken();
if (newAccess) {
const retryHeaders = new Headers(init.headers || {});
retryHeaders.set('Accept', 'application/json');
if (!(init.body instanceof FormData)) retryHeaders.set('Content-Type', retryHeaders.get('Content-Type') || 'application/json');
retryHeaders.set('Authorization', `Bearer ${newAccess}`);
return fetch(`${getApiBase()}${input}`, { ...init, headers: retryHeaders });
} else {
logoutAll();
}
}


return res;
}


export async function getJSON<T>(path: string): Promise<T> {
const res = await apiFetch(path, { method: 'GET' });
if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
return res.json() as Promise<T>;
}


export async function postJSON<T>(path: string, body: any): Promise<T> {
const res = await apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
return res.json() as Promise<T>;
}


export async function login(username: string, password: string) {
const res = await fetch(`${getApiBase()}/api/token/`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ username, password })
});
if (!res.ok) throw new Error('Invalid credentials');
return res.json() as Promise<{ access: string; refresh: string }>;
}