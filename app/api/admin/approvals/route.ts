import { NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET() {
  try {
    const snapshot = await db.ref('ApprovalofAccount').once('value')
    const data = snapshot.val() || {}
    
    const approvals = Object.entries(data).map(([username, userData]: [string, any]) => ({
      username,
      ...userData
    }))
    
    const groupedByRole = approvals.reduce((acc: any, user: any) => {
      const role = user.role || 'Unknown'
      if (!acc[role]) {
        acc[role] = []
      }
      acc[role].push(user)
      return acc
    }, {})
    
    return NextResponse.json({ success: true, data: groupedByRole })
  } catch (error) {
    console.error('Error fetching approvals:', error)
    return NextResponse.json({ error: 'Failed to fetch approvals' }, { status: 500 })
  }
}