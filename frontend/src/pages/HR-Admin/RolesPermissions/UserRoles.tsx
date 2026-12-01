
import React, { useState } from "react";
import { Users, Search, Pencil, MoreVertical } from "lucide-react";

const initialUsers = [
  {
    id: "EMP001",
    name: "Aarav Sharma",
    email: "aarav@technova.com",
    department: "Engineering",
    role: "Manager",
    status: "Active",
  },
  {
    id: "EMP002",
    name: "Priya Gupta",
    email: "priya@technova.com",
    department: "HR",
    role: "HR Manager",
    status: "Active",
  },
  {
    id: "EMP003",
    name: "Rahul Verma",
    email: "rahul@technova.com",
    department: "Marketing",
    role: "Employee",
    status: "Active",
  },
  {
    id: "EMP004",
    name: "Sneha Kapoor",
    email: "sneha@technova.com",
    department: "Finance",
    role: "Finance",
    status: "Active",
  },
  {
    id: "EMP005",
    name: "Karan Patel",
    email: "karan@technova.com",
    department: "Engineering",
    role: "Employee",
    status: "Inactive",
  },
];

const UserRoles: React.FC = () => {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState(initialUsers);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.department} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const updateRole = (id: string, role: string) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === id ? { ...user, role } : user
      )
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            User Roles
          </h2>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search users..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-700">
              <th className="px-3 py-3 font-semibold">User</th>
              <th className="px-3 py-3 font-semibold">Department</th>
              <th className="px-3 py-3 font-semibold">Role</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-b border-slate-100">
                <td className="px-3 py-3">
                  <p className="font-semibold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </td>

                <td className="px-3 py-3 text-slate-600">
                  {user.department}
                </td>

                <td className="px-3 py-3">
                  <select
                    value={user.role}
                    onChange={(event) =>
                      updateRole(user.id, event.target.value)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option>Super Admin</option>
                    <option>HR Manager</option>
                    <option>Manager</option>
                    <option>Employee</option>
                    <option>Finance</option>
                    <option>Guest</option>
                  </select>
                </td>

                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      user.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {user.status}
                  </span>
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      aria-label={`Edit role for ${user.name}`}
                      className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      aria-label={`More options for ${user.name}`}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserRoles;
