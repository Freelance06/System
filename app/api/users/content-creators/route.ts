import { NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET() {
  try {
    const snapshot = await db.ref('contentcreator').once('value')
    
    if (!snapshot.exists()) {
      return NextResponse.json({ contentCreators: [] })
    }
    
    const contentCreators = Object.keys(snapshot.val())
    
    return NextResponse.json({ contentCreators })
  } catch (error) {
    console.error('Error fetching content creators:', error)
    return NextResponse.json({ error: 'Failed to fetch content creators' }, { status: 500 })
  }
}