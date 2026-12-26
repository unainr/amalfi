import { FormEvent, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  EXTERIOR_FINISHES,
  SHOWROOM_LOCATIONS,
  type ExteriorFinish,
} from "@/src/data/amalfi";
import {
  type AllocationValidationErrors,
  validateAllocationForm,
} from "@/src/lib/heroScrubMath";

type AllocationFormProps = {
  selectedFinish: ExteriorFinish;
  onSelectFinish: (finish: ExteriorFinish) => void;
  showroom: string;
  onSelectShowroom: (location: string) => void;
};

type SubmittedAllocation = {
  reference: string;
  fullName: string;
  email: string;
  showroom: string;
  finishName: string;
  finishCode: string;
};

export function AllocationForm({
  selectedFinish,
  onSelectFinish,
  showroom,
  onSelectShowroom,
}: AllocationFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<AllocationValidationErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedAllocation | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateAllocationForm({
      fullName,
      email,
      showroom,
      finishId: selectedFinish.id,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const suffix = String(
      (fullName.trim().length * 137 + email.length * 41) % 9000 + 1000
    );
    setSubmitted({
      reference: `AMF-${suffix}`,
      fullName: fullName.trim(),
      email: email.trim(),
      showroom,
      finishName: selectedFinish.name,
      finishCode: selectedFinish.code,
    });
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex h-full flex-col justify-between gap-8"
      >
        <div>
          <div className="flex items-center gap-3 text-[#141413] dark:text-[#f5f5f5]">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: selectedFinish.hex }}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-tech-mono text-xs text-[#141413]/60 dark:text-[#f5f5f5]/60">
              Dossier Confirmed · {submitted.reference}
            </p>
          </div>

          <h3 className="font-editorial-serif mt-5 text-3xl text-[#141413] dark:text-[#f5f5f5] sm:text-4xl">
            Allocation Inquiry Received
          </h3>

          <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-[#141413]/72 dark:text-[#f5f5f5]/72">
            Thank you, {submitted.fullName}. Your private viewing request has
            been logged for{" "}
            <strong className="font-medium text-[#141413] dark:text-[#f5f5f5]">
              {submitted.showroom}
            </strong>{" "}
            in{" "}
            <strong className="font-medium text-[#141413] dark:text-[#f5f5f5]">
              {submitted.finishName}
            </strong>
            . A client specialist will contact{" "}
            <strong className="font-medium text-[#141413] dark:text-[#f5f5f5]">
              {submitted.email}
            </strong>{" "}
            within two business days.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-black/12 py-5 dark:border-white/12">
            <div>
              <dt className="text-xs text-[#141413]/55 dark:text-[#f5f5f5]/55">
                Reference
              </dt>
              <dd className="mt-1 font-tech-mono text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
                {submitted.reference}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#141413]/55 dark:text-[#f5f5f5]/55">
                Lacquer Code
              </dt>
              <dd className="mt-1 font-tech-mono text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
                {submitted.finishCode}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setFullName("");
              setEmail("");
            }}
            className="inline-flex items-center gap-2 border-b border-black/35 pb-1 text-sm font-medium text-[#141413] transition-colors hover:border-[#141413] dark:border-white/35 dark:text-[#f5f5f5] dark:hover:border-white cursor-pointer"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-10"
      aria-label="Private allocation inquiry form"
    >
      <div className="space-y-8">
        <div>
          <p className="text-xs font-medium text-[#141413]/58 dark:text-[#f5f5f5]/58">
            Client Registration
          </p>
          <p className="mt-1 text-sm text-[#141413]/72 dark:text-[#f5f5f5]/72">
            Enter your contact details to reserve a private consultation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="allocation-full-name"
              className="text-xs font-medium text-[#141413]/75 dark:text-[#f5f5f5]/78"
            >
              Full name
            </label>
            <input
              id="allocation-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                }
              }}
              placeholder="Marco Bellini"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "error-full-name" : undefined}
              className="h-11 border-0 border-b border-black/22 bg-transparent px-0 text-[15px] text-[#141413] placeholder:text-[#141413]/35 focus:border-[#141413] focus:outline-none dark:border-white/22 dark:text-[#f5f5f5] dark:placeholder:text-[#f5f5f5]/35 dark:focus:border-white"
            />
            {errors.fullName && (
              <p
                id="error-full-name"
                role="alert"
                className="text-xs text-[#b91c1c] dark:text-[#ff9494]"
              >
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="allocation-email"
              className="text-xs font-medium text-[#141413]/75 dark:text-[#f5f5f5]/78"
            >
              Email address
            </label>
            <input
              id="allocation-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="marco@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "error-email" : undefined}
              className="h-11 border-0 border-b border-black/22 bg-transparent px-0 text-[15px] text-[#141413] placeholder:text-[#141413]/35 focus:border-[#141413] focus:outline-none dark:border-white/22 dark:text-[#f5f5f5] dark:placeholder:text-[#f5f5f5]/35 dark:focus:border-white"
            />
            {errors.email && (
              <p
                id="error-email"
                role="alert"
                className="text-xs text-[#b91c1c] dark:text-[#ff9494]"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <label
              htmlFor="allocation-finish"
              className="text-xs font-medium text-[#141413]/75 dark:text-[#f5f5f5]/78"
            >
              Exterior finish
            </label>
            <select
              id="allocation-finish"
              name="finishId"
              value={selectedFinish.id}
              onChange={(e) => {
                const found = EXTERIOR_FINISHES.find(
                  (item) => item.id === e.target.value
                );
                if (found) onSelectFinish(found);
              }}
              className="h-11 w-full border-0 border-b border-black/22 bg-transparent pr-8 text-[15px] text-[#141413] focus:border-[#141413] focus:outline-none dark:border-white/22 dark:bg-[#111111] dark:text-[#f5f5f5] dark:focus:border-white"
            >
              {EXTERIOR_FINISHES.map((finish) => (
                <option
                  key={finish.id}
                  value={finish.id}
                  className="bg-white text-[#141413] dark:bg-[#141413] dark:text-[#f5f5f5]"
                >
                  {finish.name} — {finish.finishType} ({finish.code})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <label
              htmlFor="allocation-showroom"
              className="text-xs font-medium text-[#141413]/75 dark:text-[#f5f5f5]/78"
            >
              Preferred showroom
            </label>
            <select
              id="allocation-showroom"
              name="showroom"
              value={showroom}
              onChange={(e) => onSelectShowroom(e.target.value)}
              className="h-11 w-full border-0 border-b border-black/22 bg-transparent pr-8 text-[15px] text-[#141413] focus:border-[#141413] focus:outline-none dark:border-white/22 dark:bg-[#111111] dark:text-[#f5f5f5] dark:focus:border-white"
            >
              {SHOWROOM_LOCATIONS.map((loc) => (
                <option
                  key={loc}
                  value={loc}
                  className="bg-white text-[#141413] dark:bg-[#141413] dark:text-[#f5f5f5]"
                >
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Concise live dossier summary row */}
      <dl className="grid grid-cols-2 gap-6 border-t border-black/12 pt-6 sm:grid-cols-3 dark:border-white/12">
        <div>
          <dt className="text-xs text-[#141413]/52 dark:text-[#f5f5f5]/52">
            Lacquer
          </dt>
          <dd className="mt-1 text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
            {selectedFinish.name}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#141413]/52 dark:text-[#f5f5f5]/52">
            Atelier
          </dt>
          <dd className="mt-1 text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
            {showroom.split(" — ")[0]}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs text-[#141413]/52 dark:text-[#f5f5f5]/52">
            Response
          </dt>
          <dd className="mt-1 text-sm font-medium text-[#141413] dark:text-[#f5f5f5]">
            Within 2 days
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-4 border-t border-black/12 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/12">
        <p className="text-xs text-[#141413]/60 dark:text-[#f5f5f5]/58">
          Private appointments arranged directly with a Maranello specialist.
        </p>
        <button
          type="submit"
          style={{ backgroundColor: selectedFinish.hex }}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-sm px-7 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]/50 dark:focus-visible:ring-white/80 cursor-pointer"
        >
          <span>Submit Inquiry</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
