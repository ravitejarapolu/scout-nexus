import { tool } from "ai";
import { z } from "zod";

// Type definitions
interface PurchaseItem {
  name: string;
  sku: string;
  vendor: string;
  type: string;
  category: string;
  brand: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchaseDate: string;
  image: string;
  rating: number;
  stockStatus?: string;
  shippingInfo?: string;
  uom?: string;
}

interface Purchase {
  poNumber: string;
  poDate: string;
  poStatus: string;
  vendor: string;
  items: PurchaseItem[];
}

interface PropertyHistory {
  name: string;
  address: string;
  purchases: Purchase[];
}

// Demo purchase history data for the current property
const createPropertyPurchaseHistory = (propertyName: string, propertyAddress: string): PropertyHistory => ({
  name: propertyName,
  address: propertyAddress,
  purchases: [
      {
        poNumber: "PO-01-2024-000025",
        poDate: "2025-06-01",
        poStatus: "Completed",
        vendor: "Ferguson Facilities Supply",
        items: [
          {
            name: "Foundations® Single Handle Centerset Bathroom Sink Faucet in Chrome",
            sku: "3863397",
            vendor: "Chadwell Supply",
            type: "faucet",
            category: "bathroom",
            brand: "Delta Faucet",
            quantity: 2,
            unitPrice: 12341,
            totalPrice: 24682,
            purchaseDate: "2024-11-15",
            image: "https://i.ferg-img.com/i/fergusonprod/3863397_2158125_lifestyle_view?fmt=auto",
            rating: 4.8
          }
        ]
      },
      {
        poNumber: "PO-01-2024-000025",
        poDate: "2025-05-20",
        poStatus: "Completed",
        vendor: "Ferguson Facilities Supply",
        items: [
          {
            name: "Orrs Two Handle Centerset Bathroom Sink Faucet in Chrome",
            sku: "10161812",
            vendor: "Chadwell Supply",
            type: "faucet",
            category: "bathroom",
            brand: "Orrs Faucet",
            quantity: 1,
            unitPrice: 17756,
            totalPrice: 17756,
            purchaseDate: "2024-11-15",
            image: "https://i.ferg-img.com/i/fergusonprod/10161812_12780985_primary?fmt=auto",
            rating: 4.7
          }
        ]
      },
      {
        poNumber: "PO-01-2024-000028",
        poDate: "2024-10-20",
        poStatus: "Completed",
        vendor: "Chadwell Supply",
        items: [
          {
            name: "Tecopa Single Handle Pull Down Kitchen Faucet in Matte Black",
            sku: "10176162",
            vendor: "Chadwell Supply",
            type: "faucet",
            category: "kitchen",
            brand: "Tecopa",
            quantity: 1,
            unitPrice: 20115,
            totalPrice: 20115,
            purchaseDate: "2024-10-20",
            image: "https://i.ferg-img.com/i/fergusonprod/10176162_12027993_lifestyle_view?fmt=auto",
            rating: 4.5
          },
          {
            name: "Simplice™ Single Handle Pull Down Kitchen Faucet in Polished Chrome",
            sku: "3631560",
            vendor: "Chadwell Supply",
            type: "faucet",
            category: "kitchen",
            brand: "Kohler",
            quantity: 1,
            unitPrice: 28518,
            totalPrice: 28518,
            purchaseDate: "2024-10-20",
            image: "https://i.ferg-img.com/i/fergusonprod/3631560_762580_left_view?fmt=auto",
            rating: 4.0
          }
        ]
      },
      {
        poNumber: "PO-01-2024-000031",
        poDate: "2024-09-10",
        poStatus: "Completed",
        vendor: "Ferguson Facilities Supply",
        items: [
          {
            name: "Frigidaire 17.6 cu. ft. Top Mount Freezer Refrigerator in Brushed Steel",
            sku: "9808147",
            vendor: "Chadwell Supply",
            type: "refrigerator",
            category: "appliance",
            brand: "Frigidaire",
            quantity: 3,
            unitPrice: 213499,
            totalPrice: 640497,
            purchaseDate: "2024-09-10",
            image: "https://api.ferguson.com/dar-step-service/Query?ASSET_ID=3246503&USE_TYPE=ATG_PRIMARY_STANDARD_IMAGE&PRODUCT_ID=4742402&dARImageVersion=08222025132853",
            rating: 4.6
          }
        ]
      }
    ]
});

export const propertyPurchaseHistoryTool = (baseUrl: string) => tool({
  description: `Search and display purchase history for properties. This tool handles queries about previously purchased items like faucets and refrigerators.`,
  parameters: z.object({
    action: z.enum(['search_by_type', 'search_property_purchases']).describe('Action to perform'),
    propertyName: z.string().describe('Name of the current property'),
    propertyAddress: z.string().describe('Address of the current property'),
    itemType: z.string().optional().describe('Type of item to search (faucet, refrigerator, etc.)'),
    limit: z.number().optional().describe('Number of items to return'),
  }),
  execute: async ({ action, propertyName, propertyAddress, itemType, limit }) => {
    console.log(`🏢 PROPERTY PURCHASE HISTORY - Action: ${action}, Property: ${propertyName}`);
    
    // Create property history for the current property
    const propertyHistory = createPropertyPurchaseHistory(propertyName, propertyAddress);
    
    switch (action) {
      
      case 'search_by_type': {
        console.log(`🔍 Searching for ${itemType} in ${propertyName}`);
        const allPurchases: PurchaseItem[] = [];
        
        // Collect all purchases of the specified type from the current property
        propertyHistory.purchases.forEach(po => {
          po.items.forEach(item => {
            if (item.type === itemType) {
              allPurchases.push({
                ...item,
                poNumber: po.poNumber,
                poDate: po.poDate
              } as PurchaseItem & { poNumber: string; poDate: string });
            }
          });
        });
        
        // Sort by purchase date (newest first)
        allPurchases.sort((a, b) => 
          new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime()
        );
        
        // Apply limit if specified (default to 6 for speed)
        const defaultLimit = limit || 6;
        const limitedPurchases = allPurchases.slice(0, defaultLimit);
        
        // Return purchases with product details from our mock data
        const purchasesWithDetails = limitedPurchases.map(purchase => ({
          ...purchase,
          image: purchase.image || `/placeholder.svg?text=${encodeURIComponent(purchase.name.substring(0, 20))}`,
          stockStatus: purchase.stockStatus || 'I',
          rating: purchase.rating || 4.5,
          shippingInfo: purchase.shippingInfo || 'Ships in 3-5 days',
          uom: purchase.uom || 'EA'
        }));
        
        return JSON.stringify({
          type: "PURCHASE_HISTORY_RESULTS",
          itemType: itemType,
          propertyName: propertyName,
          propertyAddress: propertyAddress,
          message: `Found ${limitedPurchases.length} ${itemType}${limitedPurchases.length !== 1 ? 's' : ''} from ${propertyName}'s purchase history:`,
          purchases: purchasesWithDetails,
          totalFound: allPurchases.length,
          showing: limitedPurchases.length
        });
      }
      
      case 'search_property_purchases': {
        console.log(`🏢 Getting purchase history for ${propertyName}`);
        
        // Filter by item type if specified
        const allItems: (PurchaseItem & { poNumber: string; poDate: string })[] = [];
        propertyHistory.purchases.forEach(po => {
          po.items.forEach(item => {
            if (!itemType || item.type === itemType) {
              allItems.push({
                ...item,
                poNumber: po.poNumber,
                poDate: po.poDate
              });
            }
          });
        });
        
        // Sort by purchase date (newest first)
        allItems.sort((a, b) => 
          new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime()
        );
        
        // Limit items for speed (max 12 items per property)
        const limitedItems = allItems.slice(0, 12);
        
        // Return items with product details from our mock data
        const itemsWithDetails = limitedItems.map(item => ({
          ...item,
          image: item.image || `/placeholder.svg?text=${encodeURIComponent(item.name.substring(0, 20))}`,
          stockStatus: item.stockStatus || 'I',
          rating: item.rating || 4.5,
          shippingInfo: item.shippingInfo || 'Ships in 3-5 days',
          uom: item.uom || 'EA'
        }));
        
        return JSON.stringify({
          type: "PROPERTY_PURCHASE_HISTORY",
          propertyName: propertyName,
          propertyAddress: propertyAddress,
          message: itemType 
            ? `${itemType.charAt(0).toUpperCase() + itemType.slice(1)} purchase history for ${propertyName}:`
            : `Complete purchase history for ${propertyName}:`,
          purchases: itemsWithDetails,
          totalItems: itemsWithDetails.length
        });
      }
      
      default:
        return JSON.stringify({
          type: "ERROR",
          message: "Invalid action specified."
        });
    }
  },
});
