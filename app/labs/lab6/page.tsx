// FILE: app/labs/lab6/page.tsx
// PURPOSE: Lab 6 page: database connection status, Mongoose Todo CRUD, and the users API.
// Each section is its own client component that talks to the Node server.
import ServerLinks from "../ServerLinks";
import ConnectionStatus from "./Connection";
import Todos from "./Todos";
import Users from "./Users";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="space-y-6 p-4">
      <h2 className="text-2xl font-bold">Lab 6: MongoDB and Mongoose</h2>
      <div>
        <h4 className="text-lg font-semibold">Node Server</h4>
        <ServerLinks />
      </div>
      <hr />
      <ConnectionStatus />
      <hr />
      <Todos />
      <hr />
      <Users />
    </div>
  );
}
