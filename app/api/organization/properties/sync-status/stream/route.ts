import { NextRequest } from 'next/server'
import { authenticateWithRole } from '@/lib/workos-auth'

// Store active connections
const connections = new Set<ReadableStreamDefaultController>()

// Function to broadcast updates to all connected clients
export function broadcastSyncUpdate(propertyId: string, syncType: 'unit' | 'budget', status: 'syncing' | 'completed' | 'failed', data?: any) {
  const message = JSON.stringify({
    propertyId,
    syncType,
    status,
    data,
    timestamp: new Date().toISOString()
  })
  
  console.log(`📡 Broadcasting sync update to ${connections.size} clients:`, message)
  
  // Send to all connected clients
  connections.forEach(controller => {
    try {
      controller.enqueue(`data: ${message}\n\n`)
    } catch (error) {
      console.error('Error sending SSE message:', error)
      connections.delete(controller)
    }
  })
}

export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    const { user, organizationId } = await authenticateWithRole(request, ['org-admin'])
    
    console.log(`📡 New SSE connection from user: ${user.email}`)
    
    // Create a readable stream for Server-Sent Events
    const stream = new ReadableStream({
      start(controller) {
        // Add this connection to our set
        connections.add(controller)
        
        // Send initial connection message
        controller.enqueue(`data: ${JSON.stringify({ 
          type: 'connected', 
          message: 'Sync status monitoring started',
          timestamp: new Date().toISOString()
        })}\n\n`)
        
        console.log(`📡 SSE connection established. Total connections: ${connections.size}`)
      },
      cancel() {
        // Remove this connection when client disconnects
        connections.delete(controller)
        console.log(`📡 SSE connection closed. Remaining connections: ${connections.size}`)
      }
    })
    
    // Return SSE response
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      },
    })
    
  } catch (error) {
    console.error('Error setting up SSE stream:', error)
    return new Response('Unauthorized', { status: 401 })
  }
}

// Cleanup function to close all connections (useful for development)
export function closeAllConnections() {
  connections.forEach(controller => {
    try {
      controller.close()
    } catch (error) {
      console.error('Error closing SSE connection:', error)
    }
  })
  connections.clear()
  console.log('📡 All SSE connections closed')
}
