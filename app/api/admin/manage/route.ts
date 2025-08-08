import { NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET() {
  try {
    const [marketingSnapshot, contentSnapshot, graphicsSnapshot] = await Promise.all([
      db.ref('marketinglead').once('value'),
      db.ref('contentcreator').once('value'),
      db.ref('graphicsdesigner').once('value')
    ])
    
    const marketingData = marketingSnapshot.val() || {}
    const contentData = contentSnapshot.val() || {}
    const graphicsData = graphicsSnapshot.val() || {}
    
    const accounts = {
      'Marketing Lead': Object.entries(marketingData).map(([username, userData]: [string, any]) => ({
        username,
        ...userData
      })),
      'Content Creator': Object.entries(contentData).map(([username, userData]: [string, any]) => ({
        username,
        ...userData
      })),
      'Graphics Designer': Object.entries(graphicsData).map(([username, userData]: [string, any]) => ({
        username,
        ...userData
      }))
    }
    
    return NextResponse.json({ success: true, data: accounts })
  } catch (error) {
    console.error('Error fetching managed accounts:', error)
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 })
  }
}