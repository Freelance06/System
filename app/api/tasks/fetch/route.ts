import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET(request: NextRequest) {
  try {
    const snapshot = await db.ref('contentcreator').once('value')
    
    if (!snapshot.exists()) {
      return NextResponse.json({ tasks: [] })
    }
    
    const allTasks: any[] = []
    const usersData = snapshot.val()
    
    Object.keys(usersData).forEach(username => {
      const userData = usersData[username]
      if (userData.tasks) {
        Object.keys(userData.tasks).forEach(taskId => {
          const task = userData.tasks[taskId]
          allTasks.push({
            id: taskId,
            assignedTo: username,
            ...task
          })
        })
      }
    })
    
    return NextResponse.json({ tasks: allTasks })
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}