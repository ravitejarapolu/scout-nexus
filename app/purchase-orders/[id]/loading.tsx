"use client"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function PurchaseOrderLoading() {
    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-6 w-20 rounded-full" />
                        </div>
                        <Skeleton className="h-4 w-32 mt-1" />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Skeleton className="h-10 w-20" />
                        <Skeleton className="h-10 w-16" />
                        <Skeleton className="h-10 w-16" />
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - PO Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Header Card */}
                        <Card>
                            <CardContent className="p-5">
                                <Skeleton className="h-6 w-40 mb-4" />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    {Array.from({ length: 9 }).map((_, i) => (
                                        <div key={i}>
                                            <Skeleton className="h-4 w-20 mb-2" />
                                            <Skeleton className="h-5 w-full" />
                                        </div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {Array.from({ length: 3 }).map((_, i) => (
                                        <div key={i}>
                                            <Skeleton className="h-4 w-32 mb-2" />
                                            <div className="border border-border rounded-md p-3 bg-muted/5">
                                                <Skeleton className="h-4 w-full mb-2" />
                                                <Skeleton className="h-4 w-3/4 mb-2" />
                                                <Skeleton className="h-4 w-1/2" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Line Items Card */}
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <Skeleton className="h-6 w-24" />
                                    <Skeleton className="h-10 w-32" />
                                </div>
                                
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border">
                                                {Array.from({ length: 8 }).map((_, i) => (
                                                    <th key={i} className="text-left py-2 px-3">
                                                        <Skeleton className="h-4 w-16" />
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.from({ length: 3 }).map((_, i) => (
                                                <tr key={i} className="border-b border-border">
                                                    {Array.from({ length: 8 }).map((_, j) => (
                                                        <td key={j} className="py-3 px-3">
                                                            <Skeleton className="h-4 w-full" />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            {Array.from({ length: 4 }).map((_, i) => (
                                                <tr key={i} className="border-t border-border">
                                                    <td colSpan={6} className="py-3 px-3 text-right">
                                                        <Skeleton className="h-4 w-20 ml-auto" />
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <Skeleton className="h-4 w-16 ml-auto" />
                                                    </td>
                                                    <td colSpan={2}></td>
                                                </tr>
                                            ))}
                                        </tfoot>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Notes Cards */}
                        {Array.from({ length: 2 }).map((_, i) => (
                            <Card key={i}>
                                <CardContent className="p-5">
                                    <Skeleton className="h-6 w-16 mb-3" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Right Column - Actions and Timeline */}
                    <div className="lg:col-span-1">
                        <div className="lg:sticky lg:top-24 flex flex-col h-[calc(100vh-6rem)] space-y-6">
                            {/* Actions Card */}
                            <Card className="flex-shrink-0">
                                <CardHeader>
                                    <Skeleton className="h-6 w-16" />
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            {Array.from({ length: 3 }).map((_, i) => (
                                                <Skeleton key={i} className="h-10 w-full" />
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Savings Card */}
                            <Card className="bg-green-50 dark:bg-green-950/20 flex-shrink-0">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Skeleton className="h-6 w-16 rounded-full" />
                                        <Skeleton className="h-4 w-24" />
                                    </div>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-32" />
                                </CardContent>
                            </Card>

                            {/* Status Tracking Card */}
                            <Card className="flex flex-col flex-[2] min-h-0">
                                <CardContent className="p-5 flex flex-col flex-grow">
                                    <Skeleton className="h-6 w-32 mb-4 flex-shrink-0" />
                                    <div className="space-y-2 flex-grow">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <div key={i} className="relative pl-10 p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                                                <div className="absolute left-4 top-4 w-3 h-3 rounded-full bg-primary"></div>
                                                <Skeleton className="h-4 w-24 mb-1" />
                                                <Skeleton className="h-3 w-32" />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Budget Tracking Card */}
                            <Card className="flex flex-col flex-[3] min-h-0">
                                <CardContent className="p-5 flex flex-col flex-grow">
                                    <Skeleton className="h-6 w-48 mb-4 flex-shrink-0" />
                                    <div className="space-y-4 flex-grow">
                                        {Array.from({ length: 2 }).map((_, i) => (
                                            <div key={i} className="p-4 rounded-lg border border-border bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <Skeleton className="h-4 w-12 mb-1" />
                                                        <Skeleton className="h-3 w-24" />
                                                    </div>
                                                    <div className="text-right">
                                                        <Skeleton className="h-4 w-20 mb-1" />
                                                        <Skeleton className="h-5 w-16 rounded-full" />
                                                    </div>
                                                </div>
                                                <div className="mb-2">
                                                    <div className="flex justify-between text-xs mb-1">
                                                        <Skeleton className="h-3 w-16" />
                                                        <Skeleton className="h-3 w-12" />
                                                    </div>
                                                    <Skeleton className="h-2 w-full rounded-full" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
