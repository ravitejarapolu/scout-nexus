"use client"

import { Search, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

interface AISearchOverviewProps {
  onExampleClick: (text: string) => void
}

export function AISearchOverview({ onExampleClick }: AISearchOverviewProps) {
  const exampleQueries = [
    { text: "Suggest me a good refrigerator" },
    { text: "Give me best in class Dryer in the market" },
    { text: "Do you have any Top Load Washer" },
  ]

  return (
    <>
      {/* Centered heading and subheading */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold text-scout-slate-100">Meet Scout AI</h1>
        <p className="mt-3 text-lg text-scout-slate-300">
          Discover the power of Scout AI to help you find the right products
        </p>
      </div>

      {/* Centered suggestions add a stagering effect  */}
      <motion.div className="w-full space-y-2">
        {exampleQueries.map((query, index) => (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: index * 0.1,
              ease: "easeOut"
            }}
            key={index}
            onClick={() => onExampleClick(query.text)}
            className="relative flex items-center gap-3 justify-center p-3 text-sm text-scout-slate-300 rounded-lg w-full transition-colors"
          >
            <Search className="w-4 h-4 text-scout-slate-600 " />
            <span className="text-center">{query.text}</span>
          </motion.button>
        ))}
      </motion.div>
    </>
  )
} 