import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GEt product details by SKU number

export async function GET(request: Request) {
    try{
        const { searchParams } = new URL(request.url)

        const sku = searchParams.get('sku')
        const product = await prisma.product.findUnique({
            where: { sku: sku || '' }
        })
        return NextResponse.json(product)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to get product by SKU' }, { status: 500 })
    }

}
