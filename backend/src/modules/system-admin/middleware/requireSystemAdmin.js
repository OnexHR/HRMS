import jwt from 'jsonwebtoken'
import { env } from '../../../config/env.js'

export function requireSystemAdmin(req, res, next) {
  const authorization = req.get('authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(authorization)
  if (!match || !env.jwtSecret) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'A System Admin sign-in is required.' },
    })
  }

  try {
    const claims = jwt.verify(match[1], env.jwtSecret)
    if (
      typeof claims !== 'object' ||
      claims.role !== 'SYSTEM_ADMIN' ||
      claims.scope !== 'platform'
    ) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'System Admin access is required.' },
      })
    }

    req.systemAdmin = { userId: claims.sub, role: claims.role }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'The System Admin session is invalid or expired.' },
    })
  }
}
