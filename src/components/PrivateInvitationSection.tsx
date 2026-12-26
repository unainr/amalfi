import {
  SHOWROOM_LOCATIONS,
  type ExteriorFinish,
} from "@/src/data/amalfi";
import { AllocationForm } from "@/src/components/AllocationForm";

type PrivateInvitationSectionProps = {
  selectedFinish: ExteriorFinish;
  onSelectFinish: (finish: ExteriorFinish) => void;
  showroom: string;
  onSelectShowroom: (location: string) => void;
};

export function PrivateInvitationSection({
  selectedFinish,
  onSelectFinish,
  showroom,
  onSelectShowroom,
}: PrivateInvitationSectionProps) {
  return (
    <section
      id="inquire"
      className="border-t border-black/10 bg-[#f6f6f4] transition-colors duration-300 dark:border-white/10 dark:bg-[#080808]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Atmospheric Atelier Invitation Panel (distinct contrast band) */}
        <div
          data-reveal
          className="relative flex flex-col justify-between gap-12 overflow-hidden px-6 py-20 text-[#f5f5f5] transition-colors duration-700 sm:px-10 lg:col-span-5 lg:px-12 lg:py-28"
          style={{
            background: `linear-gradient(155deg, ${selectedFinish.surfaceTint} 0%, #141413 58%, #0c0c0b 100%)`,
          }}
        >
          {/* Subtle top specular accent line synced to selected paint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] transition-colors duration-700"
            style={{ backgroundColor: selectedFinish.hex }}
          />

          <div>
            <p className="font-tech-mono text-xs text-white/65">
              Private Viewing · By Appointment
            </p>
            <h2
              className="font-editorial-serif mt-4 text-white"
              style={{
                fontSize: "clamp(2.4rem, 4.2vw, 3.6rem)",
                lineHeight: 1.04,
                textWrap: "balance",
              }}
            >
              Reserve an atelier consultation
            </h2>
            <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-white/75">
              Step inside our specification salon to review full-grain leather
              hides, forged wheel finishes, and bespoke paint samples alongside
              your chosen lacquer.
            </p>
          </div>

          {/* Live Selected Specification Slip */}
          <div className="space-y-8">
            <div className="border-t border-white/15 pt-6">
              <p className="text-xs text-white/58">Current build selection</p>
              <div className="mt-3 flex items-center gap-4">
                <span
                  className="h-12 w-12 shrink-0 rounded-sm ring-1 ring-white/25 transition-colors duration-500"
                  style={{ backgroundColor: selectedFinish.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-lg font-medium text-white">
                    {selectedFinish.name}
                  </p>
                  <p className="font-tech-mono text-xs text-white/62">
                    {selectedFinish.finishType} · {selectedFinish.code}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Global Ateliers Quick Selector */}
            <div className="border-t border-white/15 pt-6">
              <p className="text-xs text-white/58">Global ateliers</p>
              <div
                role="radiogroup"
                aria-label="Quick select showroom location"
                className="mt-3 flex flex-col divide-y divide-white/10"
              >
                {SHOWROOM_LOCATIONS.map((location) => {
                  const [city, street] = location.split(" — ");
                  const isActive = location === showroom;
                  return (
                    <button
                      key={location}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onSelectShowroom(location)}
                      className={`flex items-baseline justify-between gap-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer ${
                        isActive
                          ? "text-white"
                          : "text-white/60 hover:text-white/90"
                      }`}
                    >
                      <span className="text-sm font-medium whitespace-nowrap">
                        {city}
                      </span>
                      <span className="truncate text-xs text-white/52">
                        {street}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Crisp Open Stationery Form */}
        <div
          data-reveal
          className="bg-white px-6 py-20 transition-colors duration-300 sm:px-10 dark:bg-[#111111] lg:col-span-7 lg:px-16 lg:py-28"
        >
          <div className="mx-auto flex h-full max-w-[640px] flex-col justify-center">
            <AllocationForm
              selectedFinish={selectedFinish}
              onSelectFinish={onSelectFinish}
              showroom={showroom}
              onSelectShowroom={onSelectShowroom}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
