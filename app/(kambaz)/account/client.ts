// FILE: app/(kambaz)/account/client.ts
// PURPOSE: Every HTTP call about users and accounts. Screens call these functions and
//          never build URLs themselves.
// WHO CALLS IT: signin, signup, profile, Session.tsx, account/users, people Details, labs/lab6/Users.tsx.
// DATA FLOW: React screen -> THIS FILE -> Express route (/api/users...) -> DAO -> model -> MongoDB
import axios from "axios";

// withCredentials: true sends the session cookie (connect.sid) with the request, so the
// server knows who is signed in. Plain axios would look anonymous to Express.
const axiosWithCredentials = axios.create({ withCredentials: true });
// NEXT_PUBLIC_HTTP_SERVER comes from .env.development locally and .env.production on Vercel.
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const USERS_API = `${HTTP_SERVER}/api/users`;

// Shape of a user as the server sends it (password is never included).
export type User = {
  _id: string;
  username: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  dob?: string;
  role?: string;
  loginId?: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
};

// ---------- session ----------
// Signs in. Output: the user, or throws (axios error) on 401.
export const signin = async (credentials: { username: string; password: string }) => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signin`, credentials);
  return response.data;
};
// Creates an account and signs it in. Throws with a 400 if the username is taken.
export const signup = async (user: { username: string; password: string; role: string }) => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signup`, user);
  return response.data;
};
// The signed-in user for this browser, or throws with a 401 if nobody is signed in.
export const profile = async () => {
  const response = await axiosWithCredentials.get(`${USERS_API}/profile`);
  return response.data;
};
export const signout = async () => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signout`);
  return response.data;
};

// ---------- users CRUD ----------
// All users. Input: none. Output: User[].
export const findAllUsers = async () => {
  const response = await axiosWithCredentials.get(USERS_API);
  return response.data;
};
// Users with one role. encodeURIComponent keeps odd characters from breaking the URL.
export const findUsersByRole = async (role: string) => {
  const response = await axiosWithCredentials.get(`${USERS_API}?role=${encodeURIComponent(role)}`);
  return response.data;
};
// Users whose first or last name contains `name` (case-insensitive, done on the server).
export const findUsersByPartialName = async (name: string) => {
  const response = await axiosWithCredentials.get(`${USERS_API}?name=${encodeURIComponent(name)}`);
  return response.data;
};
export const findUserById = async (id: string) => {
  const response = await axiosWithCredentials.get(`${USERS_API}/${id}`);
  return response.data;
};
// Creates a user (ADMIN Users screen, Lab 6). Output: the saved user with its new _id.
export const createUser = async (user: Partial<User>) => {
  const response = await axiosWithCredentials.post(USERS_API, user);
  return response.data;
};
// Saves changes. Output: the updated user read back from MongoDB.
export const updateUser = async (user: Partial<User> & { _id: string }) => {
  const response = await axiosWithCredentials.put(`${USERS_API}/${user._id}`, user);
  return response.data;
};
export const deleteUser = async (userId: string) => {
  const response = await axiosWithCredentials.delete(`${USERS_API}/${userId}`);
  return response.data;
};
