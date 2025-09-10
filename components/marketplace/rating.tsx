import { Star } from "lucide-react"

// Star Rating Component with Color Coding
export function Rating({ rating }: { rating: number }) {
    const getRatingColor = (rating: number) => {
        if (rating < 2) return "text-red-500" // Red for below 2
        if (rating >= 2 && rating <= 4) return "text-yellow-500" // Yellow for 2-4
        return "text-green-500" // Green for above 4
    }

    const getRatingFill = (rating: number) => {
        if (rating < 2) return "fill-red-500" // Red fill for below 2
        if (rating >= 2 && rating <= 4) return "fill-yellow-500" // Yellow fill for 2-4
        return "fill-green-500" // Green fill for above 4
    }

    return (
        <div className="flex items-center gap-1">
            <Star 
                className={`h-4 w-4 ${getRatingColor(rating)} ${getRatingFill(rating)}`} 
            />
            <span className="text-lg font-medium text-gray-700">{rating}</span>
        </div>
    )
}