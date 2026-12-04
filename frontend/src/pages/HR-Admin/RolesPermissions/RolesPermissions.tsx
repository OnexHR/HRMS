
import React from "react";
import RoleStats from "./RoleStats";
import RolesOverview from "./RolesOverview";
import PermissionMatrix from "./PermissionMatrix";
import RoleDetails from "./RoleDetails";
import UserRoles from "./UserRoles";
import RoleQuickActions from "./RoleQuickActions";

const RolesPermissions: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-900">
          Roles & Permissions
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage user roles, access levels, and system permissions.
        </p>
      </div>

      <RoleStats />

      <RolesOverview />

      <PermissionMatrix />

      <RoleDetails />

      <UserRoles />

      <RoleQuickActions />
    </div>
  );
};

export default RolesPermissions;
