"use client";

import { useEffect, useRef, useState } from "react";
import { InputField, TextareaField } from "@/components/FormField";
import { Button } from "@/components/Button";
import {
  useStudentProfile,
  useUpdateStudentProfile,
  useUploadProfilePhoto,
  useRemoveProfilePhoto,
} from "../hooks";
import { profileApi } from "../api";
import type { StudentProfile } from "../types";

type FormState = Partial<
  Pick<
    StudentProfile,
    "fullName" | "bio" | "phone" | "location" | "college" | "degree" | "branch" | "graduationYear"
  >
>;

// Reused by both the Profile > Overview tab and Onboarding Step 1 — one
// implementation of "basic information," not two forms drifting apart.
export function BasicInfoForm({ onSaved }: { onSaved?: () => void }) {
  const { data: profile } = useStudentProfile();
  const updateProfile = useUpdateStudentProfile();
  const [form, setForm] = useState<FormState>({});

  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName,
        bio: profile.bio ?? "",
        phone: profile.phone ?? "",
        location: profile.location ?? "",
        college: profile.college ?? "",
        degree: profile.degree ?? "",
        branch: profile.branch ?? "",
        graduationYear: profile.graduationYear ?? undefined,
      });
    }
  }, [profile]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateProfile.mutate(
      { ...form, graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined },
      { onSuccess: onSaved },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfilePhotoField />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Full name"
          required
          value={form.fullName ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
        />
        <InputField
          label="Phone number"
          type="tel"
          value={form.phone ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
        />
        <div className="sm:col-span-2">
          <TextareaField
            label="Bio"
            hint="A short tagline shown on your dashboard, e.g. 'B.Tech CSE '28 | DSA with C++ | 2x hackathon finalist'"
            maxLength={300}
            rows={2}
            value={form.bio ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          />
        </div>
        <InputField
          label="Location"
          value={form.location ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          hint="City, state"
        />
        <InputField
          label="College / Institute"
          value={form.college ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))}
        />
        <InputField
          label="Degree"
          value={form.degree ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))}
          placeholder="B.Tech"
        />
        <InputField
          label="Branch"
          value={form.branch ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
          placeholder="Computer Science Engineering"
        />
        <InputField
          label="Graduation year"
          type="number"
          min={1950}
          max={2100}
          value={form.graduationYear ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, graduationYear: Number(e.target.value) }))}
        />

        <div className="sm:col-span-2">
          <Button type="submit" isLoading={updateProfile.isPending}>
            Save
          </Button>
          {updateProfile.isError && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {(updateProfile.error as Error).message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg"];
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

function ProfilePhotoField() {
  const { data: profile } = useStudentProfile();
  const upload = useUploadProfilePhoto();
  const remove = useRemoveProfilePhoto();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const hasPhoto = !!profile?.photoStorageKey;
  const src = hasPhoto ? profileApi.photoSrc(`${profile?.id ?? ""}-${version}`) : null;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Please choose a PNG or JPEG image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("Image must be 10 MB or smaller.");
      return;
    }
    upload.mutate(file, {
      onSuccess: () => setVersion((v) => v + 1),
      onError: (err) => setError((err as Error).message),
    });
  }

  return (
    <div className="flex items-center gap-4">
      <div
        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 text-2xl font-bold text-brand"
        aria-hidden="true"
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          (profile?.fullName?.charAt(0) ?? "?").toUpperCase()
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-foreground">Profile photo</p>
        <p className="text-xs text-muted">PNG or JPEG, up to 10 MB. Shown as your avatar on the dashboard.</p>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handleFile}
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            isLoading={upload.isPending}
            onClick={() => inputRef.current?.click()}
          >
            {hasPhoto ? "Change photo" : "Upload photo"}
          </Button>
          {hasPhoto && (
            <Button
              type="button"
              size="sm"
              variant="danger"
              isLoading={remove.isPending}
              onClick={() => remove.mutate()}
            >
              Remove
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
