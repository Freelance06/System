import { NextRequest } from 'next/server'
import { db } from '@/lib/firebase-admin'

interface UserData {
  role: string
  username: string
  [key: string]: any
}

interface GroupedApprovals {
  [role: string]: UserData[]
}

export async function GET(request: NextRequest) {
  const textEncoder = new TextEncoder()
  const approvalAccountsRef = db.ref('ApprovalofAccount')
  
  const stream = new ReadableStream({
    start(controller) {
      const sendApprovalData = async (): Promise<void> => {
        try {
          const snapshot = await approvalAccountsRef.once('value')
          const rawData = snapshot.val() || {}
          
          const pendingApprovals: UserData[] = Object.entries(rawData)
            .map(([username, userData]: [string, any]) => ({
              username,
              ...userData
            }))
          
          const approvalsByRole: GroupedApprovals = pendingApprovals.reduce(
            (groupedData: GroupedApprovals, user: UserData) => {
              const userRole = user.role || 'Unknown'
              if (!groupedData[userRole]) {
                groupedData[userRole] = []
              }
              groupedData[userRole].push(user)
              return groupedData
            }, 
            {}
          )
          
          const sseMessage = `data: ${JSON.stringify(approvalsByRole)}\n\n`
          controller.enqueue(textEncoder.encode(sseMessage))
        } catch (error) {
          console.error('Failed to fetch approval data:', error)
          const errorMessage = `data: ${JSON.stringify({ error: 'Failed to load data' })}\n\n`
          controller.enqueue(textEncoder.encode(errorMessage))
        }
      }
      
      // Send initial data
      sendApprovalData().catch(console.error)
      
      // Set up Firebase listener for real-time updates
      const dataChangeListener = approvalAccountsRef.on('value', () => {
        sendApprovalData().catch(console.error)
      })
      
      // Cleanup on connection close
      request.signal.addEventListener('abort', () => {
        try {
          approvalAccountsRef.off('value', dataChangeListener)
          controller.close()
        } catch (cleanupError) {
          console.error('Error during cleanup:', cleanupError)
        }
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