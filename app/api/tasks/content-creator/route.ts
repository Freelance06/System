import { NextRequest, NextResponse } from 'next/server'
import admin from 'firebase-admin'

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  })
}

const db = admin.database()

export async function POST(request: NextRequest) {
  try {
    const { 
      objectives, 
      targetAudience, 
      gender, 
      ageRange, 
      postingDate, 
      assignedTo,
      assignedBy 
    } = await request.json()

    // Generate unique task ID
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Task data
    const taskData = {
      taskId,
      objectives,
      targetAudience,
      gender,
      ageRange,
      postingDate,
      assignedBy,
      assignedAt: new Date().toISOString(),
      status: 'pending',
      type: 'content-creator'
    }

    // Save to contentcreator node under the assigned user
    await db.ref(`contentcreator/${assignedTo}/tasks/${taskId}`).set(taskData)

    return NextResponse.json({ 
      success: true, 
      message: 'Content creator task assigned successfully',
      taskId 
    })

  } catch (error) {
    console.error('Error assigning content creator task:', error)
    return NextResponse.json(
      { error: 'Failed to assign task' },
      { status: 500 }
    )
  }
}