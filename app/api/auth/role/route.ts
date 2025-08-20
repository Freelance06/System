import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'
import { sanitizeObject, validateCSRFToken } from '@/lib/security-utils'

interface RoleData {
  username: string
  role: string
}

function validateRoleData(data: any): data is RoleData {
  const validRoles = ['Marketing Lead', 'Content Creator', 'Graphics Designer']
  return (
    typeof data === 'object' &&
    typeof data.username === 'string' &&
    typeof data.role === 'string' &&
    data.username.trim().length > 0 &&
    validRoles.includes(data.role)
  )
}

export async function POST(request: NextRequest) {
  try {
    if (!validateCSRFToken(request)) {
      console.log('CSRF validation failed')
      return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
    }
    
    const rawData = await request.json()
    console.log('Received role data:', rawData)
    
    if (!validateRoleData(rawData)) {
      console.log('Role data validation failed:', rawData)
      return NextResponse.json({ error: 'Invalid role data' }, { status: 400 })
    }
    
    const sanitizedData = sanitizeObject(rawData)
    const { username, role } = sanitizedData
    
    // Sanitize username to prevent injection
    const safeUsername = username.replace(/[^a-zA-Z0-9_-]/g, '')
    
    if (safeUsername !== username) {
      return NextResponse.json({ error: 'Invalid username format' }, { status: 400 })
    }
    
    // Check if user exists in Registering node
    const userSnapshot = await db.ref(`Registering/${safeUsername}`).once('value')
    console.log('Checking user in Registering node:', safeUsername, 'exists:', userSnapshot.exists())
    
    if (!userSnapshot.exists()) {
      console.log('User not found in Registering node:', safeUsername)
      return NextResponse.json({ error: 'User not found in registration process' }, { status: 400 })
    }
    
    const userData = userSnapshot.val()
    
    // Move all data from Registering to ApprovalofAccount node
    await db.ref(`ApprovalofAccount/${safeUsername}`).set({
      ...userData,
      role,
      roleTimestamp: Date.now(),
      status: 'pending',
      submittedAt: Date.now()
    })
    
    // Remove from Registering node
    await db.ref(`Registering/${safeUsername}`).remove()
    
    // Sanitize username for logging to prevent log injection
    const logSafeUsername = safeUsername.replace(/[\r\n]/g, '')
    console.log('Registration completed for user:', logSafeUsername)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Role save error:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Role save failed' }, { status: 500 })
  }
}