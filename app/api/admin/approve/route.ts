import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function POST(request: NextRequest) {
  try {
    const { username, action } = await request.json()
    
    if (!username || !action) {
      return NextResponse.json({ error: 'Missing username or action' }, { status: 400 })
    }
    
    const userSnapshot = await db.ref(`ApprovalofAccount/${username}`).once('value')
    
    if (!userSnapshot.exists()) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    
    const userData = userSnapshot.val()
    
    if (action === 'approve') {
      const roleNode = userData.role === 'Marketing Lead' ? 'marketinglead' :
                      userData.role === 'Content Creator' ? 'contentcreator' :
                      userData.role === 'Graphics Designer' ? 'graphicsdesigner' : null
      
      if (!roleNode) {
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
      }
      
      // Move user to appropriate role node
      await db.ref(`${roleNode}/${username}`).set(userData)
    }
    
    // Remove from ApprovalofAccount
    await db.ref(`ApprovalofAccount/${username}`).remove()
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Approval error:', error)
    return NextResponse.json({ error: 'Approval failed' }, { status: 500 })
  }
}