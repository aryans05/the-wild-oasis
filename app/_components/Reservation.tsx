import DateSelector from "./DateSelector";
import ReservationForm from "./ReservationForm";
import { getSettings, getBookedDatesByCabinId } from "@/app/_lib/data-service";

interface ReservationProps {
  cabinId: string;
}

export default async function Reservation({ cabinId }: ReservationProps) {
  try {
    // Fetch settings + booked dates in parallel
    const [settings, bookedDates] = await Promise.all([
      getSettings(),
      getBookedDatesByCabinId(cabinId),
    ]);

    return (
      <div className="grid grid-cols-2 gap-8 border border-primary-800 min-h-[400px] mb-10 text-accent-400">
        {/* Pass settings and bookedDates into DateSelector */}
        <DateSelector settings={settings} bookedDates={bookedDates} />
        <ReservationForm />
      </div>
    );
  } catch (error) {
    console.error("Failed to load settings or booked dates:", error);

    return (
      <div className="p-6 border border-red-600 text-center text-red-500">
        <p className="font-semibold mb-3">
          Something went wrong while loading reservation data.
        </p>
        <button className="bg-accent-500 text-primary-900 font-semibold py-2 px-4 rounded">
          Try again
        </button>
      </div>
    );
  }
}
