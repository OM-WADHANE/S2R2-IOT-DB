// types/index.ts — Shared TypeScript interfaces

export interface RawMaterial {
  id:          number;
  name:        string;
  category:    string;
  description: string;
  quantity:    number;
  unit:        string;
  supplier:    string;
  location:    string;
  minStock:    number;
  price:       number;
  status:      "active" | "low" | "out";
  lastUpdated: string;
}

export interface FinishedProduct {
  id:       number;
  name:     string;
  qty:      number;
  unit:     string;
  category: string;
  status:   "ACTIVE" | "HOLD";
}

export interface Client {
  id:          number;
  clientName:  string;
  companyName: string;
  phone:       string;
  email:       string;
  address:     string;
  gstNo:       string;
  status:      "ACTIVE" | "INACTIVE";
  createdAt:   string;
}

export interface DashboardStats {
  raw_materials:     { total_items: number;    low_stock_count: number; out_of_stock: number };
  finished_products: { total_products: number; ready_stock: number };
  clients:           { total_clients: number;  new_this_month: number };
  low_stock_alerts:  { id: number; name: string; quantity: number; unit: string; min_stock: number }[];
  recent_activity:   { module: string; label: string; action: string; event_time: string }[];
  stock_movement:    { labels: string[]; values: number[] };
}
