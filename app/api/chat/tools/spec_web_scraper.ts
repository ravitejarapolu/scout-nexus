import * as cheerio from 'cheerio';

export interface ScrapingResult {
  success: boolean;
  specifications?: Record<string, string>;
  productDetails?: Record<string, string>;
  error?: string;
}

export async function scrapeProductSpecs(url: string): Promise<ScrapingResult> {
  try {
    console.log(`🕷️ Scraping specifications from: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract specifications from Ferguson's specific structure
    const specifications: Record<string, string> = {};
    const productDetails: Record<string, string> = {};
    
    // Parse the product-specification-table with the specific structure
    $('.product-specification-table .c-product-details__specs__item').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        specifications[key] = value;
      }
    });

    $('.c-product-details__list').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        specifications[key] = value;
      }
    });

    // Parse product details from .details .c-product-details__main
    $('.details .c-product-details__main').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        productDetails[key] = value;
      }
    });

    // Also look for product details in other common selectors
    $('.c-product-details__main .c-product-details__specs__item').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        productDetails[key] = value;
      }
    });

    console.log(`✅ Successfully scraped ${Object.keys(specifications).length} specifications and ${Object.keys(productDetails).length} product details`);

    return {
      success: true,
      specifications,
      productDetails
    };

  } catch (error) {
    console.error('❌ Error scraping product specifications:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown scraping error'
    };
  }
}

export function generateFergusonUrl(sku: string): string {
  return `https://www.ferguson.com/product/_/R-${sku}`;
}

export function specificationsToPlainText(specifications: Record<string, string>): string {
  return JSON.stringify(specifications, null, 2);
}