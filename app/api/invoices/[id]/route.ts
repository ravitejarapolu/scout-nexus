import { NextRequest, NextResponse } from 'next/server'

// Import the invoices data
const invoicesData = [
    {
        "id": "cmc479vot0009kpz8244cjr15",
        "date": "2025-06-20 02:38:01.069",
        "totalAmount": 589898,
        "vendor": "Chadwell Supply",
        "items": 3,
        "propertyId": "01",
        "propertyName": "Atlas At Goodlett",
        "createdBy": "Alex Johnson",
        "lastUpdated": "2025-06-25 15:34:17.279",
        "approvedBy": null,
        "notes": "",
        "company": "CLK MULTIFAMILY MANAGEMENT",
        "wtn": "7789783",
        "orderNumber": "",
        "orderDate": "2025-06-20 00:00:00",
        "reportDate": "2025-06-20 00:00:00",
        "status": "Review Invoice",
        "orderedBy": "Alex Johnson",
        "supplier": "Chadwell Supply",
        "ledgerType": "Expense",
        "subtotal": 5898.98,
        "shipping": 0,
        "tax": 412.93,
        "grandTotal": 6311.91,
        "buyerNotes": "",
        "mirn": "",
        "orderRouting": {
            "person": "system",
            "comment": "Invoice received from Chadwell Supply",
            "deadline": "07/02/2025 23:59",
            "currentEvent": "Review Invoice"
        },
        "lineItems": [{
            "id": "cmc479vot000akpz86v717gux",
            "purchaseOrderId": "cmc479vot0009kpz8244cjr15",
            "sku": "1583348",
            "price": 2599.99,
            "description": "LG LTG4715BD Gas Range",
            "uom": "EA",
            "glcode": "6230",
            "glDescription": "R & M - STOVES",
            "unitNumber": "312",
            "non_taxable": true,
            "quantity": 1,
            "is_deleted": false,
            "createdAt": "2025-06-20 02:38:01.133",
            "updatedAt": "2025-06-25 14:28:20.216"
        }, {
            "id": "cmc479vot000bkpz8vdiwm6j0",
            "purchaseOrderId": "cmc479vot0009kpz8244cjr15",
            "sku": "9518151",
            "price": 1999.99,
            "description": "Whirlpool WFG550S0HZ Gas Range",
            "uom": "EA",
            "glcode": "6230",
            "glDescription": "R & M - STOVES",
            "unitNumber": "312",
            "non_taxable": true,
            "quantity": 1,
            "is_deleted": false,
            "createdAt": "2025-06-20 02:38:01.133",
            "updatedAt": "2025-06-25 14:28:28.325"
        }, {
            "id": "cmc479vot000ckpz85s9qj0a1",
            "purchaseOrderId": "cmc479vot0009kpz8244cjr15",
            "sku": "4356183",
            "price": 1299,
            "description": "Viking 7 Series Range",
            "uom": "EA",
            "glcode": "6230",
            "glDescription": "R & M - STOVES",
            "unitNumber": "612",
            "non_taxable": true,
            "quantity": 1,
            "is_deleted": false,
            "createdAt": "2025-06-20 02:38:01.133",
            "updatedAt": "2025-06-25 14:28:36.843"
        }],
        "orderHistory": [
            {
                "date": "2025-06-25T15:34:17.277Z",
                "event": "Status updated to Review Invoice",
                "person": "system"
            },
            {
                "date": "2025-06-25T15:34:17.277Z",
                "event": "Invoice sent on 06/25/2025",
                "person": "system"
            },
            {
                "date": "2025-06-25T15:34:17.277Z",
                "event": "Review Invoice",
                "person": "George Williams"
            },
            {
                "date": "2025-06-25T15:34:13.664Z",
                "event": "Waiting",
                "person": "George Williams"
            },
            {
                "date": "2025-06-25T14:31:58.920Z",
                "event": "Approved",
                "person": "Current User"
            },
            {
                "date": "2025-06-25T14:28:40.095Z",
                "event": "Pending",
                "person": "George Williams"
            }
        ],
        "invoiceDetails": {
            "mirn": "180079248",
            "fileUrl": "/placeholder-invoice.pdf",
            "invoiceTax": 412.9286,
            "invoiceDate": "2025-06-25",
            "invoiceAmount": 6311.9086,
            "invoiceNumber": "INV-20250625-018",
            "invoiceStatus": "Review Invoice",
            "invoiceShipping": 0,
            "invoiceSubtotal": 5898.98,
            "invoiceLineItems": [
                {
                    "id": "cmc479vot000akpz86v717gux",
                    "ext": 2599.99,
                    "sku": "1583348",
                    "unit": "EA",
                    "price": 2599.99,
                    "quantity": 1,
                    "nontaxable": true,
                    "description": "LG LTG4715BD Gas Range"
                },
                {
                    "id": "cmc479vot000bkpz8vdiwm6j0",
                    "ext": 1999.99,
                    "sku": "9518151",
                    "unit": "EA",
                    "price": 1999.99,
                    "quantity": 1,
                    "nontaxable": true,
                    "description": "Whirlpool WFG550S0HZ Gas Range"
                },
                {
                    "id": "cmc479vot000ckpz85s9qj0a1",
                    "ext": 1299,
                    "sku": "4356183",
                    "unit": "EA",
                    "price": 1299,
                    "quantity": 1,
                    "nontaxable": true,
                    "description": "Viking 7 Series Range"
                }
            ],
            "invoiceGrandTotal": 6311.9086
        },
        "shippingInfo": {
            "fax": "(225) 291 9986",
            "zip": "70809",
            "city": "BATON ROUGE",
            "phone": "(225) 291 9986",
            "state": "LA",
            "address": "10707 INDUSTRIPLEX BLV"
        },
        "propertyInfo": {
            "fax": "(225) 291 9986",
            "zip": "38016",
            "city": "Cordova",
            "phone": "(225) 291 9986",
            "state": "TN",
            "address": "7435 Goodlett Farms Pkwy"
        },
        "supplierInfo": {
            "name": "Chadwell Supply",
            "phone": "1-888-341-2423",
            "address": "5115 Joanne Kearney Blvd",
            "city": "Tampa",
            "state": "FL",
            "zip": "33619",
            "email": "CreditEDITeam@chadwellsupply.com"
        },
        "is_deleted": false,
        "createdAt": "2025-06-20 02:38:01.133",
        "updatedAt": "2025-06-25 15:34:17.279"
    },
    {
        "id": "cmc8gyv2y0000kp0p1pt3wvw9",
        "date": "2025-06-23 02:20:27.207",
        "totalAmount": 24988,
        "vendor": "Chadwell Supply",
        "items": 3,
        "propertyId": "01",
        "propertyName": "Atlas At Goodlett",
        "createdBy": "Alex Johnson",
        "lastUpdated": "2025-06-23 02:39:48.187",
        "approvedBy": null,
        "notes": "",
        "company": "CLK MULTIFAMILY MANAGEMENT",
        "wtn": "7789783",
        "orderNumber": "",
        "orderDate": "2025-06-23 00:00:00",
        "reportDate": "2025-06-23 00:00:00",
        "status": "Completed",
        "orderedBy": "Alex Johnson",
        "supplier": "Chadwell Supply",
        "ledgerType": "Expense",
        "subtotal": 24988,
        "shipping": 0,
        "tax": 1749,
        "grandTotal": 26737,
        "buyerNotes": "",
        "mirn": "",
        "orderRouting": {
            "person": "system",
            "comment": "Invoice received from Chadwell Supply",
            "deadline": "06/29/2025 23:59",
            "currentEvent": "Review Invoice"
        },
        "orderHistory": [
            {
                "date": "2025-06-23T02:39:48.186Z",
                "event": "Completed",
                "person": "Alex Johnson"
            },
            {
                "date": "2025-06-23T02:24:28.186Z",
                "event": "Pending Send",
                "person": "Current User",
                "comments": "Invoice review completed and approved for sending"
            },
            {
                "date": "2025-06-23T02:23:09.763Z",
                "event": "Invoice Sent",
                "person": "system"
            },
            {
                "date": "2025-06-23T02:23:09.763Z",
                "event": "Review Invoice",
                "person": "George Williams"
            },
            {
                "date": "2025-06-23T02:23:02.276Z",
                "event": "Waiting",
                "person": "George Williams"
            },
            {
                "date": "2025-06-23T02:22:31.870Z",
                "event": "Approved",
                "person": "George Williams"
            },
            {
                "date": "2025-06-23T02:21:57.693Z",
                "event": "Pending",
                "person": "George Williams"
            }
        ],
        "invoiceDetails": {
            "mirn": "211001102",
            "fileUrl": "/placeholder-invoice.pdf",
            "invoiceTax": 24.78746130114316,
            "invoiceDate": "2025-06-23",
            "invoiceNumber": "INV-20250623-547",
            "invoiceStatus": "Review Invoice",
            "invoiceShipping": 0,
            "invoiceSubtotal": 291.6171917781548,
            "invoiceLineItems": [
                {
                    "id": "cmc8gyv2y0001kp0pk7u1vl9x",
                    "ext": 0,
                    "sku": "4479565",
                    "uom": "EA",
                    "price": 15.38419143429062,
                    "glcode": "6015",
                    "quantity": 0,
                    "createdAt": "2025-06-23T02:21:47.515Z",
                    "updatedAt": "2025-06-23T02:21:47.515Z",
                    "is_deleted": false,
                    "unitNumber": "212",
                    "description": "6-1/8 x 2 in. Blower Wheel",
                    "non_taxable": true,
                    "glDescription": "R & M - BOILER",
                    "purchaseOrderId": "cmc8gyv2y0000kp0p1pt3wvw9"
                },
                {
                    "id": "cmc8gyv2y0002kp0pjrkcb7dr",
                    "ext": 202.6529995242422,
                    "sku": "4479563",
                    "uom": "EA",
                    "price": 202.6529995242422,
                    "glcode": "6015",
                    "quantity": 1,
                    "createdAt": "2025-06-23T02:20:27.994Z",
                    "updatedAt": "2025-06-23T02:21:10.466Z",
                    "is_deleted": false,
                    "unitNumber": "312",
                    "description": "Ice Maker Kit for Whirlpool 1129340 Ice Maker",
                    "non_taxable": true,
                    "glDescription": "R & M - BOILER",
                    "purchaseOrderId": "cmc8gyv2y0000kp0p1pt3wvw9"
                },
                {
                    "id": "cmc8gyv2y0003kp0p4th5ipuc",
                    "ext": 88.96419225391264,
                    "sku": "4479569",
                    "uom": "EA",
                    "price": 44.48209612695632,
                    "glcode": "6165",
                    "quantity": 2,
                    "createdAt": "2025-06-23T02:20:27.994Z",
                    "updatedAt": "2025-06-23T02:21:44.333Z",
                    "is_deleted": false,
                    "unitNumber": "office",
                    "description": "Water Inlet Valve for Whirlpool, Kenmore, Amana",
                    "non_taxable": true,
                    "glDescription": "R & M - PLUMBING",
                    "purchaseOrderId": "cmc8gyv2y0000kp0p1pt3wvw9"
                }
            ],
            "invoiceGrandTotal": 316.404653079298
        },
        "shippingInfo": {
            "fax": "(225) 291 9986",
            "zip": "70809",
            "city": "BATON ROUGE",
            "phone": "(225) 291 9986",
            "state": "LA",
            "address": "10707 INDUSTRIPLEX BLV"
        },
        "propertyInfo": {
            "fax": "(225) 291 9986",
            "zip": "70809",
            "city": "BATON ROUGE",
            "phone": "(225) 291 9986",
            "state": "LA",
            "address": "10707 INDUSTRIPLEX BLV"
        },
        "supplierInfo": {
            "name": "Chadwell Supply",
            "phone": "1-888-341-2423",
            "address": "5115 Joanne Kearney Blvd",
            "city": "Tampa",
            "state": "FL",
            "zip": "33619",
            "email": "CreditEDITeam@chadwellsupply.com"
        },
        "is_deleted": false,
        "createdAt": "2025-06-23 02:20:27.994",
        "updatedAt": "2025-06-23 02:39:48.187"
    }
]

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string, matched: boolean } }
) {
    try {
        const { id, matched } = await params
        const { searchParams } = new URL(request.url)
        const orderNumber = searchParams.get('orderNumber') || ''

        // Simple logic to determine if it's matched or unmatched
        // You can modify this logic based on your threshold requirements
        const isMatched = matched;

        let invoiceData

        if (isMatched) {
            // Return the first invoice with orderNumber modified
            invoiceData = {
                ...invoicesData[0],
                orderNumber: orderNumber
            }
        } else {
            // Return the second invoice with only ID replaced
            invoiceData = {
                ...invoicesData[0],
                id: id
            }
        }

        return NextResponse.json(invoiceData)
    } catch (error) {
        console.error('Error fetching invoice:', error)
        return NextResponse.json(
            { error: 'Failed to fetch invoice' },
            { status: 500 }
        )
    }
} 