import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function POST(request: NextRequest) {
  try {
    const { username, firstName, lastName } = await request.json()
    
    if (!username || !firstName || !lastName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Check if user exists in Registering node
    const userSnapshot = await db.ref(`Registering/${username}`).once('value')
    
    if (!userSnapshot.exists()) {
      return NextResponse.json({ error: 'User not found in registration process' }, { status: 400 })
    }
    
    // Add profile data to existing user data in Registering node
    await db.ref(`Registering/${username}`).update({
      firstName,
      lastName,
      step: 'address',
      profileTimestamp: Date.now()
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Profile save error:', error)
    return NextResponse.json({ error: 'Profile save failed' }, { status: 500 })
  }
}