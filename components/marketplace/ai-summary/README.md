# AI Summary Components

This directory contains AI-powered summary components that use the Vercel AI SDK to generate intelligent product summaries for procurement professionals.

## Components

### `AISummary`
A full-featured AI summary component that generates comprehensive product summaries.

**Features:**
- Generates detailed product summaries using Vercel AI SDK
- Handles loading states and error handling
- Provides regenerate functionality
- Displays AI-generated badge
- Responsive design with animations

**Usage:**
```tsx
import { AISummary } from '@/components/marketplace/ai-summary'

<AISummary 
  productName="Product Name"
  specifications={specifications}
  productDetails={productDetails}
  sku="SKU123"
/>
```

### `AISummaryCompact`
A collapsible version of the AI summary for space-constrained layouts.

**Features:**
- Collapsible interface to save space
- Generates concise summaries (1-2 sentences)
- Same AI capabilities as full version
- Smooth animations

**Usage:**
```tsx
import { AISummaryCompact } from '@/components/marketplace/ai-summary'

<AISummaryCompact 
  productName="Product Name"
  specifications={specifications}
  productDetails={productDetails}
  sku="SKU123"
/>
```

### `AISummaryButton`
A button component that can be integrated into product cards.

**Features:**
- Compact button interface
- Generates one-sentence summaries
- Visual feedback for generation state
- Tooltip support

**Usage:**
```tsx
import { AISummaryButton } from '@/components/ai-search/product-card'

<AISummaryButton 
  productName="Product Name"
  specifications={specifications}
  productDetails={productDetails}
  sku="SKU123"
  onSummaryGenerated={(summary) => console.log(summary)}
/>
```

## API Integration

All components use the `/api/chat/product-summary` endpoint which is specifically optimized for product summarization with:

- Procurement-focused prompts
- Professional language
- Concise output
- Business-relevant insights

## Features

- **Real-time Generation**: Uses Vercel AI SDK for streaming responses
- **Error Handling**: Graceful error states with retry options
- **Loading States**: Visual feedback during generation
- **Responsive Design**: Works across different screen sizes
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Theme Support**: Compatible with light/dark themes

## Dependencies

- `@ai-sdk/react` - Vercel AI SDK React hooks
- `@ai-sdk/openai` - OpenAI integration
- `framer-motion` - Animations
- `lucide-react` - Icons
- `@/components/ui/*` - Shadcn/ui components 