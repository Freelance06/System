import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function PUT(request: NextRequest) {
  try {
    const { taskId, assignedTo, postingDate } = await request.json()
    
    // Input validation
    if (!taskId || typeof taskId !== 'string' || taskId.trim().length === 0) {
      return NextResponse.json({ error: 'Valid task ID is required' }, { status: 400 })
    }
    
    if (!assignedTo || typeof assignedTo !== 'string' || assignedTo.trim().length === 0) {
      return NextResponse.json({ error: 'Valid assignedTo is required' }, { status: 400 })
    }
    
    if (!postingDate || typeof postingDate !== 'string' || postingDate.trim().length === 0) {
      return NextResponse.json({ error: 'Valid posting date is required' }, { status: 400 })
    }
    
    await db.ref(`contentcreator/${assignedTo}/tasks/${taskId}/postingDate`).set(postingDate)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error updating task:', errorMessage)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}