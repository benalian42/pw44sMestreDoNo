import type { Dispatch, SetStateAction } from 'react';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface NotificationState {
  show: boolean;
  message: string;
  x: number;
  y: number;
}

export type SetNotification = Dispatch<SetStateAction<NotificationState>>;

export interface StoredUser {
  name: string;
  email: string;
  password: string;
}

export interface FormMessage {
  severity: 'success' | 'error';
  text: string;
}
