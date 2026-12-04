import { toDayString, type Holiday } from './holidayUtils'

const STORAGE_KEY = 'hrms.holidays'
export const HOLIDAY_UPDATED_EVENT = 'hrms:holidays-updated'

export const DEMO_HOLIDAYS: Holiday[] = [
  {
    id: 'diwali-2026',
    name: 'Diwali',
    date: '2026-11-08',
    description: 'Festival of Lights',
    cancelled: false,
    added: false,
  },
  {
    id: 'christmas-2026',
    name: 'Christmas Day',
    date: '2026-12-25',
    description: 'National holiday',
    cancelled: false,
    added: false,
  },
  {
    id: 'new-year-2027',
    name: "New Year's Day",
    date: '2027-01-01',
    description: 'National holiday',
    cancelled: false,
    added: false,
  },
  {
    id: 'republic-day-2027',
    name: 'Republic Day',
    date: '2027-01-26',
    description: 'National holiday',
    cancelled: false,
    added: false,
  },
  {
    id: 'independence-day-2026',
    name: 'Independence Day',
    date: '2026-08-15',
    description: 'National holiday',
    cancelled: false,
    added: false,
  },
  {
    id: 'gandhi-jayanti-2026',
    name: 'Gandhi Jayanti',
    date: '2026-10-02',
    description: 'National holiday',
    cancelled: false,
    added: false,
  },
]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const normalizeHoliday = (value: unknown): Holiday | null => {
  if (!isRecord(value)) return null

  const rawName = value.name ?? value.title
  const rawDate = value.date ?? value.holidayDate ?? value.startDate
  const date = typeof rawDate === 'string' ? toDayString(rawDate) : null
  if (typeof rawName !== 'string' || !rawName.trim() || !date) return null

  const status = String(value.status ?? value.state ?? '').toLowerCase()
  const name = rawName.trim()
  const rawDescription = value.description ?? value.type
  const rawNote = value.note ?? value.reason ?? value.message
  const rawNoticeAt = value.cancelledAt ?? value.addedAt ?? value.updatedAt ?? value.createdAt

  return {
    id: String(value._id ?? value.id ?? `${name}-${date}`),
    name,
    date,
    description: typeof rawDescription === 'string' ? rawDescription : '',
    cancelled: value.isCancelled === true || value.cancelled === true || /cancel/.test(status),
    added:
      value.isAdded === true ||
      value.isExtra === true ||
      value.added === true ||
      status === 'added' ||
      status === 'extra',
    note: typeof rawNote === 'string' ? rawNote : undefined,
    noticeAt: typeof rawNoticeAt === 'string' ? rawNoticeAt : null,
  }
}

export const readStoredHolidays = (): Holiday[] | null => {
  if (typeof window === 'undefined') return null
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === null) return null

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed)) {
    throw new Error('Saved holiday data is invalid.')
  }

  const holidays: Holiday[] = []
  for (const value of parsed) {
    const holiday = normalizeHoliday(value)
    if (!holiday) throw new Error('Saved holiday data contains an invalid entry.')
    holidays.push(holiday)
  }
  return holidays
}

export const saveHolidays = (holidays: Holiday[]) => {
  if (typeof window === 'undefined') {
    throw new Error('Holiday changes can only be saved in a browser.')
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(holidays))
  window.dispatchEvent(new Event(HOLIDAY_UPDATED_EVENT))
}
