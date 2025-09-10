import { NextRequest, NextResponse } from 'next/server'
import { broadcastSyncUpdate } from '../stream/route'

interface SyncWebhookPayload {
  propertyId: string
  syncType: 'unit' | 'budget'
  status: 'syncing' | 'completed' | 'failed'
  data?: {
    unitCount?: number
    lastSyncAt?: string
    lastBudgetSyncAt?: string
    error?: string
  }
  eventId?: string
}

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature (optional - for security)
    const signature = request.headers.get('x-inngest-signature')
    // TODO: Implement signature verification if needed
    
    const payload: SyncWebhookPayload = await request.json()
    
    console.log('📡 Received sync status webhook:', payload)
    
    // Validate payload
    if (!payload.propertyId || !payload.syncType || !payload.status) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }
    
    // Broadcast the update to all connected SSE clients
    broadcastSyncUpdate(
      payload.propertyId,
      payload.syncType,
      payload.status,
      payload.data
    )
    
    return NextResponse.json({ 
      success: true, 
      message: 'Sync status update broadcasted',
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('Error processing sync status webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    )
  }
}
