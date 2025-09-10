import { z } from "zod";

// Schema for search results submission
export const searchResultsSchema = z.object({
  success: z.boolean().describe("Whether the search was successful"),
  searchTerm: z.string().describe("The search term used"),
  totalResults: z.number().describe("Total number of products found"),
  products: z.array(z.object({
    sku: z.string(),
    name: z.string(),
    price: z.number(),
    vendor: z.string(),
    category: z.string().optional(),
    stockStatus: z.string().optional(),
    rating: z.number().optional(),
    image: z.string().optional(),
  })).describe("Array of product results"),
});

// Schema for analysis results submission  
export const analysisResultsSchema = z.object({
  success: z.boolean().describe("Whether the analysis was successful"),
  analysisType: z.string().describe("Type of analysis performed"),
  results: z.object({
    summary: z.string(),
    insights: z.array(z.string()),
    recommendations: z.array(z.string()),
  }).describe("Analysis results and insights"),
}); 