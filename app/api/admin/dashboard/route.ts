import { NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET() {
  try {
    const [adminSnapshot, approvalSnapshot] = await Promise.all([
      db.ref('admin').once('value'),
      db.ref('ApprovalofAccount').once('value')
    ])
    
    const adminData = adminSnapshot.val() || {}
    const approvalData = approvalSnapshot.val() || {}
    
    const totalUsers = Object.keys(adminData).length
    const pendingApprovals = Object.keys(approvalData).length
    
    // Calculate system health (simplified - based on data availability)
    const systemHealth = totalUsers > 0 ? 98 : 85
    
    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        pendingApprovals,
        systemHealth
      }
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 })
  }
}