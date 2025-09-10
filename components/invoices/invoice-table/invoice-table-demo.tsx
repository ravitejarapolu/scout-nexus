import React, { useState } from "react";
import { InvoiceTable } from "./invoice-table";
import glcodesData from "@/data/glcodes.json";
import { getIconForGLCode } from "@/utils/get-icon-for-glcode";

// Generate random but realistic budget data for each GL code
const generateBudgetData = (baseAmount: number) => {
  const spent = baseAmount * (0.4 + Math.random() * 0.5); // 40-90% of budget
  const remaining = baseAmount - spent;
  const percentUsed = Math.round((spent / baseAmount) * 100);
  const savings = spent * (0.05 + Math.random() * 0.15); // 5-20% of spent

  let status: "On Track" | "High Usage" | "Under Budget";
  if (percentUsed > 80) status = "High Usage";
  else if (percentUsed < 65) status = "Under Budget";
  else status = "On Track";

  return {
    budget: baseAmount,
    spent,
    remaining,
    percentUsed,
    savings,
    status,
  };
};

const allGLData = glcodesData.sampleGLCodes
  .filter(code => !code.description.includes("OTHER")) // Filter out generic "OTHER" categories
  .map((glCode) => {
    const baseAmount = 50000 + Math.random() * 100000; // Random budget between 50k and 150k
    const budgetData = generateBudgetData(baseAmount);

    return {
      id: glCode.code,
      icon: getIconForGLCode(glCode.description),
      code: glCode.code,
      description: glCode.description,
      ...budgetData,
    };
  });

export function InvoiceTableDemo() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter data based on selected category
  const filteredData = selectedCategory === "all"
    ? allGLData
    : allGLData.filter(item =>
      item.description.toLowerCase().includes(selectedCategory.toLowerCase())
    );

  // Calculate pagination
  const totalItems = filteredData.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = filteredData.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Invoices</h2>
      </div>
      <InvoiceTable
        data={currentData}
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={handlePageChange}
      />
    </div>
  );
} 