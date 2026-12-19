import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import jwt from 'jsonwebtoken'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test-only-jwt-secret-with-at-least-32-characters'
process.env.JWT_EXPIRES_IN = '1h'
process.env.DEMO_ADMIN_ID = 'admin.test'
process.env.DEMO_ADMIN_PASSWORD = 'admin-test-password'
process.env.DEMO_MANAGER_ID = 'manager.test'
process.env.DEMO_MANAGER_PASSWORD = 'manager-test-password'
process.env.DEMO_EMPLOYEE_ID = 'employee.test'
process.env.DEMO_EMPLOYEE_PASSWORD = 'employee-test-password'
process.env.ORGANIZATION_ID = 'test-organization'
process.env.DEMO_EMPLOYEE_CODE = 'EMP001'
process.env.DEMO_SYSTEMADMIN_ID = 'owner@example.test'
process.env.DEMO_SYSTEMADMIN_PASSWORD = 'platform-owner-password'

const { app } = await import('../src/app.js')

let server
let apiBase
let apiRoot

before(async () => {
  server = app.listen(0)
  await once(server, 'listening')
  apiRoot = `http://127.0.0.1:${server.address().port}/api/v1`
  apiBase = `${apiRoot}/auth/login`
})

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
})

test('demo accounts sign in with their assigned roles', async () => {
  const accounts = [
    { identifier: 'admin.test', password: 'admin-test-password', role: 'admin' },
    { identifier: 'manager.test', password: 'manager-test-password', role: 'manager' },
    { identifier: 'employee.test', password: 'employee-test-password', role: 'employee' },
  ]

  for (const account of accounts) {
    const response = await fetch(apiBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(account),
    })
    const result = await response.json()

    assert.equal(response.status, 200)
    assert.equal(result.data.user.role, account.role)
    assert.equal(result.data.user.id, account.identifier)
    assert.equal(jwt.verify(result.data.accessToken, process.env.JWT_SECRET).role, account.role)
    if (account.role === 'employee') {
      const claims = jwt.verify(result.data.accessToken, process.env.JWT_SECRET)
      assert.equal(claims.organizationId, 'test-organization')
      assert.equal(claims.employeeCode, 'EMP001')
    }
  }
})

test('attendance endpoints require authentication and enforce admin access', async () => {
  const anonymousResponse = await fetch(`${apiRoot}/attendance/admin/records?date=2026-12-02`)
  assert.equal(anonymousResponse.status, 401)

  const employeeToken = jwt.sign(
    { role: 'employee', organizationId: 'test-organization', employeeCode: 'EMP001' },
    process.env.JWT_SECRET,
    { subject: 'employee.test' },
  )
  const employeeResponse = await fetch(`${apiRoot}/attendance/admin/records?date=2026-12-02`, {
    headers: { Authorization: `Bearer ${employeeToken}` },
  })
  assert.equal(employeeResponse.status, 403)

  const adminToken = jwt.sign(
    { role: 'admin', organizationId: 'test-organization' },
    process.env.JWT_SECRET,
    { subject: 'admin.test' },
  )
  const adminResponse = await fetch(`${apiRoot}/attendance/admin/records?date=2026-12-02`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  })
  assert.equal(adminResponse.status, 503)
  assert.equal((await adminResponse.json()).error.code, 'DATABASE_UNAVAILABLE')
})

test('invalid demo credentials are rejected without identifying the account', async () => {
  const response = await fetch(apiBase, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin.test', password: 'incorrect' }),
  })
  const result = await response.json()

  assert.equal(response.status, 401)
  assert.equal(result.error.message, 'Invalid identifier or password.')
})

test('System Admin authentication is separate from organization admin access', async () => {
  const loginResponse = await fetch(`${apiRoot}/system-admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'owner@example.test', password: 'platform-owner-password' }),
  })
  assert.equal(loginResponse.status, 200)
  const loginResult = await loginResponse.json()
  const platformClaims = jwt.verify(loginResult.data.accessToken, process.env.JWT_SECRET)
  assert.equal(platformClaims.role, 'SYSTEM_ADMIN')
  assert.equal(platformClaims.scope, 'platform')
  assert.equal('organizationId' in platformClaims, false)

  const wrongPasswordResponse = await fetch(`${apiRoot}/system-admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'owner@example.test', password: 'wrong-password' }),
  })
  assert.equal(wrongPasswordResponse.status, 401)

  const organizationAdminToken = jwt.sign(
    { role: 'admin', organizationId: 'test-organization' },
    process.env.JWT_SECRET,
    { subject: 'admin.test' },
  )
  const deniedResponse = await fetch(`${apiRoot}/system-admin/overview`, {
    headers: { Authorization: `Bearer ${organizationAdminToken}` },
  })
  assert.equal(deniedResponse.status, 403)

  const unscopedSystemAdminToken = jwt.sign(
    { role: 'SYSTEM_ADMIN' },
    process.env.JWT_SECRET,
    { subject: 'owner@example.test' },
  )
  const deniedUnscopedResponse = await fetch(`${apiRoot}/system-admin/overview`, {
    headers: { Authorization: `Bearer ${unscopedSystemAdminToken}` },
  })
  assert.equal(deniedUnscopedResponse.status, 403)

  const unavailableDataResponse = await fetch(`${apiRoot}/system-admin/overview`, {
    headers: { Authorization: `Bearer ${loginResult.data.accessToken}` },
  })
  assert.equal(unavailableDataResponse.status, 503)
  assert.equal((await unavailableDataResponse.json()).error.code, 'DATABASE_UNAVAILABLE')
})

test('CORS preflight allows local Vite origins on alternate ports', async () => {
  const response = await fetch(apiBase, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5174',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  })

  assert.equal(response.status, 204)
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5174')
  assert.match(response.headers.get('access-control-allow-methods') ?? '', /POST/)
})

test('CORS preflight does not allow arbitrary origins', async () => {
  const response = await fetch(apiBase, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://example.invalid',
      'Access-Control-Request-Method': 'POST',
    },
  })

  assert.equal(response.headers.get('access-control-allow-origin'), null)
})
