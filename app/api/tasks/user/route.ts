import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'
import { sanitizeInput } from '@/lib/security'
import { sanitizeObject } from '@/lib/security-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const rawUsername = searchParams.get('username')
    const username = rawUsername ? sanitizeInput(rawUsername) : null
    
    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 })
    }
    
    // Sanitize username to prevent injection
    const safeUsername = username.replace(/[^a-zA-Z0-9_-]/g, '')
    
    if (safeUsername !== username) {
      return NextResponse.json({ error: 'Invalid username format' }, { status: 400 })
    }
    
    const snapshot = await db.ref(`contentcreator/${safeUsername}/tasks`).once('value')
    
    if (!snapshot.exists()) {
      return NextResponse.json({ tasks: [] })
    }
    
    const tasksData = snapshot.val()
    const tasks = Object.keys(tasksData).map(taskId => {
      const taskData = sanitizeObject(tasksData[taskId])
      return {
        id: taskId,
        ...taskData
      }
    })
    
    return NextResponse.json({ tasks })
  } catch (error) {
    const logSafeUsername = username?.replace(/[\r\n]/g, '') || 'unknown'
    console.error(`Error fetching user tasks for user: ${logSafeUsername}`, error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}