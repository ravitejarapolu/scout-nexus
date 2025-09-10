"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { ArrowUp, Square } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface AISearchInputProps {
  input: string
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  handleSubmit: (e: React.FormEvent) => void
  isLoading: boolean
  isChatMode: boolean
  isInputFocused?: boolean
}

export function AISearchInput({ 
  input, 
  handleInputChange, 
  handleSubmit, 
  isLoading, 
  isChatMode,
  isInputFocused
}: AISearchInputProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }, [handleSubmit])

  // Handle focus when loading state changes
  useEffect(() => {
    if (!isLoading) {
      // Focus the input when loading is false
      const timer = setTimeout(() => {
        inputRef.current?.focus()
        setIsFocused(true)
      }, 100)
      
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  // Handle initial focus
  useEffect(() => {
    if (!isChatMode && !isLoading) {
      inputRef.current?.focus()
      setIsFocused(true)
    }
  }, [isChatMode, isLoading])

  const handleFocus = () => {
    setIsFocused(true)
  }

  const handleBlur = () => {
    setIsFocused(false)
  }

  // Determine if border should be visible and animated
  const shouldShowBorder = !isLoading && isFocused
  const shouldHideBorder = isLoading || (!isFocused)

  return (
    <form onSubmit={handleSubmit}>
      <div className="relative">
        {/* Loading Indicator */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-center mb-3"
            >
              <div className="flex items-center gap-3 px-5 py-3 bg-scout-slate-800 backdrop-blur rounded-2xl border border-scout-slate-700 shadow-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-sm text-scout-slate-200 font-medium">Scout is thinking</span>
                <div className="flex gap-1.5">
                  <motion.div
                    className="w-1.5 h-1.5 bg-blue-400 rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                  />
                  <motion.div
                    className="w-1.5 h-1.5 bg-blue-400 rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div
                    className="w-1.5 h-1.5 bg-blue-400 rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Container - Hidden during loading */}
        <AnimatePresence>
          {!isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ 
                opacity: 1, 
                scale: 1, 
                y: 0,
                borderColor: shouldShowBorder ? "#3b82f6" : "transparent"
              }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className={cn(
                "relative flex flex-col bg-scout-slate-800 rounded-2xl border pb-2",
                shouldHideBorder && "border-transparent",
                !shouldHideBorder && !shouldShowBorder && "border-scout-slate-700 hover:border-scout-slate-600",
                isChatMode ? "max-w-4xl" : "max-w-3xl mx-auto"
              )}
            >
              <textarea
                rows={1}
                ref={inputRef}
                placeholder="Ask about MRO products, specifications, or suggestions..."
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className="w-full p-4 bg-transparent text-scout-slate-100 placeholder-scout-slate-600 resize-none focus:outline-none no-scrollbar relative z-10"
              />
              
              <div className="flex items-center justify-end p-2 gap-2 relative z-10">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    type="submit"
                    size="icon"
                    className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-9 h-9 transition-all duration-200"
                    disabled={isLoading || input.trim() === ""}
                    aria-label="Submit search"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
} 