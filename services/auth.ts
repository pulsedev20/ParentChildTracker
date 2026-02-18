export type UserRole = 'parent' | 'child';

export type User = {
  id: string;
  email: string;
  password: string;
  role: UserRole;
};

const usersSeed: User[] = require('@/data/users.json');

let users: User[] = Array.isArray(usersSeed) ? [...usersSeed] : [];
let currentUser: User | null = null;

export type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: string };

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function signup(email: string, password: string, role: UserRole): AuthResult {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !password) {
    return { ok: false, error: 'Email and password are required.' };
  }

  const existing = users.find((u) => u.email === normalizedEmail);
  if (existing) {
    return { ok: false, error: 'An account already exists for this email.' };
  }

  const newUser: User = {
    id: `${Date.now()}`,
    email: normalizedEmail,
    password,
    role,
  };

  users = [...users, newUser];
  currentUser = newUser;

  return { ok: true, user: newUser };
}

export function login(email: string, password: string): AuthResult {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !password) {
    return { ok: false, error: 'Email and password are required.' };
  }

  const user = users.find((u) => u.email === normalizedEmail && u.password === password);
  if (!user) {
    return { ok: false, error: 'Invalid email or password.' };
  }

  currentUser = user;
  return { ok: true, user };
}

export function logout() {
  currentUser = null;
}

export function getCurrentUser(): User | null {
  return currentUser;
}

