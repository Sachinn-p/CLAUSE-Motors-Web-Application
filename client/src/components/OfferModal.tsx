import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from "react";
import { api, ApiError } from "../api/client.js";
import type { Vehicle } from "../types/index.js";
import { imageSrc } from "../utils/format.js";

interface OfferModalProps {
  open: boolean;
  vehicle: Vehicle;
  onClose: () => void;
}

type FieldName = "name" | "phone" | "location" | "agreed";
type FieldErrors = Partial<Record<FieldName, string>>;

const NAME_RE = /^[A-Za-z][A-Za-z\s.'-]*$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const REPEATED_DIGIT_RE = /^(\d)\1{9}$/;
const PINCODE_RE = /^[1-9]\d{5}$/;
const LOCATION_RE = /^[A-Za-z0-9][A-Za-z0-9\s,.'-]*$/;

function validateField(
  field: FieldName,
  values: { name: string; phone: string; location: string; agreed: boolean },
): string {
  switch (field) {
    case "name": {
      const v = values.name.trim();
      if (!v) return "Enter your name.";
      if (v.length < 2) return "Name must be at least 2 characters.";
      if (v.length > 100) return "Name must be 100 characters or fewer.";
      if (!NAME_RE.test(v)) return "Enter a valid name (letters and spaces only).";
      return "";
    }
    case "phone": {
      const v = values.phone;
      if (!v) return "Enter your mobile number.";
      if (!PHONE_RE.test(v) || REPEATED_DIGIT_RE.test(v)) {
        return "Enter a valid 10-digit mobile number starting with 6–9.";
      }
      return "";
    }
    case "location": {
      const v = values.location.trim();
      if (!v) return "Enter your city, district, or 6-digit pincode.";
      if (v.length > 120) return "Location must be 120 characters or fewer.";
      if (/^\d+$/.test(v)) {
        if (!PINCODE_RE.test(v)) return "Enter a valid 6-digit pincode.";
        return "";
      }
      if (!/[A-Za-z].*[A-Za-z]/.test(v) || !LOCATION_RE.test(v)) {
        return "Enter a valid city, district, or 6-digit pincode.";
      }
      return "";
    }
    case "agreed":
      return values.agreed
        ? ""
        : "Please agree to the Terms and Conditions and Privacy Policy.";
  }
}

export function OfferModal({ open, vehicle, onClose }: OfferModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const agreedRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setFieldErrors({});
      setSubmitError("");
      setSubmitted(false);
      setConfirmClose(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      setConfirmClose(false);
      dialog.close();
    }
  }, [open]);

  const requestClose = (): void => {
    if (submitted) {
      onClose();
    } else {
      setConfirmClose(true);
    }
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>): void => {
    if (e.target !== dialogRef.current) return;
    if (confirmClose) {
      setConfirmClose(false);
    } else {
      requestClose();
    }
  };

  const updateFieldError = (
    field: FieldName,
    nextValues: { name: string; phone: string; location: string; agreed: boolean },
  ): void => {
    const message = validateField(field, nextValues);
    setFieldErrors((prev) => {
      if (!message && !prev[field]) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const handleNameChange = (value: string): void => {
    setName(value);
    if (fieldErrors.name) {
      updateFieldError("name", { name: value, phone, location, agreed });
    }
  };

  const handlePhoneChange = (raw: string): void => {
    const digits = raw.replace(/\D/g, "");
    const normalized =
      digits.length > 10 && digits.startsWith("91") ? digits.slice(2) : digits;
    const cleaned = normalized.slice(0, 10);
    setPhone(cleaned);
    if (fieldErrors.phone) {
      updateFieldError("phone", { name, phone: cleaned, location, agreed });
    }
  };

  const handleLocationChange = (value: string): void => {
    setLocation(value);
    if (fieldErrors.location) {
      updateFieldError("location", { name, phone, location: value, agreed });
    }
  };

  const handleAgreedChange = (checked: boolean): void => {
    setAgreed(checked);
    updateFieldError("agreed", { name, phone, location, agreed: checked });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSubmitError("");

    const values = { name, phone, location, agreed };
    const nextErrors: FieldErrors = {};
    const fields: FieldName[] = ["name", "phone", "location", "agreed"];
    for (const field of fields) {
      const msg = validateField(field, values);
      if (msg) nextErrors[field] = msg;
    }

    setFieldErrors(nextErrors);
    const firstInvalid = fields.find((f) => nextErrors[f]);
    if (firstInvalid) {
      if (firstInvalid === "name") nameRef.current?.focus();
      else if (firstInvalid === "phone") phoneRef.current?.focus();
      else if (firstInvalid === "location") locationRef.current?.focus();
      else agreedRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await api.createInquiry({
        vehicleId: vehicle.id,
        name: name.trim(),
        phone,
        location: location.trim(),
        agreedToTerms: true,
      });
      setSubmitted(true);
      setName("");
      setPhone("");
      setLocation("");
      setAgreed(true);
      setFieldErrors({});
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) {
        const mapped: FieldErrors = {};
        for (const detail of err.details) {
          if (detail.field === "name" || detail.field === "phone" || detail.field === "location") {
            mapped[detail.field] = detail.message;
          } else if (detail.field === "agreedToTerms") {
            mapped.agreed = detail.message;
          }
        }
        if (Object.keys(mapped).length) {
          setFieldErrors(mapped);
          return;
        }
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={confirmClose ? "offer-leave-title" : "offer-modal-title"}
      onCancel={(e) => {
        e.preventDefault();
        if (confirmClose) {
          setConfirmClose(false);
        } else {
          requestClose();
        }
      }}
      onClick={handleBackdropClick}
      className="m-auto w-[calc(100%-1.5rem)] max-w-[920px] overflow-hidden rounded-[20px] border border-border-subtle bg-white p-0 text-navy shadow-2xl"
    >
      <div className="relative">
        <div
          aria-hidden={confirmClose}
          className={`relative grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-[1.05fr_1fr] md:items-center md:gap-8 ${
            confirmClose ? "pointer-events-none select-none opacity-45 blur-[1px]" : ""
          }`}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={requestClose}
            className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-navy transition-colors hover:bg-mist"
          >
            ×
          </button>

          <div className="overflow-hidden rounded-xl bg-mist">
            <img
              src={imageSrc(vehicle.images[0])}
              alt={`CLAUSE ${vehicle.code}`}
              className="block h-[210px] w-full object-contain sm:h-[260px] md:h-[290px]"
            />
          </div>

          <div className="min-w-0 md:pr-4">
            <h2
              id="offer-modal-title"
              className="mb-5 pr-8 text-xl font-bold tracking-[-0.02em] text-navy sm:text-[22px]"
            >
              Check Latest Offers on CLAUSE<span className="ml-[0.25em]">{vehicle.code}</span>
            </h2>

            {submitted ? (
              <div className="rounded-2xl border border-success-border bg-success-bg p-5 text-center">
                <p className="text-base font-bold text-success">Request received!</p>
                <p className="mt-1.5 text-sm text-navy">
                  Our dealer will contact you shortly with the latest offers on CLAUSE{" "}
                  {vehicle.code}.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-primary mt-5 w-full !rounded-xl"
                >
                  Done
                </button>
              </div>
            ) : (
              <form className="grid gap-3.5" onSubmit={handleSubmit} noValidate>
                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm font-semibold text-danger"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="relative block">
                    <span className="sr-only">Your Name</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className={`pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 ${
                        fieldErrors.name ? "text-danger" : "text-green"
                      }`}
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20a7 7 0 0 1 14 0" strokeLinecap="round" />
                    </svg>
                    <input
                      ref={nameRef}
                      type="text"
                      name="name"
                      autoComplete="name"
                      maxLength={100}
                      required
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "offer-name-error" : undefined}
                      placeholder="Enter Your Name"
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      onBlur={() =>
                        updateFieldError("name", { name, phone, location, agreed })
                      }
                      className={`form-input !pl-11 ${
                        fieldErrors.name ? "!border-danger" : ""
                      }`}
                    />
                  </label>
                  {fieldErrors.name && (
                    <p
                      id="offer-name-error"
                      role="alert"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="relative flex items-center">
                    <span className="sr-only">Mobile number</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className={`pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 ${
                        fieldErrors.phone ? "text-danger" : "text-green"
                      }`}
                    >
                      <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
                      <path d="M11 18h2" strokeLinecap="round" />
                    </svg>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-11 -translate-y-1/2 text-sm font-semibold text-navy sm:text-base"
                    >
                      +91-
                    </span>
                    <input
                      ref={phoneRef}
                      type="tel"
                      name="phone"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={14}
                      required
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? "offer-phone-error" : undefined}
                      placeholder="Enter your mobile number"
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      onBlur={() =>
                        updateFieldError("phone", { name, phone, location, agreed })
                      }
                      className={`form-input !pl-[5.35rem] ${
                        fieldErrors.phone ? "!border-danger" : ""
                      }`}
                    />
                  </label>
                  {fieldErrors.phone && (
                    <p
                      id="offer-phone-error"
                      role="alert"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="relative block">
                    <span className="sr-only">City or District or Pincode</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className={`pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 ${
                        fieldErrors.location ? "text-danger" : "text-green"
                      }`}
                    >
                      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    <input
                      ref={locationRef}
                      type="text"
                      name="location"
                      maxLength={120}
                      required
                      aria-invalid={Boolean(fieldErrors.location)}
                      aria-describedby={
                        fieldErrors.location ? "offer-location-error" : undefined
                      }
                      placeholder="Enter your City or District or Pincode"
                      value={location}
                      onChange={(e) => handleLocationChange(e.target.value)}
                      onBlur={() =>
                        updateFieldError("location", { name, phone, location, agreed })
                      }
                      className={`form-input !pl-11 ${
                        fieldErrors.location ? "!border-danger" : ""
                      }`}
                    />
                  </label>
                  {fieldErrors.location && (
                    <p
                      id="offer-location-error"
                      role="alert"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.location}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mt-0.5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted sm:text-[13px]">
                    <input
                      ref={agreedRef}
                      type="checkbox"
                      checked={agreed}
                      aria-invalid={Boolean(fieldErrors.agreed)}
                      aria-describedby={fieldErrors.agreed ? "offer-agreed-error" : undefined}
                      onChange={(e) => handleAgreedChange(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-green"
                    />
                    <span>
                      By proceeding, you confirm and agree to{" "}
                      <span className="font-semibold text-navy">Terms and Conditions</span>{" "}
                      and <span className="font-semibold text-navy">Privacy Policy</span>.
                    </span>
                  </label>
                  {fieldErrors.agreed && (
                    <p
                      id="offer-agreed-error"
                      role="alert"
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.agreed}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary mt-1.5 w-full !rounded-xl !py-3.5 !text-base"
                >
                  {submitting ? "Submitting..." : "Get Offers"}
                </button>
              </form>
            )}
          </div>
        </div>

        {confirmClose && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/92 px-6 py-6 text-center backdrop-blur-[2px]">
            <img
              src="/leave-confirm.png"
              alt=""
              className="mb-2 h-[144px] w-auto object-contain mix-blend-multiply sm:h-[168px]"
            />

            <h3
              id="offer-leave-title"
              className="text-2xl font-bold tracking-[-0.02em] text-navy sm:text-[28px]"
            >
              Are you sure
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted sm:text-base">
              you want to leave without completing the form?
            </p>

            <div className="mt-6 flex w-full max-w-[360px] items-center justify-center gap-3.5">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmClose(false)}
                className="flex-1 rounded-full border border-border-subtle bg-white px-6 py-3 text-sm font-bold text-[#e11d1d] shadow-xs transition-colors hover:bg-mist sm:text-[15px]"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmClose(false);
                  onClose();
                }}
                className="flex-1 rounded-full bg-[#e11d1d] px-6 py-3 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-90 sm:text-[15px]"
              >
                Yes
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
