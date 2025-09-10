import { NextRequest, NextResponse } from 'next/server'
import { scrapeEnhancedProductSpecs, generateFergusonUrl } from '@/app/api/chat/tools/enhanced_spec_scraper'

export async function GET(
  request: NextRequest,
  { params }: { params: { sku: string } }
) {
  try {
    const { sku } = await params
    
    if (!sku) {
      return NextResponse.json(
        { error: 'SKU is required' },
        { status: 400 }
      )
    }

    console.log(`🔍 Fetching specifications for SKU: ${sku}`)
    
    // Generate Ferguson URL from SKU
    const url = generateFergusonUrl(sku)
    console.log(`🌐 Generated URL: ${url}`)
    
    // Scrape specifications
    const result = await scrapeEnhancedProductSpecs(url)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch specifications' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      specifications: result.specifications,
      productDetails: result.productDetails,
      url: url
    })

  } catch (error) {
    console.error('❌ Error fetching product specifications:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 