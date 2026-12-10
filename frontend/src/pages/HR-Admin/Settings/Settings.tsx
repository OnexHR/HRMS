import React from 'react'
import { Settings as SettingsIcon } from 'lucide-react'

import GeneralSettings from './GeneralSettings'
import OrganizationDetails from './OrganizationDetails'
import SystemPreferences from './SystemPreferences'
import SecuritySettings from './SecuritySettings'
import TwoFactorSettings from './TwoFactorSettings'
import Integrations from './Integrations'
import AppearanceSettings from './AppearanceSettings'
import DataManagement from './DataManagement'
import ChangePasswordSettings from './ChangePasswordSettings'

const Settings: React.FC = () => {
  return (
    <div>
      <div className="admin-page-banner mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <SettingsIcon className="text-blue-600" size={27} />
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your organization and HRMS preferences.
        </p>
      </div>

      <div className="space-y-5">
        <ChangePasswordSettings />
        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <OrganizationDetails />
          <GeneralSettings />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <SystemPreferences />
          <SecuritySettings />
        </div>
        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
          <DataManagement />
          <div className="flex h-full flex-col gap-5">
            <TwoFactorSettings />
            <div className="flex-1">
              <AppearanceSettings compact />
            </div>
          </div>
        </div>
        <Integrations />
      </div>
    </div>
  )
}

export default Settings
