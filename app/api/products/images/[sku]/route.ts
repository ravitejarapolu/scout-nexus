import { NextRequest, NextResponse } from 'next/server'
import { load } from 'cheerio'

export async function GET(
  request: NextRequest,
  { params }: { params: { sku: string } }
) {
  try {
    const { sku } = params

    if (!sku) {
      return NextResponse.json({ error: 'SKU is required' }, { status: 400 })
    }

    const fergusonUrl = `https://www.ferguson.com/product/${sku}.html`
    console.log(`🖼️ Fetching images from: ${fergusonUrl}`)

    // First try: Quick fetch to see if js-thumb-img exists
    console.log('🚀 Trying quick fetch first...')
    const response = await fetch(fergusonUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      redirect: 'follow'
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`)
    }

    const html = await response.text()
    const $ = load(html)

    const results: Array<{ index: number; thumbnail: string; standard: string; zoom: string; type: string }> = []

    // Check if js-thumb-img exists in the initial HTML
    const thumbContainer = $('#js-thumb-img')
    const listItems = thumbContainer.find('ul > li')
    
    console.log(`📋 #js-thumb-img containers: ${thumbContainer.length}`)
    console.log(`📋 List items found: ${listItems.length}`)

    if (listItems.length > 0) {
      // Extract from js-thumb-img if it exists
      console.log('✅ Found #js-thumb-img container! Extracting images...')
      listItems.each((index, element) => {
        const $li = $(element)
        const $a = $li.find('a')
        const $img = $li.find('img')
        
        const standard = ($a.attr('data-image') || '').trim()
        const zoom = ($a.attr('data-zoom-image') || '').trim()
        const thumbnail = ($img.attr('data-src') || $img.attr('src') || '').trim()
        
        if (standard || thumbnail) {
          results.push({
            index,
            thumbnail: thumbnail || standard,
            standard: standard || thumbnail,
            zoom: zoom || standard || thumbnail,
            type: 'js-thumb-img'
          })
        }
      })
      
      console.log(`✅ Extracted ${results.length} images from #js-thumb-img`)
    } else {
      console.log('⚠️ #js-thumb-img not found in initial HTML, trying alternative selectors...')
      
      // Look for any Ferguson images with the SKU
      const allImages = $('img[data-src*="ferg-img.com"], img[src*="ferg-img.com"]')
      console.log(`🖼️ Total Ferguson images found: ${allImages.length}`)
      
      allImages.each((index, element) => {
        const $img = $(element)
        const src = $img.attr('data-src') || $img.attr('src') || ''
        
        if (src && src.includes(sku)) {
          results.push({
            index,
            thumbnail: src,
            standard: src,
            zoom: src,
            type: 'fallback'
          })
        }
      })

      // Also look for any data-image attributes
      const dataImageElements = $('[data-image*="ferguson.com"], [data-image*="api.ferguson.com"]')
      console.log(`🖼️ Elements with data-image: ${dataImageElements.length}`)
      
      dataImageElements.each((index, element) => {
        const $el = $(element)
        const dataImage = $el.attr('data-image') || ''
        const dataZoom = $el.attr('data-zoom-image') || ''
        
        if (dataImage && dataImage.includes(sku)) {
          results.push({
            index: results.length,
            thumbnail: dataImage,
            standard: dataImage,
            zoom: dataZoom || dataImage,
            type: 'data-image'
          })
        }
      })
    }

    // Remove duplicates while preserving order
    const deduped: typeof results = []
    const seen = new Set<string>()
    
    for (const item of results) {
      const key = (item.standard || item.thumbnail).split('?')[0]
      if (!seen.has(key)) {
        seen.add(key)
        deduped.push({ ...item, index: deduped.length })
      }
    }

    console.log(`✅ Total unique images found: ${deduped.length}`)

    // If we found images, return them immediately (fast path)
    if (deduped.length > 0) {
      return NextResponse.json({
        images: deduped,
        source: fergusonUrl,
        count: deduped.length,
        method: thumbContainer.length > 0 ? '#js-thumb-img' : 'fallback'
      })
    }

    // If no images found, suggest using Playwright for JavaScript-heavy pages
    console.log('💡 No images found. This page might require JavaScript execution.')
    console.log('💡 Consider using Playwright for pages with dynamic content loading.')
    
    return NextResponse.json({
      images: [],
      source: fergusonUrl,
      count: 0,
      method: 'no-images-found',
      note: 'No images found. The page might require JavaScript execution or have a different structure.'
    })

  } catch (error) {
    console.error('❌ Error fetching product images:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product images', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
