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

export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'BOLETO';

// o que o checkout envia (preço e frete NÃO são enviados: o servidor calcula)
export interface IOrderRequest {
  addressId: number;
  paymentMethod: PaymentMethod;
  items: { productId: number; quantity: number }[];
}

// o que o servidor devolve
export interface IOrder {
  id: number;
  data: string;
  addressId: number;
  paymentMethod: PaymentMethod;
  shipping: number;
  subtotal: number;
  total: number;
  items: { productId: number; productName: string; price: number; quantity: number }[];
}

export interface IAddress {
  id?: number;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface IApiError
{
  message: string;
  validationErrors?: Record<string,string>;
}