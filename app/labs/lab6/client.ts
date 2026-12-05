// FILE: app/labs/lab6/client.ts
// PURPOSE: HTTP calls for the Lab 6 demos: the database status check and the Todo CRUD routes.
// WHO CALLS IT: Connection.tsx and Todos.tsx (Users.tsx reuses the Kambaz account client).
// DATA FLOW: Lab 6 component -> THIS FILE -> Express /lab6/... -> Todo model -> MongoDB "todos"
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;

export type Status = {
  mongo: boolean;
  readyState: number;
  databaseConnectionStringSet: boolean;
  database?: string;
  note?: string;
};
export type Todo = { _id: string; title: string; description?: string; completed: boolean };

// GET /lab6/status: is the server connected to MongoDB?
export const fetchStatus = async (): Promise<Status> => {
  const response = await axios.get(`${HTTP_SERVER}/lab6/status`);
  return response.data;
};
// GET /lab6/todos, optionally ?completed=true|false.
export const findTodos = async (completed?: boolean): Promise<Todo[]> => {
  const url = completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const response = await axios.get(url);
  return response.data;
};
// POST /lab6/todos. Output: the saved todo with its new _id.
export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const response = await axios.post(TODOS_API, todo);
  return response.data;
};
// PUT /lab6/todos/:id. Output: the updated todo read back from MongoDB.
export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const response = await axios.put(`${TODOS_API}/${todo._id}`, todo);
  return response.data;
};
// DELETE /lab6/todos/:id.
export const deleteTodo = async (todoId: string) => {
  const response = await axios.delete(`${TODOS_API}/${todoId}`);
  return response.data;
};
