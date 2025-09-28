"use client";

import { useState } from "react";
import SelectCountry from "./SelectCountry"; // ✅ same folder

type Country = {
  name: string;
  flag: string;
};

type UpdateProfileProps = {
  countries: Country[];
};

export default function UpdateProfile({ countries }: UpdateProfileProps) {
  // Full name and email (editable now ✅)
  const [fullName, setFullName] = useState("John Doe");
  const [email, setEmail] = useState("john@example.com");

  // Store just the country name (not flag URL ✅)
  const [selectedCountry, setSelectedCountry] = useState(
    countries.length > 0 ? countries[0].name : ""
  );

  const countryFlag =
    countries.find((c) => c.name === selectedCountry)?.flag ?? "";

  return (
    <form className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col">
      {/* Full name */}
      <div className="space-y-2">
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
        />
      </div>

      {/* Nationality */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="nationality">Where are you from?</label>
          {countryFlag && (
            <img
              src={countryFlag}
              alt={`${selectedCountry} flag`}
              className="h-5 rounded-sm"
            />
          )}
        </div>

        <SelectCountry
          countries={countries}
          name="nationality"
          id="nationality"
          className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
        />
      </div>

      {/* National ID */}
      <div className="space-y-2">
        <label htmlFor="nationalID">National ID number</label>
        <input
          id="nationalID"
          name="nationalID"
          className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm"
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end items-center gap-6">
        <button
          type="submit"
          className="bg-accent-500 px-8 py-4 text-primary-800 font-semibold 
                     hover:bg-accent-600 transition-all 
                     disabled:cursor-not-allowed disabled:bg-gray-500 disabled:text-gray-300"
        >
          Update profile
        </button>
      </div>
    </form>
  );
}
