"use client";
// FILE: app/labs/lab6/Todos.tsx
// PURPOSE: Lab 6 demo: create, read (with a completed filter), update, and delete todos that
//          are stored in MongoDB through a Mongoose model.
// DATA FLOW: Todos -> lab6/client.ts -> /lab6/todos -> TodoModel -> MongoDB "todos"
import { useEffect, useState } from "react";
import * as client from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("");
  // undefined = all todos, true = completed only, false = not completed only.
  const [filter, setFilter] = useState<boolean | undefined>(undefined);

  // Asks the server for the todos matching the current filter.
  const fetchTodos = async (completed: boolean | undefined) => {
    setFilter(completed);
    setTodos(await client.findTodos(completed));
  };
  useEffect(() => {
    const load = async () => {
      setTodos(await client.findTodos());
    };
    load();
  }, []);

  // DEMO NOTE: to start new todos as completed, send completed: true here.
  const createTodo = async () => {
    const todo = await client.createTodo({ title: title.trim() || "New Todo", completed: false });
    setTodos([...todos, todo]);
    setTitle("");
  };
  // Flips completed on the server, then refetches so the filter still applies.
  const toggleCompleted = async (todo: client.Todo) => {
    await client.updateTodo({ ...todo, completed: !todo.completed });
    await fetchTodos(filter);
  };
  const removeTodo = async (todoId: string) => {
    await client.deleteTodo(todoId);
    setTodos(todos.filter((t) => t._id !== todoId));
  };

  return (
    <div id="wd-lab6-todos">
      <h3 className="text-xl font-semibold">Todos with Mongoose</h3>
      <div className="my-2 flex flex-wrap gap-2">
        <button type="button" id="wd-find-all-todos" onClick={() => fetchTodos(undefined)} className="rounded bg-neutral-200 px-3 py-1.5">
          Find all
        </button>
        <button type="button" id="wd-find-completed-todos" onClick={() => fetchTodos(true)} className="rounded bg-neutral-200 px-3 py-1.5">
          Find completed
        </button>
        <button type="button" id="wd-find-open-todos" onClick={() => fetchTodos(false)} className="rounded bg-neutral-200 px-3 py-1.5">
          Find not completed
        </button>
      </div>
      <div className="my-2 flex gap-2">
        <input
          id="wd-todo-title"
          placeholder="New todo title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5"
        />
        <button type="button" id="wd-create-todo" onClick={createTodo} className="rounded bg-blue-600 px-3 py-1.5 text-white">
          Create
        </button>
      </div>
      <ul id="wd-todos" className="max-w-md">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 border-b py-1">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleCompleted(todo)}
              aria-label={`Mark ${todo.title} completed`}
            />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            <button type="button" onClick={() => removeTodo(todo._id)} className="ms-auto rounded bg-red-600 px-2 py-0.5 text-sm text-white">
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
