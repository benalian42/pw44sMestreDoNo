import type { Dispatch, SetStateAction } from 'react';

export interface IUserRegister {
    displayName: string;
    username: string;
    password: string;
    email: string;
}

export interface IResponse {
    status?: number;
    success?: boolean;
    message?: string;
    data?: object
}

export interface IUserLogin {
    username: string;
    password: string;
}

export interface Authorities {
  authority: string;
}

export interface AuthenticatedUser {
  displayName: string;
  username: string;
  authorities: Authorities[];
}

export interface AuthenticationResponse {
  token: string;
  user: AuthenticatedUser;
}

export  interface  ICategory {
    id?:  number;
    name:  string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: ICategory;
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
