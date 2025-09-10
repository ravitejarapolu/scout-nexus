import { tool } from "ai";
import { z } from "zod";

export const searchSimilarProductsTool = (baseUrl: string) => tool({
  description: `Search for products in database. Returns product data that will be automatically displayed to the user. DO NOT provide additional commentary, explanations, or text after calling this tool - the results will be displayed directly. Simply call the tool and stop.
    
    Search term examples:
    - "Top Load Washer" for washers
    - "faucet" for faucets  
    - "ceiling fan" for ceiling fans
    - "refrigerator" for refrigerators
    - "dishwasher" for dishwashers
    
    Pick specific, relevant search terms for best results.`,
  parameters: z.object({
    searchTerm: z.string().describe('The search term to find similar products it should be, name, SKU, Most probably from the user query pick an appliance category if it is an appliance'),
  }),
  execute: async ({ searchTerm }: { searchTerm: string }) => {
    console.log(`🔎 PRODUCT SEARCH INITIATED`);
    console.log(`🎯 Search term: "${searchTerm}"`);
    console.log(`🌐 Using base URL: ${baseUrl}`);

      try {
        const response = await fetch(
          `${baseUrl}/api/products?search=${encodeURIComponent(searchTerm)}`,
          {
            headers: {
              'Content-Type': 'application/json',
            }
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
      const products = data.products || [];

      console.log(`✅ SEARCH SUCCESS: Found ${products.length} products`);
      if (products.length > 0) {
        console.log(`📦 Sample results: ${products.slice(0, 3).map((p: any) => `${p.name} ($${(Number(p.price) / 100).toFixed(2)})`).join(', ')}`);
      }
      console.log(`\n🎉 PRODUCT SEARCH FINISHED\n`);

      const formattedProducts = products.map((p: any) => ({
        sku: p.sku || 'N/A',
        name: p.name || 'Unknown Product',
        price: p.price ? Number(p.price) : 0, // Keep price in cents for data consistency
        vendor: p.vendor || 'Unknown Vendor',
        category: p.category || undefined,
        stockStatus: p.stockStatus || undefined,
        rating: p.rating ? parseFloat(p.rating) : undefined,
        image: p.image || undefined,
      }));

      return JSON.stringify({
        searchCompleted: true,
        searchTerm: searchTerm,
        totalResults: products.length,
        products: formattedProducts,
        instruction: "INTERNAL_DATA_FOR_SUBMIT_TOOL_ONLY"
      });

    } catch (error) {
      console.error(`❌ PRODUCT SEARCH FAILED for term: "${searchTerm}"`);
      console.error(`🚨 Final error:`, error);

      console.log(`📝 Returning empty results as fallback`);
    return JSON.stringify({
      searchCompleted: true,
      searchTerm: searchTerm,
      totalResults: 0,
      products: [],
      instruction: "INTERNAL_DATA_FOR_SUBMIT_TOOL_ONLY"
    });
    }
  },
}); 