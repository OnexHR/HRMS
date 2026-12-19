import 'dotenv/config'

const port = Number(process.env.PORT ?? 4000)

const demoAccounts = [
  {
    id: process.env.DEMO_ADMIN_ID ?? '',
    password: process.env.DEMO_ADMIN_PASSWORD ?? '',
    role: 'admin',
    name: process.env.DEMO_ADMIN_NAME ?? process.env.ADMIN_NAME ?? '',
    designation: 'HR Admin',
  },
  {
    id: process.env.DEMO_MANAGER_ID ?? '',
    password: process.env.DEMO_MANAGER_PASSWORD ?? '',
    role: 'manager',
    employeeCode: process.env.DEMO_MANAGER_CODE || 'EMP003',
    name: process.env.DEMO_MANAGER_NAME ?? '',
    designation: process.env.DEMO_MANAGER_DESIGNATION ?? 'Manager',
  },
  {
    id: process.env.DEMO_EMPLOYEE_ID ?? '',
    password: process.env.DEMO_EMPLOYEE_PASSWORD ?? '',
    role: 'employee',
    employeeCode: process.env.DEMO_EMPLOYEE_CODE || 'EMP001',
    name: process.env.DEMO_EMPLOYEE_NAME ?? '',
    designation: process.env.DEMO_EMPLOYEE_DESIGNATION ?? 'Employee',
  },
]

const organizationAccountId =
  process.env.DEMO_ORGANIZATION_ID || process.env.DEMO_ORGANIZATIONADMIN_ID || ''
const organizationAccountPassword =
  process.env.DEMO_ORGANIZATION_PASSWORD || process.env.DEMO_ORGANIZATIONADMIN_PASSWORD || ''

if (organizationAccountId && organizationAccountPassword) {
  demoAccounts.push({
    id: organizationAccountId,
    password: organizationAccountPassword,
    role: 'organization',
    name:
      process.env.DEMO_ORGANIZATION_NAME ||
      process.env.DEMO_ORGANIZATIONADMIN_NAME ||
      process.env.ORGANIZATION_NAME ||
      'Organization',
    designation:
      process.env.DEMO_ORGANIZATION_DESIGNATION ||
      process.env.DEMO_ORGANIZATIONADMIN_DESIGNATION ||
      'Organization Admin',
  })
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.isFinite(port) ? port : 4000,
  mongodbUri: process.env.MONGODB_URI ?? '',
  otpProvider: process.env.OTP_PROVIDER ?? '',
  jwtSecret: process.env.JWT_SECRET ?? '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? process.env.EMPLOYEE_JWT_EXPIRES_IN ?? '1h',
  organizationId:
    process.env.ORGANIZATION_ID || process.env.ORGANIZATION_SLUG || 'demo-organization',
  demoAccounts,
  systemAdminEmail: process.env.SYSTEM_ADMIN_EMAIL ?? '',
  systemAdminPasswordHash: process.env.SYSTEM_ADMIN_PASSWORD_HASH ?? '',
  demoSystemAdminId: process.env.DEMO_SYSTEMADMIN_ID ?? '',
  demoSystemAdminPassword: process.env.DEMO_SYSTEMADMIN_PASSWORD ?? '',
  demoAuthEnabled:
    process.env.NODE_ENV !== 'production' &&
    demoAccounts.every(({ id, password }) => id && password) &&
    new Set(demoAccounts.map(({ id }) => id.toLowerCase())).size === demoAccounts.length &&
    (process.env.JWT_SECRET ?? '').length >= 32,
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
}
