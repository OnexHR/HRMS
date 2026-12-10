import mongoose from 'mongoose'

const complaintAttachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 180 },
    mimeType: {
      type: String,
      enum: ['application/pdf', 'image/jpeg', 'image/png'],
      required: true,
    },
    size: { type: Number, required: true, min: 1, max: 512 * 1024 },
    data: { type: String, required: true },
  },
  { _id: false },
)

const payrollComplaintSchema = new mongoose.Schema(
  {
    organizationId: { type: String, required: true, index: true },
    reporterUserId: { type: String, required: true, index: true },
    reporterRole: { type: String, enum: ['employee', 'manager', 'admin'], required: true },
    employeeCode: { type: String, default: null },
    issueType: {
      type: String,
      enum: ['salary_not_received', 'incorrect_deduction', 'salary_mismatch', 'other'],
      required: true,
    },
    payrollMonth: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    attachment: { type: complaintAttachmentSchema, default: null },
    status: { type: String, enum: ['open', 'in_review', 'resolved'], default: 'open' },
    adminReadAt: { type: Date, default: null },
  },
  { timestamps: true },
)

payrollComplaintSchema.index({ organizationId: 1, createdAt: -1 })

export const PayrollComplaint =
  mongoose.models.PayrollComplaint ??
  mongoose.model('PayrollComplaint', payrollComplaintSchema)
