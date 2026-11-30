import type { StoredUser } from '@/commons/types.ts';

const USERS_STORAGE_KEY = 'users';

export function getUsers(): StoredUser[] {
  return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) ?? '[]') as StoredUser[];
}

export function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}
