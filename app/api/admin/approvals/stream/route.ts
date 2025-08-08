import { NextRequest } from 'next/server'
import { db } from '@/lib/firebase-admin'

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder()
  
  const stream = new ReadableStream({
    start(controller) {
      const sendData = async () => {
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
          
          const message = `data: ${JSON.stringify(groupedByRole)}\n\n`
          controller.enqueue(encoder.encode(message))
        } catch (error) {
          console.error('SSE Error:', error)
        }
      }
      
      // Send initial data
      sendData()
      
      // Set up Firebase listener for real-time updates
      const ref = db.ref('ApprovalofAccount')
      const listener = ref.on('value', () => {
        sendData()
      })
      
      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        ref.off('value', listener)
        controller.close()
      })
    }
  })
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}