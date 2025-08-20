import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'
import { sanitizeObject, validateCSRFToken } from '@/lib/security-utils'

interface AddressData {
  username: string
  country: string
  city: string
  address: string
  zipCode: string
}

function validateAddressData(data: any): data is AddressData {
  if (!data || typeof data !== 'object') {
    return false
  }
  return (
    typeof data.username === 'string' &&
    typeof data.country === 'string' &&
    typeof data.city === 'string' &&
    typeof data.address === 'string' &&
    typeof data.zipCode === 'string' &&
    data.username.trim().length > 0 &&
    data.country.trim().length > 0 &&
    data.city.trim().length > 0 &&
    data.address.trim().length > 0 &&
    data.zipCode.trim().length > 0
  )
}

export async function POST(request: NextRequest) {
  try {
    if (!validateCSRFToken(request)) {
      return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
    }
    
    const rawData = await request.json()
    
    if (!validateAddressData(rawData)) {
      return NextResponse.json({ error: 'Invalid address data' }, { status: 400 })
    }
    
    const sanitizedData = sanitizeObject(rawData)
    const { username, country, city, address, zipCode } = sanitizedData
    
    // Sanitize username to prevent injection
    const safeUsername = username.replace(/[^a-zA-Z0-9_-]/g, '')
    
    if (safeUsername !== username) {
      return NextResponse.json({ error: 'Invalid username format' }, { status: 400 })
    }
    
    // Check if user exists in Registering node
    const userSnapshot = await db.ref(`Registering/${safeUsername}`).once('value')
    
    if (!userSnapshot.exists()) {
      return NextResponse.json({ error: 'User not found in registration process' }, { status: 400 })
    }
    
    // Add address data to existing user data in Registering node
    await db.ref(`Registering/${safeUsername}`).update({
      country,
      city,
      address,
      zipCode,
      step: 'role',
      addressTimestamp: Date.now()
    })
    
    console.log('Address data saved for user:', safeUsername)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Address save error:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Address save failed' }, { status: 500 })
  }
}