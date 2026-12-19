import bcrypt from 'bcrypt'
import express from 'express'
import { stat } from 'node:fs/promises'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import path from 'node:path'
import { env } from '../../../config/env.js'
import { OrganizationRegistration } from '../../organization-registration/models/OrganizationRegistration.js'
import { registrationUploadDirectory } from '../../organization-registration/registrationUploadDirectory.js'
import { requireSystemAdmin } from '../middleware/requireSystemAdmin.js'

const router = express.Router()
const dummyPasswordHash = await bcrypt.hash('invalid-system-admin-password', 10)
const demoSystemAdminPasswordHash =
  env.nodeEnv !== 'production' && env.demoSystemAdminPassword
    ? await bcrypt.hash(env.demoSystemAdminPassword, 10)
    : null
const systemAdminAccount =
  env.systemAdminEmail && env.systemAdminPasswordHash
    ? { email: env.systemAdminEmail.trim().toLowerCase(), passwordHash: env.systemAdminPasswordHash }
    : env.demoSystemAdminId && demoSystemAdminPasswordHash
      ? { email: env.demoSystemAdminId.trim().toLowerCase(), passwordHash: demoSystemAdminPasswordHash }
      : null

function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      error: { code: 'DATABASE_UNAVAILABLE', message: 'Platform data is unavailable because the database is not connected.' },
    })
  }
  return next()
}

router.post('/login', async (req, res) => {
  const { identifier, password } = req.body ?? {}
  if (typeof identifier !== 'string' || typeof password !== 'string' || !identifier.trim() || !password) {
    return res.status(400).json({
      success: false,
      error: { message: 'Email and password are required.' },
    })
  }

  if (
    !systemAdminAccount ||
    !env.jwtSecret ||
    env.jwtSecret.length < 32
  ) {
    return res.status(503).json({
      success: false,
      error: { code: 'SYSTEM_ADMIN_NOT_CONFIGURED', message: 'System Admin sign-in is not configured by the platform operator.' },
    })
  }

  const emailMatches =
    identifier.trim().toLowerCase() === systemAdminAccount.email
  const passwordMatches = await bcrypt.compare(
    password,
    emailMatches ? systemAdminAccount.passwordHash : dummyPasswordHash,
  )
  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid email or password.' },
    })
  }

  const accessToken = jwt.sign(
    { role: 'SYSTEM_ADMIN', scope: 'platform' },
    env.jwtSecret,
    { subject: systemAdminAccount.email, expiresIn: env.jwtExpiresIn },
  )

  return res.json({
    success: true,
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.jwtExpiresIn,
      user: { email: systemAdminAccount.email, role: 'SYSTEM_ADMIN' },
    },
  })
})

router.use(requireSystemAdmin)

router.get('/overview', requireDatabase, async (_req, res) => {
  const [total, pending, approved, rejected, registrationsOverTime, recentRequests] = await Promise.all([
    OrganizationRegistration.countDocuments(),
    OrganizationRegistration.countDocuments({ registrationStatus: { $in: ['Pending Verification', 'Under Review'] } }),
    OrganizationRegistration.countDocuments({ registrationStatus: 'Approved' }),
    OrganizationRegistration.countDocuments({ registrationStatus: 'Rejected' }),
    OrganizationRegistration.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
      { $sort: { _id: 1 } },
    ]),
    OrganizationRegistration.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('registrationId organizationName industry registrationStatus createdAt authorizedRepresentative.fullName'),
  ])

  return res.json({
    success: true,
    data: {
      organizationRequests: { total, pending, approved, rejected },
      registrationsOverTime,
      recentRequests,
      unavailableMetrics: ['activeOrganizations', 'users', 'activityLogs'],
    },
  })
})

router.get('/organization-requests', requireDatabase, async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10))
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : ''
  const from = typeof req.query.from === 'string' ? req.query.from : ''
  const to = typeof req.query.to === 'string' ? req.query.to : ''
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest'
  const filter = {}

  const parseDate = (value, endOfDay = false) => {
    if (!value) return null
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
    const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`)
    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date
  }
  const fromDate = parseDate(from)
  const toDate = parseDate(to, true)
  if (
    fromDate === undefined ||
    toDate === undefined ||
    (fromDate && toDate && fromDate > toDate) ||
    !['newest', 'oldest'].includes(sort)
  ) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid organization request date range or sort order.' },
    })
  }

  if (status && !['Draft', 'Pending Verification', 'Under Review', 'Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid organization request status filter.' },
    })
  }
  if (status) {
    filter.registrationStatus = status
  }
  if (fromDate || toDate) {
    filter.createdAt = {
      ...(fromDate ? { $gte: fromDate } : {}),
      ...(toDate ? { $lte: toDate } : {}),
    }
  }
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = [
      { organizationName: { $regex: escapedSearch, $options: 'i' } },
      { registrationId: { $regex: escapedSearch, $options: 'i' } },
      { officialEmail: { $regex: escapedSearch, $options: 'i' } },
    ]
  }

  const [items, total] = await Promise.all([
    OrganizationRegistration.find(filter)
      .sort({ createdAt: sort === 'oldest' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('registrationId organizationName organizationType industry officialEmail website contactNumber registrationNumber taxIdentificationNumber registeredAddress city state country postalCode branches registrationStatus createdAt authorizedRepresentative declarationAccepted companyLogo.fieldName companyLogo.originalName companyLogo.mimeType companyLogo.size documents.fieldName documents.originalName documents.mimeType documents.size'),
    OrganizationRegistration.countDocuments(filter),
  ])

  return res.json({
    success: true,
    data: { items, page, limit, total, pages: Math.ceil(total / limit) },
  })
})

router.get('/organization-requests/:registrationId/documents/:fieldName', requireDatabase, async (req, res, next) => {
  try {
    const registration = await OrganizationRegistration.findOne({
      registrationId: req.params.registrationId,
    }).select('companyLogo.fieldName companyLogo.originalName companyLogo.storedName companyLogo.mimeType companyLogo.size documents.fieldName documents.originalName documents.storedName documents.mimeType documents.size')

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: { code: 'REGISTRATION_NOT_FOUND', message: 'This registration request was not found.' },
      })
    }

    const files = [
      ...(registration.documents ?? []),
      ...(registration.companyLogo ? [registration.companyLogo] : []),
    ]
    const file = files.find((item) => item.fieldName === req.params.fieldName)
    if (!file || !['application/pdf', 'image/png', 'image/jpeg'].includes(file.mimeType)) {
      return res.status(404).json({
        success: false,
        error: { code: 'DOCUMENT_NOT_FOUND', message: 'This uploaded document is not available.' },
      })
    }

    const storedName = file.storedName
    if (
      typeof storedName !== 'string'
      || !storedName
      || storedName === '.'
      || storedName === '..'
      || storedName.includes('/')
      || storedName.includes('\\')
    ) {
      return res.status(404).json({
        success: false,
        error: { code: 'DOCUMENT_NOT_FOUND', message: 'This uploaded document is not available.' },
      })
    }

    const filePath = path.join(registrationUploadDirectory, storedName)
    try {
      const fileInfo = await stat(filePath)
      if (!fileInfo.isFile()) {
        return res.status(404).json({
          success: false,
          error: { code: 'DOCUMENT_NOT_FOUND', message: 'This uploaded document is not available.' },
        })
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        return res.status(404).json({
          success: false,
          error: { code: 'DOCUMENT_NOT_FOUND', message: 'This uploaded document is not available.' },
        })
      }
      throw error
    }

    const safeOriginalName = file.originalName.replace(/[\r\n"]/g, '_').replace(/[^\x20-\x7E]/g, '_')
    res.set({
      'Cache-Control': 'private, no-store',
      'Content-Disposition': `inline; filename="${safeOriginalName}"`,
      'Content-Type': file.mimeType,
      'X-Content-Type-Options': 'nosniff',
    })
    return res.sendFile(filePath, (error) => {
      if (error) next(error)
    })
  } catch (error) {
    return next(error)
  }
})

export default router
