import express from 'express'
import mongoose from 'mongoose'
import { requireAuth, requireRoles } from '../../../middleware/requireAuth.js'
import { PayrollComplaint } from '../models/PayrollComplaint.js'

const router = express.Router()
const issueTypes = new Set([
  'salary_not_received',
  'incorrect_deduction',
  'salary_mismatch',
  'other',
])
const payrollMonthPattern = /^\d{4}-(0[1-9]|1[0-2])$/
const attachmentTypes = new Set(['application/pdf', 'image/jpeg', 'image/png'])
const maxAttachmentBytes = 512 * 1024

function fail(res, status, code, message) {
  return res.status(status).json({ success: false, error: { code, message } })
}

function validateAttachment(value) {
  if (value === undefined || value === null) return { attachment: null }
  if (typeof value !== 'object' || Array.isArray(value)) {
    return { error: 'Choose a valid attachment.' }
  }

  const { name, mimeType, size, dataUrl } = value
  const safeName =
    typeof name === 'string'
      ? name.replace(/[\\/]/g, '_').trim()
      : ''
  const hasControlCharacters = Array.from(safeName).some((character) => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127
  })
  if (!safeName || safeName.length > 180 || hasControlCharacters) {
    return { error: 'Attachment name must be between 1 and 180 characters.' }
  }
  if (!attachmentTypes.has(mimeType)) {
    return { error: 'Attach a PDF, JPG, or PNG file.' }
  }
  if (!Number.isInteger(size) || size < 1 || size > maxAttachmentBytes) {
    return { error: 'Attachments must be no larger than 512 KB.' }
  }
  if (typeof dataUrl !== 'string') {
    return { error: 'The attachment could not be read.' }
  }

  const match = dataUrl.match(/^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/)
  if (!match || match[1] !== mimeType) {
    return { error: 'The attachment format is invalid.' }
  }
  const encoded = match[2]
  const data = Buffer.from(encoded, 'base64')
  if (
    data.length !== size ||
    data.toString('base64').replace(/=+$/, '') !== encoded.replace(/=+$/, '')
  ) {
    return { error: 'The attachment data is invalid.' }
  }

  const signatureIsValid =
    (mimeType === 'application/pdf' && data.subarray(0, 5).toString('ascii') === '%PDF-') ||
    (mimeType === 'image/png' &&
      data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
    (mimeType === 'image/jpeg' &&
      data.length >= 3 &&
      data[0] === 255 &&
      data[1] === 216 &&
      data[2] === 255)
  if (!signatureIsValid) {
    return { error: 'The file content does not match its format.' }
  }

  return {
    attachment: {
      name: safeName,
      mimeType,
      size,
      data: encoded,
    },
  }
}

function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return fail(
      res,
      503,
      'DATABASE_UNAVAILABLE',
      'Payroll complaint storage is unavailable. Try again later.',
    )
  }
  return next()
}

function complaintView(complaint, viewerRole) {
  return {
    id: String(complaint._id),
    issueType: complaint.issueType,
    payrollMonth: complaint.payrollMonth,
    description: complaint.description,
    reporterRole: complaint.reporterRole,
    employeeCode: complaint.employeeCode,
    ...(complaint.attachment
      ? {
          attachment: {
            name: complaint.attachment.name,
            mimeType: complaint.attachment.mimeType,
            size: complaint.attachment.size,
          },
        }
      : {}),
    status: complaint.status,
    createdAt: complaint.createdAt,
    ...(viewerRole === 'admin' ? { unread: !complaint.adminReadAt } : {}),
  }
}

router.use(requireAuth)

router.post(
  '/',
  requireRoles('employee', 'manager', 'admin'),
  async (req, res) => {
    const { issueType, payrollMonth, description, attachment: attachmentInput } = req.body ?? {}
    if (!issueTypes.has(issueType)) {
      return fail(res, 400, 'INVALID_ISSUE_TYPE', 'Choose a valid payment issue type.')
    }
    if (typeof payrollMonth !== 'string' || !payrollMonthPattern.test(payrollMonth)) {
      return fail(res, 400, 'INVALID_PAYROLL_MONTH', 'Choose a valid payroll month.')
    }
    if (typeof description !== 'string' || !description.trim() || description.trim().length > 2000) {
      return fail(
        res,
        400,
        'INVALID_DESCRIPTION',
        'Describe the payment issue in 1 to 2000 characters.',
      )
    }
    const attachmentResult = validateAttachment(attachmentInput)
    if (attachmentResult.error) {
      return fail(res, 400, 'INVALID_ATTACHMENT', attachmentResult.error)
    }
    if (!req.auth.userId || !req.auth.organizationId) {
      return fail(res, 403, 'REPORTER_REQUIRED', 'Your account is not linked to an organization.')
    }
    if (mongoose.connection.readyState !== 1) {
      return fail(
        res,
        503,
        'DATABASE_UNAVAILABLE',
        'Payroll complaint storage is unavailable. Try again later.',
      )
    }

    try {
      const complaint = await PayrollComplaint.create({
        organizationId: req.auth.organizationId,
        reporterUserId: req.auth.userId,
        reporterRole: req.auth.role,
        employeeCode: req.auth.employeeCode ?? null,
        issueType,
        payrollMonth,
        description: description.trim(),
        attachment: attachmentResult.attachment,
      })
      return res.status(201).json({
        success: true,
        data: { complaint: complaintView(complaint, req.auth.role) },
      })
    } catch (error) {
      console.error('Payroll complaint could not be saved:', error)
      return fail(res, 500, 'COMPLAINT_SAVE_FAILED', 'Could not submit the payment complaint.')
    }
  },
)

router.get('/:complaintId/attachment', requireDatabase, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.complaintId)) {
    return fail(res, 404, 'ATTACHMENT_NOT_FOUND', 'Complaint attachment was not found.')
  }

  try {
    const filter = {
      _id: req.params.complaintId,
      organizationId: req.auth.organizationId,
    }
    if (req.auth.role !== 'admin') filter.reporterUserId = req.auth.userId
    const complaint = await PayrollComplaint.findOne(filter).select('attachment').lean()
    if (!complaint?.attachment) {
      return fail(res, 404, 'ATTACHMENT_NOT_FOUND', 'Complaint attachment was not found.')
    }
    const { name, mimeType, size, data } = complaint.attachment
    return res.json({
      success: true,
      data: {
        attachment: {
          name,
          mimeType,
          size,
          dataUrl: `data:${mimeType};base64,${data}`,
        },
      },
    })
  } catch (error) {
    console.error('Payroll complaint attachment could not be loaded:', error)
    return fail(res, 500, 'ATTACHMENT_LOAD_FAILED', 'Could not load the complaint attachment.')
  }
})

router.get('/notifications', requireDatabase, async (req, res) => {
  try {
    const filter = { organizationId: req.auth.organizationId }
    if (req.auth.role !== 'admin') filter.reporterUserId = req.auth.userId
    const complaints = await PayrollComplaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()
    return res.json({
      success: true,
      data: {
        viewerRole: req.auth.role,
        complaints: complaints.map((complaint) => complaintView(complaint, req.auth.role)),
      },
    })
  } catch (error) {
    console.error('Payroll complaint notifications could not be loaded:', error)
    return fail(res, 500, 'COMPLAINTS_LOAD_FAILED', 'Could not load payment complaints.')
  }
})

router.post(
  '/notifications/read',
  requireRoles('admin'),
  requireDatabase,
  async (req, res) => {
    try {
      const result = await PayrollComplaint.updateMany(
        { organizationId: req.auth.organizationId, adminReadAt: null },
        { $set: { adminReadAt: new Date() } },
      )
      return res.json({
        success: true,
        data: { markedRead: result.modifiedCount },
      })
    } catch (error) {
      console.error('Payroll complaint notifications could not be marked read:', error)
      return fail(res, 500, 'COMPLAINTS_UPDATE_FAILED', 'Could not update payment complaint notifications.')
    }
  },
)

export default router
