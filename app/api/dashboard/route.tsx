import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

interface WorkflowDataItem {
    label: "Draft POs" | "Scheduled" | "Sent" | "Viewed" | "Unmatched" | "Matched"
    count: number
    color: "bg-gray-50 text-gray-700 dark:bg-gray-900/40 dark:text-gray-200" | "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-200" | "bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200" | "bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200" | "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200" | "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-200" | "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200" | "bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200" | "bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-200"
    icon: "FilePlus" | "CalendarClock" | "Send" | "Eye" | "AlertCircle" | "Link2"
}

interface WorkflowData {
    title: "Purchase Orders" | "Batched POs" | "Invoice Processing"
    icon: "FileText" | "GalleryHorizontalEnd" | "BookCheck"
    link: string
    items: WorkflowDataItem[]
}

interface EnterpriseKPI {
    title: "POs Sent" | "Viewed Rate" | "Unmatched Invoices" | "Avg Days to Match"
    icon: "Send" | "Eye" | "AlertCircle" | "CalendarClock"
    amount: string,
    description: string,
    timePeriodText: "This month" | "This quarter" | "This year" | "Lifetime"
    trend: "up" | "down" | "neutral"
    iconColor: "text-blue-500" | "text-purple-500" | "text-orange-500" | "text-teal-500"
    link: string
}

interface EnterpriseKPIData {
    thisMonth: EnterpriseKPI[]
    thisQuarter: EnterpriseKPI[]
    thisYear: EnterpriseKPI[]
    lifetime: EnterpriseKPI[]
}

export async function GET(request: NextRequest) {
    const prisma = new PrismaClient()

    try {
        // Calculate date ranges
        const now = new Date()
        const currentYear = now.getFullYear()
        const currentMonth = now.getMonth()
        const currentQuarter = Math.floor(currentMonth / 3) + 1

        // This month
        const startOfMonth = new Date(currentYear, currentMonth, 1)
        const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59)

        // This quarter
        const startOfQuarter = new Date(currentYear, (currentQuarter - 1) * 3, 1)
        const endOfQuarter = new Date(currentYear, currentQuarter * 3, 0, 23, 59, 59)

        // This year
        const startOfYear = new Date(currentYear, 0, 1)
        const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59)

        // Helper function to calculate metrics for a time period
        async function calculateMetrics(startDate?: Date, endDate?: Date) {
            const dateFilter = startDate && endDate ? {
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            } : {}

            // POs Sent
            const sentPOs = await prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Sent",
                    is_deleted: false,
                    ...dateFilter
                }
            })

            // POs Viewed
            const viewedPOs = await prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Viewed",
                    is_deleted: false,
                    ...dateFilter
                }
            })

            // Calculate viewed rate
            const viewedRate = sentPOs > 0 ? Math.round((viewedPOs / sentPOs) * 100) : 0

            return {
                sentPOs,
                viewedPOs,
                viewedRate,
                unmatchedInvoices: 11,
            }
        }

        // Calculate metrics for all time periods
        const [thisMonthMetrics, thisQuarterMetrics, thisYearMetrics, lifetimeMetrics] = await Promise.all([
            calculateMetrics(startOfMonth, endOfMonth),
            calculateMetrics(startOfQuarter, endOfQuarter),
            calculateMetrics(startOfYear, endOfYear),
            calculateMetrics()
        ])

        // Enterprise KPI Data
        const enterpriseKpiData: EnterpriseKPIData = {
            thisMonth: [
                {
                    title: "POs Sent",
                    icon: "Send",
                    amount: thisMonthMetrics.sentPOs.toString(),
                    description: "This month",
                    timePeriodText: "This month",
                    trend: "up",
                    iconColor: "text-blue-500",
                    link: "/purchase-orders?status=Sent,Viewed,InvoiceReceived,Matched",
                },
                {
                    title: "Viewed Rate",
                    icon: "Eye",
                    amount: `${thisMonthMetrics.viewedRate} %`,
                    description: "Target ≥ 75 %",
                    timePeriodText: "This month",
                    trend: thisMonthMetrics.viewedRate >= 75 ? "up" : "down",
                    iconColor: "text-purple-500",
                    link: "/analytics?tab=viewed-rate",
                },
                {
                    title: "Unmatched Invoices",
                    icon: "AlertCircle",
                    amount: "8",
                    description: "Coming soon",
                    timePeriodText: "This month",
                    trend: "neutral",
                    iconColor: "text-orange-500",
                    link: "/invoices?status=Received&matched=false",
                },
                {
                    title: "Avg Days to Match",
                    icon: "CalendarClock",
                    amount: "2.0",
                    description: "Sent → Matched",
                    timePeriodText: "This month",
                    trend: "down",
                    iconColor: "text-teal-500",
                    link: "/analytics?tab=cycle-time",
                }
            ],
            thisQuarter: [
                {
                    title: "POs Sent",
                    icon: "Send",
                    amount: thisQuarterMetrics.sentPOs.toString(),
                    description: "This quarter",
                    timePeriodText: "This quarter",
                    trend: "up",
                    iconColor: "text-blue-500",
                    link: "/purchase-orders?status=Sent,Viewed,InvoiceReceived,Matched",
                },
                {
                    title: "Viewed Rate",
                    icon: "Eye",
                    amount: `${thisQuarterMetrics.viewedRate} %`,
                    description: "Target ≥ 75 %",
                    timePeriodText: "This quarter",
                    trend: thisQuarterMetrics.viewedRate >= 75 ? "up" : "down",
                    iconColor: "text-purple-500",
                    link: "/analytics?tab=viewed-rate",
                },
                {
                    title: "Unmatched Invoices",
                    icon: "AlertCircle",
                    amount: thisQuarterMetrics.unmatchedInvoices.toString(),
                    description: "Coming soon",
                    timePeriodText: "This quarter",
                    trend: "neutral",
                    iconColor: "text-orange-500",
                    link: "/invoices?status=Received&matched=false",
                },
                {
                    title: "Avg Days to Match",
                    icon: "CalendarClock",
                    amount: "2.0",
                    description: "Sent → Matched",
                    timePeriodText: "This quarter",
                    trend: "down",
                    iconColor: "text-teal-500",
                    link: "/analytics?tab=cycle-time",
                }
            ],
            thisYear: [
                {
                    title: "POs Sent",
                    icon: "Send",
                    amount: thisYearMetrics.sentPOs.toString(),
                    description: "This year",
                    timePeriodText: "This year",
                    trend: "up",
                    iconColor: "text-blue-500",
                    link: "/purchase-orders?status=Sent,Viewed,InvoiceReceived,Matched",
                },
                {
                    title: "Viewed Rate",
                    icon: "Eye",
                    amount: `${thisYearMetrics.viewedRate} %`,
                    description: "Target ≥ 75 %",
                    timePeriodText: "This year",
                    trend: thisYearMetrics.viewedRate >= 75 ? "up" : "down",
                    iconColor: "text-purple-500",
                    link: "/analytics?tab=viewed-rate",
                },
                {
                    title: "Unmatched Invoices",
                    icon: "AlertCircle",
                    amount: thisYearMetrics.unmatchedInvoices.toString(),
                    description: "Coming soon",
                    timePeriodText: "This year",
                    trend: "neutral",
                    iconColor: "text-orange-500",
                    link: "/invoices?status=Received&matched=false",
                },
                {
                    title: "Avg Days to Match",
                    icon: "CalendarClock",
                    amount: "2.0",
                    description: "Sent → Matched",
                    timePeriodText: "This year",
                    trend: "down",
                    iconColor: "text-teal-500",
                    link: "/analytics?tab=cycle-time",
                }
            ],
            lifetime: [
                {
                    title: "POs Sent",
                    icon: "Send",
                    amount: lifetimeMetrics.sentPOs.toString(),
                    description: "Since go-live",
                    timePeriodText: "Lifetime",
                    trend: "up",
                    iconColor: "text-blue-500",
                    link: "/purchase-orders?status=Sent,Viewed,InvoiceReceived,Matched",
                },
                {
                    title: "Viewed Rate",
                    icon: "Eye",
                    amount: `${lifetimeMetrics.viewedRate} %`,
                    description: "Overall",
                    timePeriodText: "Lifetime",
                    trend: lifetimeMetrics.viewedRate >= 75 ? "up" : "down",
                    iconColor: "text-purple-500",
                    link: "/analytics?tab=viewed-rate",
                },
                {
                    title: "Unmatched Invoices",
                    icon: "AlertCircle",
                    amount: "0",
                    description: "Open items",
                    timePeriodText: "Lifetime",
                    trend: "neutral",
                    iconColor: "text-orange-500",
                    link: "/invoices?status=Received&matched=false",
                },
                {
                    title: "Avg Days to Match",
                    icon: "CalendarClock",
                    amount: "2.0",
                    description: "Sent → Matched",
                    timePeriodText: "Lifetime",
                    trend: "down",
                    iconColor: "text-teal-500",
                    link: "/analytics?tab=cycle-time",
                }
            ]
        }

        // Calculate workflow data
        const [
            draftPOs,
            scheduledPOs,
            sentPOs,
            viewedPOs,
            scheduledBatches,
            sentBatches,
            viewedBatches
        ] = await Promise.all([
            // Purchase Orders (not batched)
            prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Draft",
                    is_deleted: false,
                    batchId: null
                }
            }),
            prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Scheduled",
                    is_deleted: false,
                    batchId: null
                }
            }),
            prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Sent",
                    is_deleted: false,
                    batchId: null
                }
            }),
            prisma.purchaseOrder.count({
                where: {
                    orderStatus: "Viewed",
                    is_deleted: false,
                    batchId: null
                }
            }),
            // Batches
            prisma.batch.count({
                where: {
                    status: "Scheduled"
                }
            }),
            prisma.batch.count({
                where: {
                    status: "Sent"
                }
            }),
            prisma.batch.count({
                where: {
                    status: "Viewed"
                }
            })
        ])

        const workflowData: WorkflowData[] = [
            {
                title: "Purchase Orders",
                icon: "FileText",
                link: "/purchase-orders?status=Draft",
                items: [
                    { 
                        label: "Draft POs", 
                        count: draftPOs, 
                        color: "bg-gray-50 text-gray-700 dark:bg-gray-900/40 dark:text-gray-200", 
                        icon: "FilePlus" 
                    },
                    { 
                        label: "Scheduled", 
                        count: scheduledPOs, 
                        color: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-200", 
                        icon: "CalendarClock" 
                    },
                    { 
                        label: "Sent", 
                        count: sentPOs, 
                        color: "bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200", 
                        icon: "Send" 
                    },
                    { 
                        label: "Viewed", 
                        count: viewedPOs, 
                        color: "bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200", 
                        icon: "Eye" 
                    },
                ]
            },
            {
                title: "Batched POs",
                icon: "GalleryHorizontalEnd",
                link: "/purchase-orders/enterprise?status=Scheduled",
                items: [
                    { 
                        label: "Scheduled", 
                        count: scheduledBatches, 
                        color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200", 
                        icon: "CalendarClock" 
                    },
                    { 
                        label: "Sent", 
                        count: sentBatches, 
                        color: "bg-cyan-50 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-200", 
                        icon: "Send" 
                    },
                    { 
                        label: "Viewed", 
                        count: viewedBatches, 
                        color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200", 
                        icon: "Eye" 
                    },
                ]
            },
            {
                title: "Invoice Processing",
                icon: "BookCheck",
                link: "/invoices?status=Received&matched=false",
                items: [
                    { 
                        label: "Unmatched", 
                        count: 8, 
                        color: "bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200", 
                        icon: "AlertCircle" 
                    },
                    { 
                        label: "Matched", 
                        count: 11, 
                        color: "bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-200", 
                        icon: "Link2" 
                    },
                ]
            }
        ]

        return NextResponse.json({
            enterpriseKpiData,
            workflowData
        })

    } catch (error) {
        console.error('Dashboard API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch dashboard data' },
            { status: 500 }
        )
    } finally {
        await prisma.$disconnect()
    }
}