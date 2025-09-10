export default function AILoading() {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        {/* Animation container */}
        <div className="relative w-80 h-32 flex items-center justify-center mb-6">
          {/* Left PO card */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 animate-po-left">
            <div className="w-28 h-20 bg-white border border-gray-300 rounded-lg shadow flex flex-col justify-center px-3 py-2">
              <div className="font-bold text-xs text-blue-900 mb-1">PO PDF</div>
              <div className="h-2 w-full bg-blue-200 rounded mb-1 animate-pulse" />
              <div className="h-2 w-3/4 bg-emerald-200 rounded mb-1 animate-pulse" />
              <div className="h-2 w-2/3 bg-indigo-200 rounded mb-1 animate-pulse" />
              <div className="h-2 w-1/2 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          {/* Right PO card */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-po-right">
            <div className="w-28 h-20 bg-white border border-gray-300 rounded-lg shadow flex flex-col justify-center px-3 py-2">
              <div className="font-bold text-xs text-purple-900 mb-1">Database PO</div>
              <div className="h-2 w-full bg-blue-200 rounded mb-1 animate-pulse" />
              <div className="h-2 w-3/4 bg-emerald-400 rounded mb-1 animate-pulse" />
              <div className="h-2 w-2/3 bg-indigo-200 rounded mb-1 animate-pulse" />
              <div className="h-2 w-1/2 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          {/* Matching effect */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="w-10 h-10 flex items-center justify-center">
              <div className="bg-blue-100 rounded-full w-10 h-10 flex items-center justify-center animate-fade-in">
                <svg className="w-6 h-6 text-green-600 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>
          {/* Connecting line */}
          <div className="absolute left-1/2 top-1/2 w-32 h-1 bg-gradient-to-r from-blue-200 to-green-200 -translate-x-1/2 -translate-y-1/2 z-0 animate-line-grow" />
        </div>
        <div className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-1">Scout AI is searching for your PO...</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Analyzing your PDF and matching to purchase orders</div>
        <style jsx>{`
          @keyframes po-left {
            0% { transform: translateY(-50%) translateX(0); }
            60% { transform: translateY(-50%) translateX(2.5rem); }
            100% { transform: translateY(-50%) translateX(5.5rem); }
          }
          @keyframes po-right {
            0% { transform: translateY(-50%) translateX(0); }
            60% { transform: translateY(-50%) translateX(-2.5rem); }
            100% { transform: translateY(-50%) translateX(-5.5rem); }
          }
          @keyframes fade-in {
            0% { opacity: 0; }
            60% { opacity: 0; }
            100% { opacity: 1; }
          }
          @keyframes line-grow {
            0% { width: 0; opacity: 0; }
            60% { width: 0; opacity: 0; }
            100% { width: 8rem; opacity: 1; }
          }
          .animate-po-left { animation: po-left 1.5s cubic-bezier(.4,0,.2,1) forwards; }
          .animate-po-right { animation: po-right 1.5s cubic-bezier(.4,0,.2,1) forwards; }
          .animate-fade-in { animation: fade-in 2s cubic-bezier(.4,0,.2,1) forwards; }
          .animate-line-grow { animation: line-grow 2s cubic-bezier(.4,0,.2,1) forwards; }
        `}</style>
      </div>
    )
  }