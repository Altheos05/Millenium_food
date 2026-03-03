export interface User {
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
  role_id: number;
}

export interface Role {
  id: number;
  role_name: 'Client' | 'Restaurateur' | 'Admin';
}

export interface Dish {
  id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
}

export interface TableRestaurant {
  id: number;
  table_number: string;
  capacity: number;
  pos_x: number;
  pos_y: number;
  status: 'Disponible' | 'Occupée' | 'Réservée';
}

export interface Order {
  id: number;
  user_id: number;
  total_price: number;
  delivery_address: string;
  geo_coordinates: string;
  status: 'En attente' | 'Acceptée' | 'En préparation' | 'En livraison' | 'Livrée' | 'Annulée';
  created_at: string;
}

export interface Reservation {
  id: number;
  user_id: number;
  table_id: number;
  reservation_date: string;
  time_slot: string;
  status: 'En attente' | 'Confirmée' | 'Annulée';
}
