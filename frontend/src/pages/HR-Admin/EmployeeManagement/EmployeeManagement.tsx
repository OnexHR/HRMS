import React, { useState } from 'react'
import EmployeeStats from './EmployeeStats'
import EmployeeDirectory from './EmployeeDirectory'
import DepartmentWiseEmployees from './DepartmentWiseEmployees'
import AddEmployeeModal from './AddEmployeeModal'
import StatCardPanel from '../../../components/StatCardPanel'

const EmployeeManagement: React.FC = () => {
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false)
  const [createdMessage, setCreatedMessage] = useState('')

  return (
    <>
      <div className="text-gray-800">
        {createdMessage && (
          <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {createdMessage}
          </p>
        )}
        <div className="admin-page-banner mb-6 flex items-center justify-between">
          <div>
            <p className="mb-2 text-sm text-gray-500">Dashboard / Employee Management</p>

            <h1 className="text-2xl font-bold text-blue-950">Employee Management</h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your organization's workforce efficiently.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreatedMessage('')
              setIsAddEmployeeOpen(true)
            }}
            className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            + Add Employee
          </button>
        </div>

        <StatCardPanel className="mb-6">
          <EmployeeStats />
        </StatCardPanel>

        <section className="mb-6">
          <EmployeeDirectory />
        </section>

        <section className="mb-6">
          <DepartmentWiseEmployees />
        </section>
      </div>

      {isAddEmployeeOpen && (
        <AddEmployeeModal
          onClose={() => setIsAddEmployeeOpen(false)}
          onCreated={() => setCreatedMessage('Employee created successfully.')}
        />
      )}
    </>
  )
}

export default EmployeeManagement
