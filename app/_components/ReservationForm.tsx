"use client";

import { useState } from "react";
import { createBooking, getCabinPrice } from "@/app/_lib/data-service";
import { DateRange } from "react-day-picker";
import { differenceInCalendarDays } from "date-fns";

interface User {
  id: string; // Google/NextAuth ID
  guestId?: string; // 👈 Supabase guestId
  name?: string;
  email?: string;
  image?: string;
}

interface ReservationFormProps {
  cabinId: string;
  selectedDate: DateRange | undefined;
  settings: {
    minBookingLength: number;
    maxBookingLength: number;
    maxGuestsPerBooking: number;
  };
  user: User | null; // ✅ passed from session
}

function ReservationForm({
  cabinId,
  selectedDate,
  settings,
  user,
}: ReservationFormProps) {
  const [numGuests, setNumGuests] = useState<number>(1);
  const [observations, setObservations] = useState<string>("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedDate?.from || !selectedDate?.to) {
      alert("Please select valid dates first");
      return;
    }

    const numNight = differenceInCalendarDays(
      selectedDate.to,
      selectedDate.from
    );

    if (numNight < settings.minBookingLength) {
      alert(`Minimum stay is ${settings.minBookingLength} nights`);
      return;
    }
    if (numNight > settings.maxBookingLength) {
      alert(`Maximum stay is ${settings.maxBookingLength} nights`);
      return;
    }

    const { regularPrice, discount } = await getCabinPrice(cabinId);
    const cabinPrice = numNight * (regularPrice - discount);
    const extrasPrice = 0;
    const totalPrice = cabinPrice + extrasPrice;

    const newBooking = {
      startDate: selectedDate.from.toISOString(),
      endDate: selectedDate.to.toISOString(),
      numNight,
      numGuests,
      observations,
      cabinPrice,
      extrasPrice,
      totalPrice,
      cabinId,
      guestId: user?.guestId ?? null, // 👈 use Supabase guestId, not Google id
      status: "unconfirmed",
    };

    try {
      const booking = await createBooking(newBooking);
      console.log("✅ Booking created:", booking);
      alert("Booking successful!");
    } catch (error) {
      console.error("❌ Failed to create booking:", error);
      alert("Failed to create booking.");
    }
  }

  return (
    <div className="scale-[1.01]">
      {/* ✅ User Info Header */}
      <div className="bg-primary-800 text-primary-300 px-16 py-2 flex items-center gap-4">
        {user ? (
          <>
            {user.image && (
              <img
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full"
                src={user.image}
                alt={user.name ?? "User avatar"}
              />
            )}
            <p>{user.name ?? user.email ?? "Guest"}</p>
          </>
        ) : (
          <p>Not logged in</p>
        )}
      </div>

      {/* ✅ Controlled form */}
      <form
        onSubmit={handleSubmit}
        className="bg-primary-900 py-10 px-16 text-lg flex gap-5 flex-col"
      >
        {/* Guests selector */}
        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            value={numGuests}
            onChange={(e) => setNumGuests(Number(e.target.value))}
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            required
          >
            <option value="">Select number of guests...</option>
            {Array.from(
              { length: settings.maxGuestsPerBooking },
              (_, i) => i + 1
            ).map((x) => (
              <option value={x} key={x}>
                {x} {x === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label htmlFor="observations">
            Anything we should know about your stay?
          </label>
          <textarea
            name="observations"
            id="observations"
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
            placeholder="Any pets, allergies, special requirements, etc.?"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end items-center gap-6">
          <p className="text-primary-300 text-base">Start by selecting dates</p>

          <button
            type="submit"
            disabled={!user} // ✅ block booking if not logged in
            className="bg-accent-500 px-8 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-all disabled:cursor-not-allowed disabled:bg-gray-500 disabled:text-gray-300"
          >
            Reserve now
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReservationForm;
