import mongoose from 'mongoose'
import { ATTENDANCE_STATUSES } from '@hrms/shared'

const sessionSchema = new mongoose.Schema(
  {
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, default: null },
  },
  { _id: false },
)

const breakSchema = new mongoose.Schema(
  {
    start: { type: Date, required: true },
    end: { type: Date, default: null },
  },
  { _id: false },
)

const attendanceRecordSchema = new mongoose.Schema(
  {
    organizationId: { type: String, required: true, index: true },
    employeeCode: { type: String, required: true, trim: true },
    personRole: { type: String, enum: ['employee', 'manager'], required: true },
    date: { type: String, required: true },
    status: { type: String, enum: ATTENDANCE_STATUSES, default: 'absent' },
    checkIn: { type: Date, default: null },
    checkOut: { type: Date, default: null },
    sessions: { type: [sessionSchema], default: [] },
    breaks: { type: [breakSchema], default: [] },
    breakMinutes: { type: Number, default: 0 },
    workingMinutes: { type: Number, default: 0 },
    overtimeMinutes: { type: Number, default: 0 },
    manualOverride: { type: Boolean, default: false },
    manualOvertime: { type: Boolean, default: null },
    manualUpdatedAt: { type: Date, default: null },
    manualNotificationReadAt: { type: Date, default: null },
    markedBy: { type: String, default: null },
    note: { type: String, maxlength: 200, default: '' },
  },
  { timestamps: true },
)

attendanceRecordSchema.index(
  { organizationId: 1, personRole: 1, employeeCode: 1, date: 1 },
  { unique: true },
)

export const AttendanceRecord =
  mongoose.models.AttendanceRecord ?? mongoose.model('AttendanceRecord', attendanceRecordSchema)
