"use client";

import { useState, useEffect } from "react";
import { differenceInCalendarDays } from "date-fns";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

interface DateSelectorProps {
  selectedDate?: { from: Date | null; to: Date | null };
  onChange?: (range: { from: Date | null; to: Date | null }) => void;
  regularPrice?: number;
  discount?: number;
}

function DateSelector({
  selectedDate,
  onChange,
  regularPrice = 100,
  discount = 0,
}: DateSelectorProps) {
  const [range, setRange] = useState<{ from: Date | null; to: Date | null }>(
    selectedDate || { from: null, to: null }
  );

  // Update parent when range changes
  useEffect(() => {
    if (onChange) onChange(range);
  }, [range, onChange]);

  const resetRange = () => setRange({ from: null, to: null });

  const numNights =
    range.from && range.to ? differenceInCalendarDays(range.to, range.from) : 0;

  const cabinPrice = numNights * (regularPrice - discount);

  return (
    <div className="flex flex-col justify-between h-full">
      <DayPicker
        className="pt-4 place-self-center"
        mode="range"
        selected={range}
        onSelect={(r) => setRange(r || { from: null, to: null })}
        fromMonth={new Date()}
        fromDate={new Date()}
        toYear={new Date().getFullYear() + 5}
        captionLayout="dropdown"
        numberOfMonths={1} // ✅ Only show one calendar
      />

      <div className="flex items-center justify-between px-8 bg-accent-500 text-primary-800 h-[72px]">
        <div className="flex items-baseline gap-6">
          <p className="flex gap-2 items-baseline">
            {discount > 0 ? (
              <>
                <span className="text-2xl">${regularPrice - discount}</span>
                <span className="line-through font-semibold text-primary-700">
                  ${regularPrice}
                </span>
              </>
            ) : (
              <span className="text-2xl">${regularPrice}</span>
            )}
            <span>/night</span>
          </p>

          {numNights ? (
            <>
              <p className="bg-accent-600 px-3 py-2 text-2xl flex items-center gap-1">
                <span>&times;</span> <span>{numNights}</span>
              </p>
              <p>
                <span className="text-lg font-bold uppercase">Total</span>{" "}
                <span className="text-2xl font-semibold">${cabinPrice}</span>
              </p>
            </>
          ) : null}
        </div>

        {(range.from || range.to) && (
          <button
            className="border border-primary-800 py-2 px-4 text-sm font-semibold"
            onClick={resetRange}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default DateSelector;
