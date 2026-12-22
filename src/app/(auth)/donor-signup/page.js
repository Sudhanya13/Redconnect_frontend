"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  ImagePlus,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import indiaLocations from "@/lib/india-locations.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const fieldClassName =
  "h-11 rounded-xl border-slate-200 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-rose-400 focus-visible:ring-rose-500/15";

const selectClassName =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus:border-rose-400 focus:ring-3 focus:ring-rose-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

function FieldIcon({ children }) {
  return (
    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
      {children}
    </span>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [avatar, setAvatar] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [avatarUploadFailed, setAvatarUploadFailed] = useState(false);
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedSubdistrict, setSelectedSubdistrict] = useState("");
  const stateOptions = indiaLocations.states;
  const districtOptions =
    stateOptions.find((state) => state.name === selectedState)?.districts ?? [];
  const subdistrictOptions =
    districtOptions.find((district) => district.name === selectedDistrict)
      ?.subdistricts ?? [];

  const { data: session, isPending: sessionPending } = authClient.useSession();

  useEffect(() => {
    if (
      session &&
      !sessionPending &&
      !isSubmitting &&
      !avatarUploadFailed
    ) {
      router.replace("/");
    }
  }, [
    avatarUploadFailed,
    isSubmitting,
    router,
    session,
    sessionPending,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setAvatarUploadFailed(false);
    setIsSubmitting(true);

    let accountCreated = false;
    try {
      const formData = new FormData(event.currentTarget);
      const password = String(formData.get("password"));
      if (password !== String(formData.get("confirm_password"))) {
        setErrorMessage("Passwords do not match.");
        return;
      }

      const { error } = await authClient.signUp.email({
        name: String(formData.get("name")),
        email: String(formData.get("email")),
        password,
        bloodGroup: String(formData.get("bloodGroup")),
        state: String(formData.get("state")),
        district: String(formData.get("district")),
        subdistrict: String(formData.get("subdistrict")),
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }
      accountCreated = true;

      if (avatar?.file) {
        const uploadFormData = new FormData();
        uploadFormData.append("avatar", avatar.file);
        const uploadResponse = await fetch("/api/avatar-upload", {
          method: "POST",
          body: uploadFormData,
        });
        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || typeof uploadResult.url !== "string") {
          throw new Error(
            uploadResult.error || "Avatar upload failed. You can try again later.",
          );
        }

        const { error: updateError } = await authClient.updateUser({
          image: uploadResult.url,
        });
        if (updateError) {
          throw new Error(updateError.message);
        }
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      if (accountCreated) {
        setAvatarUploadFailed(true);
        setErrorMessage(
          `Your account was created, but the avatar could not be uploaded: ${
            error instanceof Error ? error.message : "Please try again later."
          }`,
        );
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to create your account right now. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (!avatar?.url) return undefined;
    return () => URL.revokeObjectURL(avatar.url);
  }, [avatar]);

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (file) {
      setAvatar({ name: file.name, url: URL.createObjectURL(file), file });
    }
  }

  return (
    <AuthShell
      title="Create your account"
      description="Join the community and help make a difference."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-rose-600 transition-colors hover:text-rose-700"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="name"
              className="text-sm font-semibold text-slate-700"
            >
              Full name
            </Label>
            <div className="relative">
              <FieldIcon>
                <UserRound size={17} aria-hidden="true" />
              </FieldIcon>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                required
                className={`${fieldClassName} pl-10`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-semibold text-slate-700"
            >
              Email address
            </Label>
            <div className="relative">
              <FieldIcon>
                <Mail size={17} aria-hidden="true" />
              </FieldIcon>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className={`${fieldClassName} pl-10`}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="avatar"
            className="text-sm font-semibold text-slate-700"
          >
            Profile photo{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </Label>
          <label
            htmlFor="avatar"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 transition-colors hover:border-rose-300 hover:bg-rose-50/50"
          >
            {avatar ? (
              <Image
                src={avatar.url}
                alt="Selected profile preview"
                width={44}
                height={44}
                unoptimized
                className="size-11 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <ImagePlus size={19} aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-700">
                {avatar?.name || "Choose a profile photo"}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Select an image from your device
              </span>
            </span>
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
              Browse
            </span>
            <input
              id="avatar"
              name="avatar"
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={handleAvatarChange}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="bloodGroup"
              className="text-sm font-semibold text-slate-700"
            >
              Blood group
            </Label>
            <select
              id="bloodGroup"
              name="bloodGroup"
              required
              defaultValue=""
              className={selectClassName}
            >
              <option value="" disabled>
                Select group
              </option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="state"
              className="text-sm font-semibold text-slate-700"
            >
              State / Union territory
            </Label>
            <select
              id="state"
              name="state"
              value={selectedState}
              onChange={(event) => {
                setSelectedState(event.target.value);
                setSelectedDistrict("");
                setSelectedSubdistrict("");
              }}
              required
              className={selectClassName}
            >
              <option value="" disabled>
                Select state / UT
              </option>
              {stateOptions.map((state) => (
                <option key={state.name} value={state.name}>
                  {state.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="district"
              className="text-sm font-semibold text-slate-700"
            >
              District
            </Label>
            <select
              id="district"
              name="district"
              value={selectedDistrict}
              onChange={(event) => {
                setSelectedDistrict(event.target.value);
                setSelectedSubdistrict("");
              }}
              required
              disabled={!selectedState || districtOptions.length === 0}
              className={selectClassName}
            >
              <option value="">
                {!selectedState
                  ? "Select state first"
                  : districtOptions.length
                    ? "Select district"
                    : "No district data available"}
              </option>
              {districtOptions.map((district) => (
                <option key={district.name} value={district.name}>
                  {district.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="subdistrict"
              className="text-sm font-semibold text-slate-700"
            >
              Sub-district
              <span className="ml-1 font-normal text-slate-400">(Block)</span>
            </Label>
            <select
              id="subdistrict"
              name="subdistrict"
              value={selectedSubdistrict}
              onChange={(event) => setSelectedSubdistrict(event.target.value)}
              required
              disabled={!selectedDistrict || subdistrictOptions.length === 0}
              className={selectClassName}
            >
              <option value="">
                {!selectedDistrict
                  ? "Select district first"
                  : subdistrictOptions.length
                    ? "Select sub-district"
                    : "No sub-district data available"}
              </option>
              {subdistrictOptions.map((subdistrict) => (
                <option key={subdistrict} value={subdistrict}>
                  {subdistrict}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="-mt-2 text-xs text-slate-400">
          Location data:{" "}
          <a
            href={indiaLocations.source.url}
            target="_blank"
            rel="noreferrer"
            className="font-medium underline underline-offset-2 hover:text-slate-600"
          >
            GeoNames
          </a>{" "}
          (CC BY 4.0). Coverage may vary by state.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-sm font-semibold text-slate-700"
            >
              Password
            </Label>
            <div className="relative">
              <FieldIcon>
                <LockKeyhole size={17} aria-hidden="true" />
              </FieldIcon>
              <Input
                id="password"
                name="password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
                required
                minLength={8}
                className={`${fieldClassName} px-10`}
              />
              <button
                type="button"
                onClick={() => setShowPasswords((visible) => !visible)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              >
                {showPasswords ? (
                  <EyeOff size={17} aria-hidden="true" />
                ) : (
                  <Eye size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirmPassword"
              className="text-sm font-semibold text-slate-700"
            >
              Confirm password
            </Label>
            <div className="relative">
              <FieldIcon>
                <LockKeyhole size={17} aria-hidden="true" />
              </FieldIcon>
              <Input
                id="confirmPassword"
                name="confirm_password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                required
                minLength={8}
                className={`${fieldClassName} px-10`}
              />
            </div>
          </div>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {errorMessage}
          </p>
        )}

        {avatarUploadFailed ? (
          <Button
            type="button"
            onClick={() => router.replace("/")}
            className="h-12 w-full rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-lg shadow-rose-600/15 hover:bg-rose-700"
          >
            Continue without profile photo
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={isSubmitting || sessionPending}
            className="h-12 w-full rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-lg shadow-rose-600/15 hover:bg-rose-700"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        )}
      </form>
    </AuthShell>
  );
}
