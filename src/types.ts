export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'yiyecek' | 'icecek';
  subCategory: string;
  description: string;
  emoji: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Table {
  id: number;
  orders: CartItem[];
  status: 'bos' | 'dolu';
  lastUpdated?: string;
}

export interface OrderHistoryItem {
  id: string;
  tableId: number;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  timestamp: string;
  paymentMethod: 'Nakit' | 'Kredi Kartı';
}
