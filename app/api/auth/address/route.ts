import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function POST(request: NextRequest) {
  try {
    const { username, country, city, address, zipCode } = await request.json()
    
    if (!username || !country || !city || !address || !zipCode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Check if user exists in Registering node
    const userSnapshot = await db.ref(`Registering/${username}`).once('value')
    
    if (!userSnapshot.exists()) {
      return NextResponse.json({ error: 'User not found in registration process' }, { status: 400 })
    }
    
    // Add address data to existing user data in Registering node
    await db.ref(`Registering/${username}`).update({
      country,
      city,
      address,
      zipCode,
      step: 'role',
      addressTimestamp: Date.now()
    })
    
    console.log('Address data saved for user:', username)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Address save error:', error)
    return NextResponse.json({ error: 'Address save failed' }, { status: 500 })
  }
}