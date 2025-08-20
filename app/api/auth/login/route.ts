import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/firebase-admin'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()
    
    if (!username || !password) {
      return NextResponse.json({ error: 'Missing username or password' }, { status: 400 })
    }
    
    // Check all role nodes
    const [adminSnapshot, marketingSnapshot, contentSnapshot, graphicsSnapshot] = await Promise.all([
      db.ref(`admin/${username}`).once('value'),
      db.ref(`marketinglead/${username}`).once('value'),
      db.ref(`contentcreator/${username}`).once('value'),
      db.ref(`graphicsdesigner/${username}`).once('value')
    ])
    
    let userData = null
    let role = null
    
    if (adminSnapshot.exists()) {
      userData = adminSnapshot.val()
      role = 'Admin'
    } else if (marketingSnapshot.exists()) {
      userData = marketingSnapshot.val()
      role = 'Marketing Lead'
    } else if (contentSnapshot.exists()) {
      userData = contentSnapshot.val()
      role = 'Content Creator'
    } else if (graphicsSnapshot.exists()) {
      userData = graphicsSnapshot.val()
      role = 'Graphics Designer'
    }
    
    if (userData) {
      const isValidPassword = await bcrypt.compare(password, userData.hashedPassword)
      
      if (isValidPassword) {
        const redirectUrls = {
          'Admin': '/admin',
          'Marketing Lead': '/marketing',
          'Content Creator': '/content',
          'Graphics Designer': '/graphics'
        }
        
        const response = NextResponse.json({ 
          success: true, 
          role,
          redirectUrl: redirectUrls[role as keyof typeof redirectUrls] || '/dashboard',
          userData: {
            username,
            email: userData.email,
            role
          }
        })
        
        response.cookies.set('session', JSON.stringify({
          username,
          role,
          email: userData.email
        }), {
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 60 * 60 * 24 * 7 // 7 days
        })
        
        return response
      }
    }
    
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}