import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function POST(request: NextRequest) {
  try {
    const { username, otp } = await request.json()
    
    if (!username || !otp) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Get user data from OTPs node
    const otpSnapshot = await db.ref(`OTPs/${username}`).once('value')
    
    if (!otpSnapshot.exists()) {
      return NextResponse.json({ error: 'Invalid verification request' }, { status: 400 })
    }
    
    const userData = otpSnapshot.val()
    
    // Check if OTP matches
    if (userData.otp !== otp) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 })
    }
    
    // Check if OTP is expired (10 minutes)
    const currentTime = Date.now()
    const otpAge = currentTime - userData.timestamp
    const tenMinutes = 10 * 60 * 1000
    
    if (otpAge > tenMinutes) {
      // Remove expired OTP
      await db.ref(`OTPs/${username}`).remove()
      return NextResponse.json({ error: 'OTP has expired' }, { status: 400 })
    }
    
    // Transfer data from OTPs to Registering node
    await db.ref(`Registering/${username}`).set({
      email: userData.email,
      hashedPassword: userData.hashedPassword,
      timestamp: currentTime,
      step: 'profile'
    })
    
    // Remove from OTPs node
    await db.ref(`OTPs/${username}`).remove()
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('OTP verification error:', error)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}