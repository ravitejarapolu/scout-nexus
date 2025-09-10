import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a date to a friendly readable format: MM-DD-YYYY HH:MM AM/PM
 * @param date - Date string, Date object, or timestamp
 * @param includeTime - Whether to include time (default: true)
 * @returns Formatted date string
 */
export function formatFriendlyDate(date: string | Date | number, includeTime: boolean = true): string {
  if (!date) return 'N/A'
  
  try {
    const dateObj = new Date(date)
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) return 'Invalid Date'
    
    // Format date part: MM-DD-YYYY
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    const year = dateObj.getFullYear()
    const datePart = `${month}-${day}-${year}`
    
    if (!includeTime) {
      return datePart
    }
    
    // Format time part: HH:MM AM/PM
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }
    const timePart = dateObj.toLocaleTimeString('en-US', timeOptions)
    
    return `${datePart} ${timePart}`
  } catch (error) {
    console.error('Error formatting date:', error)
    return 'Invalid Date'
  }
}

/**
 * Formats a date to just the date part: MM-DD-YYYY
 * @param date - Date string, Date object, or timestamp
 * @returns Formatted date string without time
 */
export function formatFriendlyDateOnly(date: string | Date | number): string {
  return formatFriendlyDate(date, false)
}
