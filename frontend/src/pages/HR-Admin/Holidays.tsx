import React, { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, Plus, X } from 'lucide-react'
import AllHolidays from '../EmployeeDashboard/components/AllHolidays'
import HolidayNotice from '../EmployeeDashboard/components/HolidayNotice'
import UpcomingHoliday from '../EmployeeDashboard/components/UpComingHoliday'
import { formatWithWeekday, type Holiday } from '../../lib/holidayUtils'
import {
  DEMO_HOLIDAYS,
  HOLIDAY_UPDATED_EVENT,
  readStoredHolidays,
  saveHolidays,
} from '../../lib/holidayStore'

type HolidayForm = {
  name: string
  date: string
  description: string
}

const EMPTY_FORM: HolidayForm = { name: '', date: '', description: '' }

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong while saving holidays.'

const AdminHolidays: React.FC = () => {
  const [initialState] = useState(() => {
    try {
      return { holidays: readStoredHolidays() ?? DEMO_HOLIDAYS, error: null }
    } catch (loadError) {
      return { holidays: DEMO_HOLIDAYS, error: getErrorMessage(loadError) }
    }
  })
  const [holidays, setHolidays] = useState<Holiday[]>(initialState.holidays)
  const [formOpen, setFormOpen] = useState(false)
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null)
  const [form, setForm] = useState<HolidayForm>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(initialState.error)

  useEffect(() => {
    if (initialState.error) {
      console.error('Could not read saved holidays.', initialState.error)
    }

    const syncStoredHolidays = () => {
      try {
        const stored = readStoredHolidays()
        if (stored) setHolidays(stored)
      } catch (loadError) {
        console.error('Could not read saved holidays.', loadError)
        setError('Saved holiday data could not be read.')
      }
    }

    window.addEventListener(HOLIDAY_UPDATED_EVENT, syncStoredHolidays)
    window.addEventListener('storage', syncStoredHolidays)

    return () => {
      window.removeEventListener(HOLIDAY_UPDATED_EVENT, syncStoredHolidays)
      window.removeEventListener('storage', syncStoredHolidays)
    }
  }, [initialState.error])

  const persist = (next: Holiday[]) => {
    try {
      saveHolidays(next)
      setHolidays(next)
      setError(null)
      return true
    } catch (saveError) {
      console.error('Could not save holiday changes.', saveError)
      setError(getErrorMessage(saveError))
      return false
    }
  }

  const openAddForm = () => {
    setEditingHoliday(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  const openEditForm = (holiday: Holiday) => {
    setEditingHoliday(holiday)
    setForm({
      name: holiday.name,
      date: holiday.date,
      description: holiday.description,
    })
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingHoliday(null)
    setForm(EMPTY_FORM)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = form.name.trim()
    const description = form.description.trim()
    if (!name || !form.date) {
      setError('Holiday name and date are required.')
      return
    }

    const updatedAt = new Date().toISOString()
    const next = editingHoliday
      ? holidays.map((holiday) =>
          holiday.id === editingHoliday.id
            ? { ...holiday, name, date: form.date, description }
            : holiday,
        )
      : [
          ...holidays,
          {
            id: crypto.randomUUID(),
            name,
            date: form.date,
            description,
            cancelled: false,
            added: true,
            noticeAt: updatedAt,
          },
        ]

    if (persist(next)) closeForm()
  }

  const toggleCancellation = (holiday: Holiday) => {
    const action = holiday.cancelled ? 'restore' : 'cancel'
    if (
      !window.confirm(
        `${action === 'cancel' ? 'Cancel' : 'Restore'} ${holiday.name} on ${formatWithWeekday(holiday.date)}?`,
      )
    ) {
      return
    }

    const updatedAt = new Date().toISOString()
    const next = holidays.map((item) =>
      item.id === holiday.id
        ? {
            ...item,
            cancelled: !holiday.cancelled,
            note: holiday.cancelled ? undefined : 'Cancelled by an administrator.',
            noticeAt: updatedAt,
          }
        : item,
    )
    persist(next)
  }

  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <section className="relative flex min-h-[104px] flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <CalendarDays size={25} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
              Holiday Calendar
            </h1>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Add, edit, and manage holiday notices for your employees.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="employee-primary-action relative inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
        >
          <Plus size={18} />
          Add holiday
        </button>
      </section>

      <UpcomingHoliday holidays={holidays} />
      <HolidayNotice holidays={holidays} />
      <AllHolidays holidays={holidays} onEdit={openEditForm} onCancel={toggleCancellation} />

      {formOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="holiday-form-title"
            className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-blue-100 bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="holiday-form-title" className="text-xl font-extrabold text-[#14226B]">
                  {editingHoliday ? 'Edit holiday' : 'Add a holiday'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Changes will also appear on the employee holiday page.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close holiday form"
                onClick={closeForm}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1D4ED8]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-semibold text-[#14226B]">
                Holiday name
                <input
                  autoFocus
                  required
                  maxLength={80}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  className="mt-2 h-11 w-full rounded-xl border border-blue-200 bg-white px-3 text-sm font-normal text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  placeholder="e.g. Diwali"
                />
              </label>

              <label className="block text-sm font-semibold text-[#14226B]">
                Date
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, date: event.target.value }))
                  }
                  className="mt-2 h-11 w-full rounded-xl border border-blue-200 bg-white px-3 text-sm font-normal text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-[#14226B]">
                Description
                <textarea
                  rows={3}
                  maxLength={240}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, description: event.target.value }))
                  }
                  className="mt-2 w-full resize-y rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  placeholder="Optional details for employees"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-blue-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="employee-primary-action rounded-xl px-5 py-2.5 text-sm font-bold"
                >
                  {editingHoliday ? 'Save changes' : 'Add holiday'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default AdminHolidays
