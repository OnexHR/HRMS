import test from 'node:test'
import assert from 'node:assert/strict'

import {
  assignableRoleSchema,
  createEmployeeSchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
  updateProfileSchema,
} from '../dist/index.js'

const base = {
  email: '  Ada@Example.COM ',
  password: 'Strong#1pass',
  firstName: 'Ada',
  lastName: 'Lovelace',
  department: 'Engineering',
  gender: 'Female',
  designation: 'Engineer',
  joinDate: '2026-01-02',
  endDate: '2026-12-31',
}

test('create schema applies documented defaults and normalizes email', () => {
  const parsed = createEmployeeSchema.parse(base)

  assert.deepEqual(parsed, {
    email: 'ada@example.com',
    password: 'Strong#1pass',
    firstName: 'Ada',
    lastName: 'Lovelace',
    role: 'employee',
    phone: '',
    department: 'Engineering',
    gender: 'Female',
    designation: 'Engineer',
    joinDate: '2026-01-02',
    endDate: '2026-12-31',
  })
})

test('employee creation requires department, gender, designation and employment dates', () => {
  for (const key of ['department', 'gender', 'designation', 'joinDate', 'endDate']) {
    const incomplete = { ...base }
    delete incomplete[key]
    assert.equal(createEmployeeSchema.safeParse(incomplete).success, false, key)
  }
})

test('C1: update schema does not leak create defaults into a PATCH', () => {
  assert.deepEqual(updateEmployeeSchema.parse({ firstName: 'Grace' }), {
    firstName: 'Grace',
  })
  assert.deepEqual(updateEmployeeSchema.parse({}), {})

  const parsed = updateEmployeeSchema.parse({ firstName: 'Grace' })
  for (const key of ['role', 'phone', 'department', 'designation']) {
    assert.equal(key in parsed, false, key)
  }
})

test('employee payloads are strict about unknown keys', () => {
  assert.throws(
    () => updateEmployeeSchema.parse({ organizationId: '65f000000000000000000000' }),
    /Unrecognized key/,
  )
  assert.throws(() => createEmployeeSchema.parse({ ...base, isAdmin: true }), /Unrecognized key/)
  for (const key of [
    'firstName',
    'lastName',
    'email',
    'password',
    'department',
    'gender',
    'designation',
    'joinDate',
    'endDate',
    'role',
  ]) {
    assert.throws(() => updateProfileSchema.parse({ [key]: 'not employee-editable' }), /Unrecognized key/)
  }
  assert.throws(
    () => updateEmployeeStatusSchema.parse({ isActive: true, role: 'admin' }),
    /Unrecognized key/,
  )
})

test('employees can update their own contact and personal profile fields', () => {
  const parsed = updateProfileSchema.parse({
    phone: '5550100',
    emergencyContact: '5550199',
    address: '1 Analytical Engine Way',
    dateOfBirth: '1815-12-10',
    bio: 'Software engineer',
    skills: ['TypeScript'],
  })

  assert.equal(parsed.emergencyContact, '5550199')
  assert.equal(parsed.dateOfBirth, '1815-12-10')
})

test('role ceiling is enforced by the create/update role enum', () => {
  assert.equal(assignableRoleSchema.safeParse('admin').success, false)
  assert.equal(assignableRoleSchema.safeParse('manager').success, true)
  assert.equal(assignableRoleSchema.safeParse('employee').success, true)

  assert.equal(createEmployeeSchema.safeParse({ ...base, role: 'admin' }).success, false)
  assert.equal(createEmployeeSchema.safeParse({ ...base, role: 'manager' }).success, true)
  assert.equal(updateEmployeeSchema.safeParse({ role: 'admin' }).success, false)
  assert.equal(updateEmployeeSchema.safeParse({ role: 'manager' }).success, true)
})

test('department is a string, not an organization id', () => {
  assert.equal(createEmployeeSchema.safeParse({ ...base, department: 'Engineering' }).success, true)
  assert.equal(
    createEmployeeSchema.safeParse({
      ...base,
      departmentId: '65f000000000000000000000',
    }).success,
    false,
  )
  assert.equal(updateEmployeeSchema.safeParse({ department: 'Engineering' }).success, true)
})

test('employment status and manager fields remain editable', () => {
  const parsed = updateEmployeeSchema.parse({
    employmentStatus: 'on_leave',
    isActive: false,
    managerId: '65f000000000000000000000',
    joinDate: '2026-01-02',
  })

  assert.equal(parsed.employmentStatus, 'on_leave')
  assert.equal(parsed.isActive, false)
  assert.equal(parsed.managerId, '65f000000000000000000000')
  assert.equal(parsed.joinDate, '2026-01-02')
})
