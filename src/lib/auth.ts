import { AANYA } from "./data";
import type { User } from "./types";

/**
 * Stand-in for the auth backend. Every call is async with a short delay, so
 * swapping a body for a `fetch` is the only change needed to go live.
 * New accounts are kept in this browser only; passwords are stored as a hash.
 */

/** Demo account from the design. */
export const DEMO = {
  email: AANYA.contact,
  password: "Aanya@123",
  phone: "+91 98765 43210",
  otp: "482916",
};

type Account = { user: User; passwordHash?: string };
const KEY = "creators-app:accounts";

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readAccounts(): Record<string, Account> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

const normalise = (contact: string) => contact.replace(/\s/g, "").toLowerCase();
const isDemo = (contact: string) => [DEMO.email, DEMO.phone].some((c) => normalise(c) === normalise(contact));

/** Looks up who a contact belongs to; `null` means it is a new person. */
export async function findUser(contact: string): Promise<User | null> {
  await wait();
  if (isDemo(contact)) return AANYA;
  return readAccounts()[normalise(contact)]?.user ?? null;
}

export async function checkPassword(email: string, password: string) {
  await wait();
  if (isDemo(email)) return password === DEMO.password;
  return readAccounts()[normalise(email)]?.passwordHash === (await hash(password));
}

export async function checkOtp(code: string) {
  await wait();
  return code === DEMO.otp;
}

export async function isUsernameTaken(username: string) {
  await wait(300);
  const name = username.toLowerCase();
  return (
    name === AANYA.username || Object.values(readAccounts()).some((account) => account.user.username === name)
  );
}

export async function createAccount(user: User, password?: string) {
  const accounts = readAccounts();
  accounts[normalise(user.contact)] = {
    user: { ...user, isNew: false },
    passwordHash: password ? await hash(password) : undefined,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(accounts));
  } catch {
    // Storage full or blocked: the account still works for this visit.
  }
}

/* Validation rules, worded the way the design words its errors. */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
export const isStrongPassword = (value: string) =>
  value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value) && /[^a-z\d\s]/i.test(value);

/** Formats as "+91 98765 43210" while typing. */
export function formatPhone(value: string) {
  // Someone typing the country code themselves: leave it alone until it is complete.
  const start = value.trim();
  if (["+", "+9", "+91"].includes(start)) return start;

  let digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+") || digits.length > 10) digits = digits.replace(/^91/, "");
  digits = digits.slice(0, 10);
  if (!digits) return "";
  return `+91 ${digits.slice(0, 5)}${digits.length > 5 ? ` ${digits.slice(5)}` : ""}`;
}
export const isPhone = (value: string) => value.replace(/\D/g, "").length === 12;

export function suggestUsernames(first: string, last: string, username: string) {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const f = clean(first) || clean(username);
  const l = clean(last) || "official";
  return [`${f}.${l}`, `${f}_${l[0]}`, `its${f}`];
}
