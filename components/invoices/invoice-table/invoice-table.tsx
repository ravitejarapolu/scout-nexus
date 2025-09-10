import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LucideIcon } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

interface GLCategory {
  id: string;
  icon: LucideIcon;
  code: string;
  description: string;
  budget: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  savings: number;
  status: "On Track" | "High Usage" | "Under Budget";
}

interface GLTableProps {
  data: GLCategory[];
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "On Track":
      return "bg-amber-600/10 text-amber-600 hover:bg-amber-600/20";
    case "High Usage":
      return "bg-red-600/10 text-red-600 hover:bg-red-600/20";
    case "Under Budget":
      return "bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600/20";
    default:
      return "bg-slate-600/10 text-slate-600 hover:bg-slate-600/20";
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
};

export function InvoiceTable({ data, currentPage, pageSize, totalItems, onPageChange }: GLTableProps) {
  const totalPages = Math.ceil(totalItems / pageSize);
  const showEllipsis = totalPages > 7;

  const renderPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    const halfVisible = Math.floor(maxVisiblePages / 2);

    let startPage = Math.max(1, currentPage - halfVisible);
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Always show first page
    if (startPage > 1) {
      items.push(
        <PaginationItem key="1">
          <PaginationLink onClick={() => onPageChange(1)}>1</PaginationLink>
        </PaginationItem>
      );
      if (startPage > 2) {
        items.push(
          <PaginationItem key="start-ellipsis">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
    }

    // Show numbered pages
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink
            isActive={currentPage === i}
            onClick={() => onPageChange(i)}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    // Always show last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(
          <PaginationItem key="end-ellipsis">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink onClick={() => onPageChange(totalPages)}>
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>GL Code</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead>Spent</TableHead>
              <TableHead>Remaining</TableHead>
              <TableHead>% Used</TableHead>
              <TableHead>Scout Savings</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="flex items-center gap-2">
                  <category.icon className="h-5 w-5" />
                  <div className="flex flex-col">
                    <span className="font-medium">{category.description}</span>
                    <span className="text-sm text-muted-foreground">{category.code}</span>
                  </div>
                </TableCell>
                <TableCell>{formatCurrency(category.budget)}</TableCell>
                <TableCell>{formatCurrency(category.spent)}</TableCell>
                <TableCell className="text-emerald-600">
                  {formatCurrency(category.remaining)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center flex-row gap-1">
                    <Progress
                      value={category.percentUsed}
                      className={cn(
                        "h-2 w-20",
                        category.percentUsed > 80 ? "[&>div]:bg-red-500" :
                          category.percentUsed > 60 ? "[&>div]:bg-yellow-500" :
                            "[&>div]:bg-green-500"
                      )}
                    />
                    <span className={`${category.percentUsed > 80
                      ? "text-red-500"
                      : category.percentUsed > 60
                        ? "text-yellow-500"
                        : "text-green-500"
                      }`}>{category.percentUsed}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-emerald-600">
                  {formatCurrency(category.savings)}
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(category.status)} variant="secondary">
                    {category.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              aria-disabled={currentPage === 1}
              className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
            />
          </PaginationItem>
          {renderPaginationItems()}
          <PaginationItem>
            <PaginationNext
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              aria-disabled={currentPage === totalPages}
              className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
} 