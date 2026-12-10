import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import jwt from 'jsonwebtoken'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test-only-jwt-secret-with-at-least-32-characters'
process.env.ORGANIZATION_ID = 'payroll-complaint-test-organization'

const { app } = await import('../src/app.js')

let server
let apiRoot

before(async () => {
  server = app.listen(0)
  await once(server, 'listening')
  apiRoot = `http://127.0.0.1:${server.address().port}/api/v1/payroll-complaints`
})

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
})

function token(role) {
  return jwt.sign(
    {
      role,
      organizationId: process.env.ORGANIZATION_ID,
      ...(role === 'employee' || role === 'manager' ? { employeeCode: `${role.toUpperCase()}001` } : {}),
    },
    process.env.JWT_SECRET,
    { subject: `${role}.complaint-test` },
  )
}

test('payroll complaint submission requires authentication', async () => {
  const response = await fetch(apiRoot, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      issueType: 'salary_not_received',
      payrollMonth: '2026-12',
      description: 'December salary was not received.',
    }),
  })

  assert.equal(response.status, 401)
})

test('payroll complaint submission validates issue and month before storage', async () => {
  const response = await fetch(apiRoot, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token('employee')}`,
    },
    body: JSON.stringify({
      issueType: 'unknown',
      payrollMonth: '2026-13',
      description: 'Please review this payment issue.',
    }),
  })
  const result = await response.json()

  assert.equal(response.status, 400)
  assert.equal(result.error.code, 'INVALID_ISSUE_TYPE')
})

test('employees and managers can submit complaints, but storage failure is explicit', async () => {
  for (const role of ['employee', 'manager']) {
    const response = await fetch(apiRoot, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token(role)}`,
      },
      body: JSON.stringify({
        issueType: 'incorrect_deduction',
        payrollMonth: '2026-12',
        description: 'The deduction does not match my payslip.',
      }),
    })
    const result = await response.json()

    assert.equal(response.status, 503)
    assert.equal(result.error.code, 'DATABASE_UNAVAILABLE')
  }
})

test('payroll complaint attachments are validated before storage', async () => {
  const validAttachmentResponse = await fetch(apiRoot, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token('employee')}`,
    },
    body: JSON.stringify({
      issueType: 'incorrect_deduction',
      payrollMonth: '2026-12',
      description: 'Please verify the deduction.',
      attachment: {
        name: 'payslip.pdf',
        mimeType: 'application/pdf',
        size: 8,
        dataUrl: 'data:application/pdf;base64,JVBERi0xLjQ=',
      },
    }),
  })
  const validAttachmentResult = await validAttachmentResponse.json()
  assert.equal(validAttachmentResponse.status, 503)
  assert.equal(validAttachmentResult.error.code, 'DATABASE_UNAVAILABLE')

  const invalidAttachmentResponse = await fetch(apiRoot, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token('employee')}`,
    },
    body: JSON.stringify({
      issueType: 'incorrect_deduction',
      payrollMonth: '2026-12',
      description: 'Please verify the deduction.',
      attachment: {
        name: 'payslip.pdf',
        mimeType: 'application/pdf',
        size: 5,
        dataUrl: 'data:application/pdf;base64,aGVsbG8=',
      },
    }),
  })
  const invalidAttachmentResult = await invalidAttachmentResponse.json()
  assert.equal(invalidAttachmentResponse.status, 400)
  assert.equal(invalidAttachmentResult.error.code, 'INVALID_ATTACHMENT')
})

test('only organization admins can mark payroll complaint notifications as read', async () => {
  const employeeResponse = await fetch(`${apiRoot}/notifications/read`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token('employee')}` },
  })
  const adminResponse = await fetch(`${apiRoot}/notifications/read`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token('admin')}` },
  })
  const adminResult = await adminResponse.json()

  assert.equal(employeeResponse.status, 403)
  assert.equal(adminResponse.status, 503)
  assert.equal(adminResult.error.code, 'DATABASE_UNAVAILABLE')
})
