"use server";

import { auth, signIn, signOut } from "./auth";
import { getBookings } from "./data-service";
import supabase from "./supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// UPDATE GUEST
export async function updateGuest(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  const nationalID = (formData.get("nationalID") as string)?.trim() || "";
  const nationality = (formData.get("nationality") as string) || null;
  const countryFlag = (formData.get("countryFlag") as string) || null;

  // ✅ safer validation
  if (!/^[a-zA-Z0-9-\s]{6,20}$/.test(nationalID)) {
    throw new Error("Please provide a valid national ID");
  }

  const updateData = {
    nationality,
    countryFlag,
    nationalID,
  };

  // ✅ Use email instead of guestId (safer, guaranteed unique)
  const { error } = await supabase
    .from("guests")
    .update(updateData)
    .eq("email", session.user.email)
    .select()
    .single();

  if (error) {
    console.error(
      "Supabase error in updateGuest:",
      error.message,
      error.details
    );
    throw new Error("Guest could not be updated");
  }

  revalidatePath("/account/profile");
}

// CREATE BOOKING
export async function createBooking(bookingData: any, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  // Find guest record by email
  const { data: guest } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .single();

  if (!guest) throw new Error("Guest not found");

  const newBooking = {
    ...bookingData,
    guestId: guest.id, // ✅ link booking to guest.id
    numGuests: Number(formData.get("numGuests")),
    observations:
      (formData.get("observations") as string)?.slice(0, 1000) || "",
    extrasPrice: 0,
    totalPrice: bookingData.cabinPrice,
    isPaid: false,
    hasBreakfast: false,
    status: "unconfirmed",
  };

  const { error } = await supabase.from("bookings").insert([newBooking]);

  if (error) {
    console.error("Supabase error in createBooking:", error.message);
    throw new Error("Booking could not be created");
  }

  revalidatePath(`/cabins/${bookingData.cabinId}`);
  redirect("/cabins/thankyou");
}

// DELETE BOOKING
export async function deleteBooking(bookingId: number) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  // Look up guest id
  const { data: guest } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .single();

  if (!guest) throw new Error("Guest not found");

  // Ensure user owns booking
  const guestBookings = await getBookings(guest.id);
  const guestBookingIds = guestBookings.map((b) => b.id);

  if (!guestBookingIds.includes(bookingId)) {
    throw new Error("You are not allowed to delete this booking");
  }

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) throw new Error("Booking could not be deleted");

  revalidatePath("/account/reservations");
}

// UPDATE BOOKING
export async function updateBooking(formData: FormData) {
  const bookingId = Number(formData.get("bookingId"));

  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  // Look up guest id
  const { data: guest } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .single();

  if (!guest) throw new Error("Guest not found");

  // Authorization check
  const guestBookings = await getBookings(guest.id);
  const guestBookingIds = guestBookings.map((b) => b.id);

  if (!guestBookingIds.includes(bookingId)) {
    throw new Error("You are not allowed to update this booking");
  }

  // Update
  const updateData = {
    numGuests: Number(formData.get("numGuests")),
    observations:
      (formData.get("observations") as string)?.slice(0, 1000) || "",
  };

  const { error } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .select()
    .single();

  if (error) {
    console.error("Supabase error in updateBooking:", error.message);
    throw new Error("Booking could not be updated");
  }

  revalidatePath(`/account/reservations/edit/${bookingId}`);
  revalidatePath("/account/reservations");

  redirect("/account/reservations");
}

// AUTH HELPERS
export async function signInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
