import { tool } from "ai";
import { z } from "zod";

export const optimizationSelectionTool = (baseUrl: string) => tool({
  description: `Prompt the user to select optimization preferences before analyzing product comparison. This tool should be called when a PRODUCT_COMPARISON_REQUEST is received to gather user preferences for the analysis.`,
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
    console.log(`🎯 OPTIMIZATION SELECTION TOOL TRIGGERED`);
    console.log(`📋 Product: ${productName} (SKU: ${productSku}) - $${productPrice}`);

    // Return a simple prompt for the user to choose between shipping or cost
    return JSON.stringify({
      type: "OPTIMIZATION_CHOICE_REQUIRED",
      product: {
        name: productName,
        sku: productSku,
        price: productPrice,
        vendor: productVendor,
        uom: productUom || 'EA',
        stockStatus: stockStatus || 'I',
        category: category || 'General'
      },
      message: `I'm analyzing **${productName}** for you. What's your main priority for this product comparison?

**Please choose one option:**
- **🚚 Shipping**: Find alternatives with faster delivery and better availability
- **💰 Cost**: Find the most affordable alternatives with similar quality

Just reply with "shipping" or "cost" and I'll proceed with the analysis.`,
      requiresUserInput: true,
      options: ["shipping", "cost"]
    });
  },
}); 