import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'


function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
return (
<NavLink
to={to}
className={({ isActive }) => `block rounded px-3 py-2 ${isActive ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
>
{children}
</NavLink>
)
}


export default function Layout({ children }: { children: React.ReactNode }) {
const { user, logout } = useAuth();
return (
<div className="flex h-screen">
{/* Sidebar */}
<aside className="w-64 shrink-0 border-r bg-white p-4">
<Link to="/" className="mb-6 block text-xl font-bold text-blue-700 uppercase">Ordering {user?.role} </Link>
<nav className="space-y-1">
<NavItem to="/">Dashboard</NavItem>
<NavItem to="/orders">Orders</NavItem>
<NavItem to="/tankers">Tankers</NavItem>
<NavItem to="/trips">Trips</NavItem>
<NavItem to="/users">Users</NavItem>
</nav>
</aside>


{/* Main */}
<div className="flex flex-1 flex-col">
<header className="flex items-center justify-between border-b bg-white px-4 py-2">
<div />
<div className="flex items-center gap-3">
<div className="text-sm text-gray-600">
<div className="font-semibold text-gray-800">{user?.full_name || user?.username}</div>
<div className="text-xs">{user?.role}</div>
</div>
<button onClick={logout} className="rounded bg-gray-800 px-3 py-1 text-sm text-white hover:bg-black">Logout</button>
</div>
</header>
<main className="flex-1 overflow-y-auto bg-gray-50 p-6">{children}</main>
</div>
</div>
)
}