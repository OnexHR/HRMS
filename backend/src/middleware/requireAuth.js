import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const validRoles = new Set(['admin', 'manager', 'employee'])

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    error: { code: 'UNAUTHORIZED', message: 'A valid sign-in token is required.' },
  })
}

export function requireAuth(req, res, next) {
  const authorization = req.get('authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(authorization)
  if (!match || !env.jwtSecret) return unauthorized(res)

  try {
    const claims = jwt.verify(match[1], env.jwtSecret)
    if (typeof claims !== 'object' || !validRoles.has(claims.role)) return unauthorized(res)

    const demoAccount =
      env.nodeEnv !== 'production'
        ? env.demoAccounts.find((account) => account.id === claims.sub)
        : undefined
    const organizationId =
      typeof claims.organizationId === 'string'
        ? claims.organizationId
        : env.nodeEnv !== 'production'
          ? env.organizationId
          : undefined
    const employeeCode =
      typeof claims.employeeCode === 'string'
        ? claims.employeeCode
        : demoAccount?.employeeCode

    if (!organizationId) {
      return res.status(403).json({
        success: false,
        error: { code: 'ORGANIZATION_REQUIRED', message: 'This account is not linked to an organization.' },
      })
    }

    req.auth = {
      userId: claims.sub,
      role: claims.role,
      organizationId,
      employeeCode,
    }
    return next()
  } catch {
    return unauthorized(res)
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have permission to access this resource.' },
      })
    }
    return next()
  }
}
