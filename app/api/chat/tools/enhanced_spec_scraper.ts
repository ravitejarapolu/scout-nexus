import * as cheerio from 'cheerio';
import { chromium } from 'playwright';

export interface EnhancedScrapingResult {
  success: boolean;
  specifications?: Record<string, string>;
  productDetails?: Record<string, string>;
  error?: string;
}

export async function scrapeEnhancedProductSpecs(url: string): Promise<EnhancedScrapingResult> {
  try {
    console.log(`🕷️ Enhanced scraping from: ${url}`);
    
    // First try: Quick fetch to see if content exists
    console.log('🚀 Trying quick fetch first...');
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
      redirect: 'follow'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract specifications from the product-specification-table
    const specifications: Record<string, string> = {};
    const productDetails: Record<string, string> = {};
    
    // Parse specifications from the product-specification-table structure
    $('.product-specification-table .c-product-details__specs__item').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        specifications[key] = value;
      }
    });

    // Parse product details from the js-product-features-list (Product Details section)
    console.log('🔍 Extracting product details from js-product-features-list...');
    $('.js-product-features-list .c-product-details__li').each((index, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        // Create a key based on the first few words or a generic key
        const words = text.split(' ');
        const key = words.length > 3 ? `${words[0]} ${words[1]} ${words[2]}` : text.substring(0, 30);
        productDetails[key] = text;
        console.log(`📝 Found product detail ${index + 1}: ${key}`);
      }
    });

    // Also look for product details in the details section
    console.log('🔍 Extracting product details from details section...');
    $('.details .c-product-details__main .c-product-details__li').each((index, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        const words = text.split(' ');
        const key = words.length > 3 ? `${words[0]} ${words[1]} ${words[2]}` : text.substring(0, 30);
        productDetails[key] = text;
        console.log(`📝 Found detail ${index + 1}: ${key}`);
      }
    });

    // Look for compliance information
    $('.c-product-details__compliance__text').each((_, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        productDetails[`Compliance: ${text}`] = text;
      }
    });

    // Look for warranty information specifically
    $('.c-product-details__li').each((_, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text && text.toLowerCase().includes('warranty')) {
        productDetails['Warranty Information'] = text;
      }
    });

    console.log(`✅ Enhanced scraper: ${Object.keys(specifications).length} specifications and ${Object.keys(productDetails).length} product details`);

    // If we found content, return it immediately (fast path)
    if (Object.keys(productDetails).length > 0 || Object.keys(specifications).length > 0) {
      return {
        success: true,
        specifications,
        productDetails
      };
    }

    // If no content found, try Playwright as a fallback
    console.log('⚠️ No content found with quick fetch, trying Playwright...');
    return await scrapeWithPlaywright(url);

  } catch (error) {
    console.error('❌ Error in enhanced scraping:', error);
    // If fetch fails, try Playwright as a fallback
    console.log('🔄 Fetch failed, trying Playwright as fallback...');
    try {
      return await scrapeWithPlaywright(url);
    } catch (playwrightError) {
      return {
        success: false,
        error: `Both methods failed. Fetch: ${error instanceof Error ? error.message : 'Unknown error'}, Playwright: ${playwrightError instanceof Error ? playwrightError.message : 'Unknown error'}`
      };
    }
  }
}

async function scrapeWithPlaywright(url: string): Promise<EnhancedScrapingResult> {
  let browser;
  try {
    console.log('🌐 Using Playwright fallback...');
    
    // Launch headless browser to wait for JavaScript execution
    browser = await chromium.launch({
      headless: true,
      args: [
        '--disable-http2',
        '--disable-features=VizDisplayCompositor',
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      ignoreHTTPSErrors: true
    });

    const page = await context.newPage();

    // Navigate to the page and wait for JavaScript execution
    console.log('🌐 Loading page with JavaScript...');
    try {
      await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });
    } catch (error) {
      console.log('⚠️ Page load had issues, but continuing...');
    }

    // Wait for the product details to load
    console.log('⏳ Waiting for product details to load...');
    try {
      await page.waitForSelector('.js-product-features-list', { timeout: 15000 });
      console.log('✅ Product features list found!');
    } catch (error) {
      console.log('⚠️ Product features list not found, trying alternative approach...');
    }

    // Wait a bit more for any dynamic content to load
    await page.waitForTimeout(3000);

    // Get the final HTML after JavaScript execution
    const html = await page.content();

    // Close browser context
    await context.close();

    // Parse the HTML with cheerio
    const $ = cheerio.load(html);

    // Extract specifications from the product-specification-table
    const specifications: Record<string, string> = {};
    const productDetails: Record<string, string> = {};
    
    // Parse specifications from the product-specification-table structure
    $('.product-specification-table .c-product-details__specs__item').each((_, element) => {
      const $item = $(element);
      const key = $item.find('dt').text().trim().replace(':', '');
      const value = $item.find('dd').text().trim();
      
      if (key && value) {
        specifications[key] = value;
      }
    });

    // Parse product details from the js-product-features-list (Product Details section)
    console.log('🔍 Extracting product details from js-product-features-list...');
    $('.js-product-features-list .c-product-details__li').each((index, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        // Create a key based on the first few words or a generic key
        const words = text.split(' ');
        const key = words.length > 3 ? `${words[0]} ${words[1]} ${words[2]}` : text.substring(0, 30);
        productDetails[key] = text;
        console.log(`📝 Found product detail ${index + 1}: ${key}`);
      }
    });

    // Also look for product details in the details section
    console.log('🔍 Extracting product details from details section...');
    $('.details .c-product-details__main .c-product-details__li').each((index, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        const words = text.split(' ');
        const key = words.length > 3 ? `${words[0]} ${words[1]} ${words[2]}` : text.substring(0, 30);
        productDetails[key] = text;
        console.log(`📝 Found detail ${index + 1}: ${key}`);
      }
    });

    // Look for compliance information
    $('.c-product-details__compliance__text').each((_, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text) {
        productDetails[`Compliance: ${text}`] = text;
      }
    });

    // Look for warranty information specifically
    $('.c-product-details__li').each((_, element) => {
      const $item = $(element);
      const text = $item.text().trim();
      
      if (text && text.toLowerCase().includes('warranty')) {
        productDetails['Warranty Information'] = text;
      }
    });

    console.log(`✅ Playwright scraper: ${Object.keys(specifications).length} specifications and ${Object.keys(productDetails).length} product details`);

    return {
      success: true,
      specifications,
      productDetails
    };

  } catch (error) {
    console.error('❌ Error in Playwright scraping:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown Playwright scraping error'
    };
  } finally {
    // Always close the browser
    if (browser) {
      await browser.close();
    }
  }
}

export function generateFergusonUrl(sku: string): string {
  return `https://www.ferguson.com/product/${sku}.html`;
}

export function specificationsToPlainText(specifications: Record<string, string>): string {
  return JSON.stringify(specifications, null, 2);
} 