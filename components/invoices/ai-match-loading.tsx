"use client"

import React from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { Brain, Sparkles, Zap, Network } from "lucide-react"
import { motion } from "framer-motion"

export function AIMatchTableLoading() {
  const [currentStep, setCurrentStep] = React.useState(0)
  
  const steps = [
    { 
      title: "Fetching Invoices", 
      description: "Scanning invoice database...",
      icon: Sparkles,
      duration: 2000 
    },
    { 
      title: "Matching Invoices with POs", 
      description: "Analyzing purchase order patterns...",
      icon: Network,
      duration: 2500 
    },
    { 
      title: "Linking Invoice Items", 
      description: "Connecting line items and validating...",
      icon: Zap,
      duration: 2000 
    },
    { 
      title: "Finalizing Matches", 
      description: "Generating confidence scores...",
      icon: Brain,
      duration: 1500 
    }
  ]

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length)
    }, steps[currentStep]?.duration || 3000)
    
    return () => clearTimeout(timer)
  }, [currentStep, steps])

  const CurrentIcon = steps[currentStep]?.icon || Brain

  return (
    <div className="space-y-4">
      {/* Modern AI Loading Header with Steps */}
      <div className="p-8 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950/30 dark:to-blue-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800/30">
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
            <motion.div
              key={currentStep}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ 
                scale: 1,
                opacity: 1
              }}
              transition={{ 
                scale: { duration: 0.6, ease: "easeOut" },
                opacity: { duration: 0.3 }
              }}
              className="relative"
            >
              <CurrentIcon className="h-8 w-8" />
              <motion.div
                className="absolute -top-1 -right-1"
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.2, 0.5]
                }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles className="h-4 w-4 text-yellow-500" />
              </motion.div>
            </motion.div>
            <div className="flex flex-col">
              <motion.div
                key={`title-${currentStep}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg font-semibold"
              >
                {steps[currentStep]?.title || "AI Processing"}
              </motion.div>
              <motion.div
                key={`desc-${currentStep}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-sm opacity-75 flex items-center gap-1"
              >
                <Zap className="h-3 w-3" />
                {steps[currentStep]?.description || "Processing..."}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Step Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center gap-2">
              <motion.div
                className={`w-3 h-3 rounded-full ${
                  index <= currentStep 
                    ? 'bg-emerald-500' 
                    : 'bg-gray-300 dark:bg-gray-600'
                }`}
                animate={{
                  scale: index === currentStep ? [1, 1.2, 1] : 1,
                  opacity: index <= currentStep ? 1 : 0.5
                }}
                transition={{
                  scale: { duration: 0.6, repeat: Infinity },
                  opacity: { duration: 0.3 }
                }}
              />
              {index < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${
                  index < currentStep 
                    ? 'bg-emerald-500' 
                    : 'bg-gray-300 dark:bg-gray-600'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            className="h-2 bg-emerald-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ 
              width: `${((currentStep + 1) / steps.length) * 100}%` 
            }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
      </div>

             {/* Dynamic Skeleton Table based on current step */}
       <div className="rounded-lg border overflow-hidden">
         <div className="bg-muted/50 p-4 border-b">
           <div className="flex items-center justify-between">
             <div className="flex items-center gap-2">
               <CurrentIcon className="h-4 w-4 text-emerald-500" />
               <Skeleton className="h-4 w-48" />
             </div>
             <div className="flex items-center gap-2">
               <Skeleton className="h-8 w-8 rounded-full" />
               <Skeleton className="h-4 w-24" />
             </div>
           </div>
         </div>
         
         <div className="divide-y">
           {Array.from({ length: 8 }).map((_, i) => (
             <motion.div
               key={i}
               initial={{ opacity: 0, x: -20 }}
               animate={{ 
                 opacity: currentStep >= 1 ? 1 : 0.3,
                 x: 0,
                 backgroundColor: currentStep >= 1 && i % 2 === 0 
                   ? "rgba(16, 185, 129, 0.05)" 
                   : "transparent"
               }}
               transition={{ delay: i * 0.1 }}
               className="p-4 flex items-center justify-between"
             >
               <div className="flex items-center gap-4">
                 <motion.div
                   animate={{ 
                     opacity: [0.5, 1, 0.5],
                     scale: [0.9, 1, 0.9]
                   }}
                   transition={{ 
                     duration: 2, 
                     repeat: Infinity,
                     delay: i * 0.2
                   }}
                   className="flex items-center gap-2"
                 >
                   {currentStep === 0 && <Sparkles className="h-4 w-4 text-blue-500" />}
                   {currentStep === 1 && <Network className="h-4 w-4 text-emerald-500" />}
                   {currentStep === 2 && <Zap className="h-4 w-4 text-purple-500" />}
                   {currentStep === 3 && <Brain className="h-4 w-4 text-orange-500" />}
                   <Skeleton className="h-6 w-6 rounded-full" />
                 </motion.div>
                 <div className="space-y-2">
                   <Skeleton className="h-4 w-32" />
                   <Skeleton className="h-3 w-24" />
                   <Skeleton className="h-3 w-20" />
                 </div>
               </div>
               <div className="space-y-2">
                 <Skeleton className="h-4 w-20" />
                 <Skeleton className="h-3 w-16" />
               </div>
               <div className="space-y-2">
                 <Skeleton className="h-6 w-24" />
                 <Skeleton className="h-3 w-16" />
               </div>
               <div className="flex items-center gap-2">
                 <Skeleton className={`h-2 w-20 ${currentStep >= 3 ? 'bg-emerald-300' : ''}`} />
                 <Skeleton className="h-4 w-12" />
               </div>
               <div className="flex items-center gap-2">
                 <Skeleton className={`h-8 w-20 ${currentStep >= 2 ? 'bg-green-200' : ''}`} />
                 <Skeleton className="h-8 w-8" />
               </div>
             </motion.div>
           ))}
         </div>
       </div>

             {/* AI Processing Stats with Step Progress */}
       <div className="grid grid-cols-4 gap-4">
         {steps.map((step, i) => (
           <motion.div
             key={step.title}
             initial={{ opacity: 0, y: 20 }}
             animate={{ 
               opacity: currentStep >= i ? 1 : 0.4,
               y: 0,
               scale: currentStep === i ? 1.02 : 1
             }}
             transition={{ 
               delay: 0.6 + i * 0.2,
               scale: { duration: 0.3, ease: "easeInOut" }
             }}
             className={`p-4 rounded-lg border transition-all duration-300 ${
               currentStep >= i 
                 ? 'bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950/20 dark:to-blue-950/20 border-emerald-200/50 dark:border-emerald-800/20' 
                 : 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-700'
             }`}
           >
             <div className="flex items-center gap-2 mb-2">
               <motion.div
                 animate={{ 
                   scale: currentStep === i ? 1.1 : 1
                 }}
                 transition={{ 
                   duration: 0.3,
                   ease: "easeInOut"
                 }}
               >
                 <step.icon className={`h-4 w-4 ${
                   currentStep >= i 
                     ? 'text-emerald-600 dark:text-emerald-400' 
                     : 'text-gray-400 dark:text-gray-600'
                 }`} />
               </motion.div>
               <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
                 {step.title}
               </div>
             </div>
             <div className="space-y-1">
               <div className={`text-lg font-bold ${
                 currentStep >= i 
                   ? 'text-emerald-600 dark:text-emerald-400' 
                   : 'text-gray-400 dark:text-gray-600'
               }`}>
                 {currentStep > i ? '✓' : currentStep === i ? '...' : '---'}
               </div>
               <div className={`h-1 rounded-full ${
                 currentStep >= i 
                   ? 'bg-emerald-400' 
                   : 'bg-gray-300 dark:bg-gray-600'
               }`} />
             </div>
           </motion.div>
         ))}
       </div>
    </div>
  )
}

export function AIMatchOverviewLoading() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-card p-6 rounded-lg border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
} 