export interface ProductCard {
  id?: string;
  image: string;
  name: string;
  price: number;
  oldPrice?: number;
  rating: number;
  isNew?: boolean;
  isHot?: boolean;
  discount?: number; // porcentaje
  offerEndsIn?: string; // formato '00D 00:00:00'
} 