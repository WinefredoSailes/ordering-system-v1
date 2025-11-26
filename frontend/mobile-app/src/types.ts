// src/types.ts

export type Order = {
  id: number;
  fuel_type: string;
  quantity: number;
  status: string; // e.g. "paid", "awaiting_verification", etc.
  delivery_status: string; // e.g. "delivered", "undelivered"
  order_date: string;
  delivery_date?: string;
  payment_proof?: string;
  delivery_proof?: string;
  tanker?: {
    id: number;
    name: string;
  };
  compartment?: {
    id: number;
    compartment_number: number;
  };
};

export type OrderPayload = {
  tanker_id: number;
  compartment_id: number;
  fuel_type: string;
  quantity: number;
};
