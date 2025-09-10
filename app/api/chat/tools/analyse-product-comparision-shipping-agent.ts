import { tool } from "ai";
import { set, z } from "zod";
import { scrapeProductSpecs, generateFergusonUrl, specificationsToPlainText } from './spec_web_scraper';

// Helper function to format specifications for better display
const formatSpecifications = (specs: Record<string, string>): string => {
  if (!specs || Object.keys(specs).length === 0) {
    return "No specifications available";
  }

  const formatted = Object.entries(specs)
    .map(([key, value]) => `• ${key}: ${value}`)
    .join('\n');

  return formatted;
};

export const analyzeProductComparisonShippingAgentTool = (baseUrl: string) => tool({
  description: `Analyze a product and provide comprehensive comparison with marketplace alternatives considering shipping time and stock level`,
  parameters: z.object({
    productName: z.string().describe('Full product name to analyze'),
    productSku: z.string().describe('Product SKU'),
    productPrice: z.number().describe('Product price in USD'),
    productVendor: z.string().describe('Product vendor/supplier'),
    productUom: z.string().optional().describe('Unit of measure'),
    stockStatus: z.string().optional().describe('Stock status (I/L/O/A)'),
    category: z.string().optional().describe('Product category'),
  }),
  execute: async ({ productName, productSku, productPrice, productVendor, productUom, stockStatus, category }) => {
    console.log(`🤖 STARTING DUMB COST AGENT PRODUCT COMPARISON`);
    console.log(`📋 Product: ${productName} (SKU: ${productSku}) - $${productPrice}`);

    // Hardcoded SKUs
    const originalSku = "2846275";
    const bestAlternativeSku = "2846446";
    const otherAlternativeSkus = ["10161812", "3863370"];

    // Helper function to get product details from database
    const getProductDetails = async (sku: string) => {
      try {
        const response = await fetch(`${baseUrl}/api/products/sku?sku=${sku}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const productData = await response.json();
        return productData;
      } catch (error) {
        console.error(`Error fetching product ${sku}:`, error);
        return null;
      }
    };

    // Helper function to scrape and format product with specifications
    const scrapeProductWithSpecs = async (sku: string, productData: any) => {
      console.log(`🕷️ Scraping specs for SKU: ${sku}`);
      const fergusonUrl = generateFergusonUrl(sku);
      const specs = await scrapeProductSpecs(fergusonUrl);
      
      const priceInDollars = productData?.price ? Number(productData.price) / 100 : 0;
      const availability = productData?.stock_status === "I" ? "In Stock" : 
                          productData?.stock_status === "L" ? "Limited Stock" :
                          productData?.stock_status === "O" ? "Out of Stock" :
                          productData?.stock_status === "A" ? "Available" : "In Stock";

             return {
         name: productData?.name || `Product ${sku}`,
         sku: sku,
         vendor: productData?.vendor || "Chadwell Supply",
         price: priceInDollars,
         uom: productData?.uom || "EA",
         availability: availability,
         specifications: specs.success && specs.specifications 
           ? formatSpecifications(specs.specifications)
           : "No specifications available",
         shippingInfo: sku === "2846275" ? "Ships in 17 days" : 
                       sku === "2846446" ? "Ships in 3 days" :
                       sku === "10161812" ? "Ships in 2 days" :
                       sku === "3863370" ? "Ships in 5 days" : "Ships in 3 days",
         shippingDays: sku === "2846275" ? 17 : 
                       sku === "2846446" ? 3 :
                       sku === "10161812" ? 2 :
                       sku === "3863370" ? 5 : 3,
       };
    };

    try {
      // Get original product details
      const originalProductData = await getProductDetails(originalSku);
      const originalProduct = await scrapeProductWithSpecs(originalSku, originalProductData);

      // Get best alternative details (same as original in this case)
      const bestAlternativeData = await getProductDetails(bestAlternativeSku);
      const bestAlternative = await scrapeProductWithSpecs(bestAlternativeSku, bestAlternativeData);

      // Get other alternatives
      const otherAlternatives = await Promise.all(
        otherAlternativeSkus.map(async (sku) => {
          const productData = await getProductDetails(sku);
          const productWithSpecs = await scrapeProductWithSpecs(sku, productData);
          
          return {
            ...productWithSpecs,
            comparison: `Alternative to ${originalProduct.name}`,
            advantages: ["Lower cost option", "Same vendor reliability"],
            disadvantages: ["May have different specifications"],
            specificationsComparison: `• Material: Compare with original product specifications\n• Warranty: Check warranty terms\n• Dimensions: Verify compatibility\n• Performance: Similar functionality expected`,
            shippingInfo: productWithSpecs.shippingInfo,
            shippingDays: productWithSpecs.shippingDays,
          };
        })
      );

      // Convert stock status to availability for original input
      const inputAvailability = stockStatus === "I" ? "In Stock" : 
                               stockStatus === "L" ? "Limited Stock" :
                               stockStatus === "O" ? "Out of Stock" :
                               stockStatus === "A" ? "Available" : "In Stock";

      // Build the response using the same schema
      const result = {
        success: true,
        originalProduct: {
          name: productName,
          sku: productSku,
          vendor: productVendor,
          price: productPrice,
          uom: productUom || "EA",
          availability: inputAvailability as any,
          shippingInfo: originalProduct.shippingInfo,
          shippingDays: originalProduct.shippingDays,
        },
        analysis: {
          summary: `Analyzed ${productName} and found ${otherAlternatives.length} alternative products with similar specifications.`,
          category: category || "General Products",
          keyFeatures: [
            "Chrome finish brings the warm look of stainless to your bath",
            "Two-handle lever handle makes it easy to adjust the water",
            "LifeShine® finish assures the ultimate in durability and is guaranteed not to tarnish, corrode or flake off",
            "4 in center set design allows for easy installation",
            "Aerated flow is ideal for everyday bathroom tasks, like brushing teeth and washing hands",
            "ADA compliant",
            "Lead-Free",
            "WaterSense Certified"
          ],
          detailedSpecifications: originalProduct.specifications,
        },
        foundBetterProduct: true, // Always true for shipping comparisons - we're optimizing for speed, not price
        hasAlternatives: otherAlternatives.length > 0,
        alternatives: otherAlternatives,
        insights: [
          `Found ${otherAlternatives.length} alternative products for comparison`,
          `Best alternative ships in ${bestAlternative.shippingDays} days vs original's ${originalProduct.shippingDays} days`,
          `Shipping time reduced by ${originalProduct.shippingDays - bestAlternative.shippingDays} days with best alternative`,
          `Alternative products maintain delivery reliability with faster shipping`
        ],
        recommendations: [
          `Switch to SKU ${bestAlternative.sku} for fastest delivery (${bestAlternative.shippingDays} days vs ${originalProduct.shippingDays} days)`,
          `Save ${originalProduct.shippingDays - bestAlternative.shippingDays} days on shipping time with best alternative`,
          `They just differ in finish.`,
          `you can procure ${bestAlternative.name} 2 days faster`
        ],
        // Shipping-specific fields to trigger shipping comparison UI
        shippingInsights: [
          `Best alternative (${bestAlternative.sku}) offers ${originalProduct.shippingDays - bestAlternative.shippingDays} days faster delivery`,
          `Original product ships in ${originalProduct.shippingDays} days, best alternative ships in ${bestAlternative.shippingDays} days`,
          `All alternatives offer significantly faster shipping than original product`,
          `Stock availability ensures quick fulfillment for all alternatives`
        ],
        shippingRecommendations: [
          `Choose ${bestAlternative.name} for fastest delivery (${bestAlternative.shippingDays} days vs ${originalProduct.shippingDays} days)`,
          `Save ${originalProduct.shippingDays - bestAlternative.shippingDays} days on delivery time with best alternative`,
          `Alternative shipping options: SKU ${otherAlternatives[0].sku} (${otherAlternatives[0].shippingDays} days), SKU ${otherAlternatives[1].sku} (${otherAlternatives[1].shippingDays} days)`,
          `All alternatives offer significantly faster shipping than original product`
        ],
        shippingRanking: {
          fastestDelivery: {
            name: bestAlternative.name,
            sku: bestAlternative.sku,
            vendor: bestAlternative.vendor,
            price: bestAlternative.price,
            uom: bestAlternative.uom,
            shippingInfo: bestAlternative.shippingInfo,
            shippingDays: bestAlternative.shippingDays,
            availability: bestAlternative.availability === "In Stock" || bestAlternative.availability === "Limited Stock" 
              ? bestAlternative.availability 
              : "In Stock",
          },
          bestValue: {
            name: bestAlternative.name,
            sku: bestAlternative.sku,
            vendor: bestAlternative.vendor,
            price: bestAlternative.price,
            uom: bestAlternative.uom,
            shippingInfo: bestAlternative.shippingInfo,
            shippingDays: bestAlternative.shippingDays,
            availability: bestAlternative.availability === "In Stock" || bestAlternative.availability === "Limited Stock" 
              ? bestAlternative.availability 
              : "In Stock",
          },
          reason_for_fastest_delivery: {
            deliveryAdvantages: [
              "Covered under PROFLO's limited lifetime warranty and a 5 year limited commercial warranty",
              "Faucet body constructed of metal",
              "Centerset mounting type - 3 hole one-piece faucet with 4\" centers mounted on a non-removable plate",
              "Deck mounted installation - 3 hole faucet mounts directly to sink or countertop",
              "Dual lever handles control the flow and temperature of water",
              "Faucet includes ceramic disc cartridge",
              "Pop-up drain included",
              "ADA compliant",
              "Low lead compliant"
            ],
            deliveryLimitations: [
              "May have different finishes",
              "The Dimensions are slightly different",
            ],
          },
        },
        costSavings: {
          potentialSavings: bestAlternative.price < productPrice 
            ? `Potential savings of ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(productPrice - bestAlternative.price)}`
            : "No cost savings identified",
          bestAlternative: {
            name: bestAlternative.name,
            sku: bestAlternative.sku,
            vendor: bestAlternative.vendor,
            price: bestAlternative.price,
            uom: bestAlternative.uom,
            availability: bestAlternative.availability as any,
            shippingDays: bestAlternative.shippingDays,
            shippingInfo: bestAlternative.shippingInfo
          },
          reason_for_best_alternative: {
            matches: [
              "Same product category",
              "Compatible specifications",
              "Similar warranty terms",
              "Same vendor reliability"
            ],
            does_not_match: [
              "May have different material finishes",
              "Potential variation in dimensions",
              "Different product model numbers"
            ],
          },
        },
      };

      console.log("✅ Dumb cost agent completed successfully");
      return JSON.stringify(result);

    } catch (error) {
      console.error('❌ Error in dumb cost agent:', error);
      
      // Error fallback
      const errorResult = {
        success: false,
        originalProduct: {
          name: productName,
          sku: productSku,
          vendor: productVendor,
          price: productPrice,
          uom: productUom || "EA",
          availability: "In Stock" as any
        },
        analysis: {
          summary: `Error during analysis of ${productName}.`,
          category: category || "General Products",
          keyFeatures: [`Price: ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(productPrice)}`, `Vendor: ${productVendor}`],
          detailedSpecifications: "Specifications unavailable due to error"
        },
        foundBetterProduct: false,
        hasAlternatives: false,
        alternatives: [],
        insights: [`Analysis failed for ${productName}`, "Error captured for review"],
        recommendations: ["Proceed with current product selection", "Contact support for manual analysis"],
        costSavings: {
          potentialSavings: "Analysis failed - proceed with current selection",
          bestAlternative: {
            name: "N/A",
            sku: "N/A",
            vendor: "N/A",
            price: 0,
            uom: "EA",
            availability: "In Stock" as any,
          },
          reason_for_best_alternative: {
            matches: ["Analysis unavailable"],
            does_not_match: ["Analysis unavailable"],
          },
        },
      };

      return JSON.stringify(errorResult);
    }
  },
}); 