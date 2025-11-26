import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { User } from '../types/models';
import { getJSON, login as apiLogin } from '../lib/api'
import { getUser as getStoredUser, setUser as setStoredUser, setTokens, logoutAll } from '../lib/auth'


interface AuthValue {
user: User | null;
loading: boolean;
login: (username: string, password: string) => Promise<void>;
logout: () => void;
}


const AuthCtx = createContext<AuthValue | undefined>(undefined);


export function AuthProvider({ children }: { children: React.ReactNode }) {
const [user, setUser] = useState<User | null>(getStoredUser());
const [loading, setLoading] = useState<boolean>(true);


useEffect(() => {
async function bootstrap() {
try {
const me = await getJSON<User>('/api/accounts/user/');
setUser(me);
setStoredUser(me);
} catch (_) {
// not logged in or token invalid
} finally {
setLoading(false);
}
}
bootstrap();
}, []);


const value = useMemo<AuthValue>(() => ({
user,
loading,
async login(username: string, password: string) {
setLoading(true);
try {
const tokens = await apiLogin(username, password);
setTokens(tokens.access, tokens.refresh);
const me = await getJSON<User>('/api/accounts/user/');
setUser(me);
setStoredUser(me);
} finally {
setLoading(false);
}
},
logout() {
logoutAll();
setUser(null);
window.location.href = '/login';
}
}), [user, loading]);


return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}


export function useAuth() {
const ctx = useContext(AuthCtx);
if (!ctx) throw new Error('useAuth must be used within AuthProvider');
return ctx;
}