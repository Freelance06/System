import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase-admin'

interface ContentData {
  title: string
  content: string
  authorId: string
  timestamp: number
}

function validateContentData(data: any): data is ContentData {
  return (
    typeof data === 'object' &&
    typeof data.title === 'string' &&
    typeof data.content === 'string' &&
    typeof data.authorId === 'string' &&
    data.title.trim().length > 0 &&
    data.content.trim().length > 0
  )
}

export async function POST(request: NextRequest) {
  try {
    const contentData = await request.json()
    
    if (!validateContentData(contentData)) {
      return NextResponse.json({ error: 'Invalid content data' }, { status: 400 })
    }
    
    const validatedData: ContentData = {
      ...contentData,
      timestamp: Date.now()
    }
    
    const approvalContentsRef = db.ref('ApprovalofContents')
    await approvalContentsRef.push(validatedData)
    
    return NextResponse.json({ success: true, message: 'Content submitted for approval successfully' })
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON format' }, { status: 400 })
    }
    console.error('Error saving content for approval:', error)
    return NextResponse.json({ error: 'Failed to submit content for approval' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const approvalContentsRef = db.ref('ApprovalofContents')
    const snapshot = await approvalContentsRef.get()
    
    if (!snapshot.exists()) {
      return NextResponse.json({ contents: [] })
    }
    
    const contents: (ContentData & { id: string })[] = []
    snapshot.forEach((childSnapshot: any) => {
      const data = childSnapshot.val()
      if (validateContentData(data)) {
        contents.push({
          id: childSnapshot.key!,
          ...data
        })
      }
    })
    return NextResponse.json({ contents })
  } catch (error) {
    console.error('Error fetching approval contents:', error)
    return NextResponse.json({ error: 'Failed to fetch approval contents' }, { status: 500 })
  }
}