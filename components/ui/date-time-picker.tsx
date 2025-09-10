"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DateTimePickerProps {
  date: string;
  setDate: (date: string) => void;
  time: string;
  setTime: (time: string) => void;
}

export function DateTimePicker({ date, setDate, time, setTime }: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false)
  
  const selectedDate = date ? new Date(date) : undefined

  const handleDateSelect = (selectedDay: Date | undefined) => {
    if (selectedDay) {
      setDate(format(selectedDay, "yyyy-MM-dd"));
    } else {
      setDate("");
    }
    setOpen(false)
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="date-picker" className="px-1">
          Date
        </Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker"
              className={cn(
                "w-full justify-between text-left font-normal",
                !date && "text-muted-foreground"
              )}
            >
              {date ? format(date, "PPP") : <span>Pick a date</span>}
              <ChevronDownIcon className="ml-2 h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              initialFocus
              fromDate={new Date()}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div>
        <Label htmlFor="time-picker" className="px-1">
          Time
        </Label>
        <Input
          type="time"
          id="time-picker"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="bg-background"
        />
      </div>
    </div>
  )
} 