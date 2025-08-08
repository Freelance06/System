import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function POST(request: NextRequest) {
  try {
    const { username, role } = await request.json()
    
    if (!username || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Check if user exists in Registering node
    const userSnapshot = await db.ref(`Registering/${username}`).once('value')
    
    if (!userSnapshot.exists()) {
      return NextResponse.json({ error: 'User not found in registration process' }, { status: 400 })
    }
    
    const userData = userSnapshot.val()
    
    // Move all data from Registering to ApprovalofAccount node
    await db.ref(`ApprovalofAccount/${username}`).set({
      ...userData,
      role,
      roleTimestamp: Date.now(),
      status: 'pending',
      submittedAt: Date.now()
    })
    
    // Remove from Registering node
    await db.ref(`Registering/${username}`).remove()
    
    console.log('Registration completed for user:', username)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Role save error:', error)
    return NextResponse.json({ error: 'Role save failed' }, { status: 500 })
  }
}