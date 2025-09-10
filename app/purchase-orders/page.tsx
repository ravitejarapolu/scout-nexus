"use client"

import { Suspense } from "react"

import EnterprisePurchaseOrdersPage from "@/components/purchase-order/enterprise-purchase-orders-page"




export default function PurchaseOrderDashboard() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EnterprisePurchaseOrdersPage />
    </Suspense>
  )
}
