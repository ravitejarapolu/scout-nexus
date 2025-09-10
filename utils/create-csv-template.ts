// I want to turn a List of purchase orders into a CSV file with the following columns:
// PO_DATE,PO_NO,ENCUMBRANCE_DATE,USE_COMPANYADDR,VENDOR_ID,BILLTO_CONTACTNAME,H_SHIPTO_CONTACTNAME,BLANKET_PO,BLANKET_PO_TYPE,EXPIRY_DATE,DESCRIPTION,LINE_ENTRY_TYPE,LINE_NO,LOCATION_ID,ACCT_NO,UNIT_NO,ITEM_DESCRIPTION,SKU,UOMID,QUANTITY,PRICE,NO_TAX,TAX_AMOUNT,SHIPPING_AMOUNT,DISCOUNT_AMOUNT,SHIPTO_CONTACTNAME,MEMO

import { PurchaseOrder, LineItem } from "@/types";

export const createCsvTemplate = (purchaseOrders: PurchaseOrder[]) => {
  // CSV Headers based on po-template.csv
  const headers = [
    'PO_DATE',
    'PO_NO', 
    'ENCUMBRANCE_DATE',
    'USE_COMPANYADDR',
    'VENDOR_ID',
    'ACTION',
    'BILLTO_CONTACTNAME',
    'H_SHIPTO_CONTACTNAME',
    'BLANKET_PO',
    'BLANKET_PO_TYPE',
    'EXPIRY_DATE',
    'DESCRIPTION',
    'LINE_ENTRY_TYPE',
    'LINE_NO',
    'LOCATION_ID',
    'ACCT_NO',
    'UNIT_NO',
    'ITEM_DESCRIPTION',
    'SKU',
    'UOMID',
    'QUANTITY',
    'PRICE',
    'NO_TAX',
    'TAX_AMOUNT',
    'SHIPPING_AMOUNT',
    'DISCOUNT_AMOUNT',
    'SHIPTO_CONTACTNAME',
    'DEPARTMENTID',
    'SERVICEREQUEST',
    'MEMO',
    'JOB_NAME',
    'JOB_COST_CODE',
    'JOB_UNIT',
    'STANDARDPOENTRY_'
  ];

  const csvRows: string[] = [];
  csvRows.push(headers.join(','));

  purchaseOrders.forEach((po) => {
    // If no line items, create one row with PO info
    if (!po.lineItems || po.lineItems.length === 0) {
      const row = createCsvRow(po, null, 1);
      csvRows.push(row);
    } else {
      // Create a row for each line item
      po.lineItems.forEach((lineItem: LineItem, index: number) => {
        const row = createCsvRow(po, lineItem, index + 1);
        csvRows.push(row);
      });
    }
  });

  return csvRows.join('\n');
};

const createCsvRow = (po: PurchaseOrder, lineItem: LineItem | null, lineNo: number): string => {
  // Format date helper
  const formatDate = (date: string | Date | null | undefined): string => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0]; // YYYY-MM-DD format
  };

  // Escape CSV values (handle commas, quotes)
  const escapeCsvValue = (value: any): string => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const row = [
    // PO_DATE - Required
    escapeCsvValue(formatDate(po.date || po.orderDate)),
    
    // PO_NO - Required  
    escapeCsvValue(po.orderNumber || po.id),
    
    // ENCUMBRANCE_DATE - Required (same as PO date for now)
    escapeCsvValue(formatDate(po.date || po.orderDate)),
    
    // USE_COMPANYADDR - Optional (default false)
    escapeCsvValue('F'),
    
    // VENDOR_ID - Required
    escapeCsvValue(po.vendor || po.supplier || ''),
    
    // ACTION - Optional (empty for Post, Draft for draft)
    escapeCsvValue(po.status === 'Draft' ? 'Draft' : ''),
    
    // BILLTO_CONTACTNAME - Required if USE_COMPANYADDR is T
    escapeCsvValue(po.company || 'CLK MULTIFAMILY MANAGEMENT'),
    
    // H_SHIPTO_CONTACTNAME - Optional
    escapeCsvValue(po.shippingInfo?.address || ''),
    
    // BLANKET_PO - Optional (default false, user requested to exclude)
    escapeCsvValue('F'),
    
    // BLANKET_PO_TYPE - Optional (only if blanket PO enabled)
    escapeCsvValue(''),
    
    // EXPIRY_DATE - Optional (only if blanket PO enabled)
    escapeCsvValue(''),
    
    // DESCRIPTION - Optional
    escapeCsvValue(po.notes || po.buyerNotes || ''),
    
    // LINE_ENTRY_TYPE - Required (Standard as requested)
    escapeCsvValue('Standard'),
    
    // LINE_NO - Required (incrementing number)
    escapeCsvValue(lineNo),
    
    // LOCATION_ID - Optional
    escapeCsvValue(po.propertyId || ''),
    
    // ACCT_NO - Required (GL Account)
    escapeCsvValue(lineItem?.glcode || ''),
    
    // UNIT_NO - Optional
    escapeCsvValue(lineItem?.unitNumber || ''),
    
    // ITEM_DESCRIPTION - Required
    escapeCsvValue(lineItem?.description || 'General Purchase Order Item'),
    
    // SKU - Optional
    escapeCsvValue(lineItem?.sku || ''),
    
    // UOMID - Optional
    escapeCsvValue(lineItem?.uom || 'EA'),
    
    // QUANTITY - Required
    escapeCsvValue(lineItem?.quantity || 1),
    
    // PRICE - Required
    escapeCsvValue(lineItem?.price || po.totalAmount || 0),
    
    // NO_TAX - Optional
    escapeCsvValue(lineItem?.non_taxable ? 'T' : 'F'),
    
    // TAX_AMOUNT - Required if NO_TAX is F
    escapeCsvValue(lineItem?.non_taxable ? 0 : (po.tax || 0)),
    
    // SHIPPING_AMOUNT - Optional
    escapeCsvValue(po.shipping || 0),
    
    // DISCOUNT_AMOUNT - Optional
    escapeCsvValue(0),
    
    // SHIPTO_CONTACTNAME - Optional (required if H_SHIPTO_CONTACTNAME not provided)
    escapeCsvValue(po.shippingInfo?.address || po.propertyInfo?.address || ''),
    
    // DEPARTMENTID - Optional (as requested)
    escapeCsvValue(''),
    
    // SERVICEREQUEST - Optional
    escapeCsvValue(''),
    
    // MEMO - Optional
    escapeCsvValue(lineItem?.description || po.notes || ''),
    
    // JOB_NAME - Optional (only for Job Cost type, user requested to exclude)
    escapeCsvValue(''),
    
    // JOB_COST_CODE - Optional (only for Job Cost type, user requested to exclude)
    escapeCsvValue(''),
    
    // JOB_UNIT - Optional (only for Job Cost type, user requested to exclude)
    escapeCsvValue(''),
    
    // STANDARDPOENTRY_ - Optional
    escapeCsvValue('')
  ];

  return row.join(',');
};

// Helper function to download CSV
export const downloadCsv = (csvContent: string, filename: string = 'purchase-orders.csv') => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

