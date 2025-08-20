import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(): Promise<NextResponse> {
  try {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get('session')
    
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }
    
    const sessionData = JSON.parse(sessionCookie.value)
    
    return NextResponse.json({ 
      authenticated: true, 
      user: sessionData 
    })
  } catch (error) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}