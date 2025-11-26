export type Role = 'admin' | 'cashier' | 'driver' | 'customer';


export interface User {
id: number;
username: string;
email: string;
role: Role;
assigned_route?: string | null;
full_name?: string | null;
business_name?: string | null;
business_address?: string | null;
contact_number?: string | null;
bio?: string | null;
profile_picture?: string | null;
}


export interface Tanker {
id: number;
name: string;
driver: number | string | null;
compartment_count: number;
}


export interface Compartment {
id: number;
tanker: number;
compartment_number: number;
capacity: number;
current_filled: number;
fuel_type: string;
is_reserved: boolean;
is_paid: boolean;
is_approved: boolean;
is_delivered: boolean;
is_cancelled: boolean;
is_full: boolean;
is_locked: boolean;
}


export interface Order {
is_delivery_approved: any;
is_payment_approved: any;
id: number;
customer: User | null; // may be null depending on permissions
tanker: Tanker | null;
compartment: Compartment | null;
fuel_type: string;
quantity: number;
status: string;
delivery_status: string;
payment_proof: string | null;
locked: boolean;
order_date: string;
delivery_date: string | null;
}


export interface Trip {
// Unknown exact schema; keep generic fields to render safely
id: number;
[key: string]: any;
}