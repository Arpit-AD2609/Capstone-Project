"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { InputField, SelectField } from "@/components/FormField";
import { QueryState } from "@/components/DataState";
import { VerificationBadge } from "@/components/Badge";
import type { ExternalPlatform } from "@placivo/enums-constants";
import {
  useExternalProfiles,
  useConnectExternalProfile,
  useDisconnectExternalProfile,
  useSyncExternalProfile,
} from "../hooks";

const SYNCABLE_PLATFORMS: ExternalPlatform[] = ["GITHUB", "LEETCODE"];

// A student has one competitive-programming profile, not three — these
// platforms share a single "Coding Platform" slot below rather than each
// getting their own always-visible card.
export const CODING_PLATFORMS: ExternalPlatform[] = ["LEETCODE", "CODECHEF", "HACKERRANK"];

// Exported (not file-private) so features/onboarding's lightweight External
// Links step can reuse the same platform labels/placeholders and card UI
// instead of re-implementing the grid a second time.
export const PLATFORM_META: Record<ExternalPlatform, { label: string; placeholder: string; usernameLabel: string }> = {
  GITHUB: { label: "GitHub", placeholder: "https://github.com/yourhandle", usernameLabel: "Username" },
  LINKEDIN: { label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname", usernameLabel: "Headline (optional)" },
  LEETCODE: { label: "LeetCode", placeholder: "https://leetcode.com/yourhandle", usernameLabel: "Username" },
  CODECHEF: { label: "CodeChef", placeholder: "https://codechef.com/users/yourhandle", usernameLabel: "Username" },
  HACKERRANK: { label: "HackerRank", placeholder: "https://hackerrank.com/yourhandle", usernameLabel: "Username" },
};

export function ExternalProfilesSectionPage() {
  const query = useExternalProfiles();

  return (
    <Card>
      <CardHeader
        title="External Profiles"
        description="Connect GitHub, LinkedIn, and one coding platform. GitHub and LeetCode support live stat sync; others are manual-entry links."
      />
      <QueryState isLoading={query.isLoading} isError={query.isError} data={query.data} onRetry={() => query.refetch()}>
        {(profiles) => (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PlatformCard platform="GITHUB" existing={profiles.find((p) => p.platform === "GITHUB")} />
            <PlatformCard platform="LINKEDIN" existing={profiles.find((p) => p.platform === "LINKEDIN")} />
            <CodingPlatformCard existing={profiles.find((p) => CODING_PLATFORMS.includes(p.platform))} />
          </div>
        )}
      </QueryState>
    </Card>
  );
}

interface ExistingProfile {
  platform: ExternalPlatform;
  username: string | null;
  profileUrl: string;
  verificationStatus: string;
  lastSyncedAt: string | null;
}

export function PlatformCard({ platform, existing }: { platform: ExternalPlatform; existing?: ExistingProfile }) {
  const meta = PLATFORM_META[platform];
  const connect = useConnectExternalProfile();
  const disconnect = useDisconnectExternalProfile();
  const sync = useSyncExternalProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(existing?.username ?? "");
  const [profileUrl, setProfileUrl] = useState(existing?.profileUrl ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profileUrl) return;
    connect.mutate({ platform, data: { username: username || undefined, profileUrl } }, { onSuccess: () => setIsEditing(false) });
  }

  if (!existing && !isEditing) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-border p-4">
        <p className="font-medium text-foreground">{meta.label}</p>
        <p className="text-sm text-muted">Not connected</p>
        <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
          Connect
        </Button>
      </div>
    );
  }

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border border-border p-4">
        <p className="font-medium text-foreground">{meta.label}</p>
        <InputField
          label="Profile URL"
          required
          type="url"
          placeholder={meta.placeholder}
          value={profileUrl}
          onChange={(e) => setProfileUrl(e.target.value)}
        />
        <InputField label={meta.usernameLabel} value={username} onChange={(e) => setUsername(e.target.value)} />
        <div className="flex gap-2">
          <Button size="sm" type="submit" isLoading={connect.isPending}>
            Save
          </Button>
          <Button size="sm" variant="ghost" type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-foreground">{meta.label}</p>
        <VerificationBadge status={existing!.verificationStatus as never} />
      </div>
      <a href={existing!.profileUrl} target="_blank" rel="noreferrer" className="truncate text-sm text-brand hover:underline">
        {existing!.username || existing!.profileUrl}
      </a>
      <p className="text-xs text-muted">
        {existing!.lastSyncedAt ? `Last synced ${new Date(existing!.lastSyncedAt).toLocaleDateString()}` : "Manually entered"}
      </p>
      <div className="flex flex-wrap gap-2">
        {SYNCABLE_PLATFORMS.includes(platform) && (
          <Button size="sm" variant="secondary" isLoading={sync.isPending} onClick={() => sync.mutate(platform)}>
            Sync now
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => disconnect.mutate(platform)}>
          Disconnect
        </Button>
      </div>
      {sync.isError && <p className="text-xs text-danger">{(sync.error as Error).message}</p>}
    </div>
  );
}

// One slot shared by LeetCode/CodeChef/HackerRank — switching platform here
// disconnects whichever one was previously connected first. Exported so
// features/onboarding's External Links step reuses the same slot.
export function CodingPlatformCard({ existing }: { existing?: ExistingProfile }) {
  const connect = useConnectExternalProfile();
  const disconnect = useDisconnectExternalProfile();
  const sync = useSyncExternalProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [platform, setPlatform] = useState<ExternalPlatform>(existing?.platform ?? "LEETCODE");
  const [username, setUsername] = useState(existing?.username ?? "");
  const [profileUrl, setProfileUrl] = useState(existing?.profileUrl ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profileUrl) return;
    const data = { username: username || undefined, profileUrl };
    if (existing && existing.platform !== platform) {
      disconnect.mutate(existing.platform, {
        onSuccess: () => connect.mutate({ platform, data }, { onSuccess: () => setIsEditing(false) }),
      });
    } else {
      connect.mutate({ platform, data }, { onSuccess: () => setIsEditing(false) });
    }
  }

  if (!existing && !isEditing) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-border p-4">
        <p className="font-medium text-foreground">Coding Platform</p>
        <p className="text-sm text-muted">Not connected</p>
        <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
          Connect
        </Button>
      </div>
    );
  }

  if (isEditing) {
    const meta = PLATFORM_META[platform];
    const isPending = connect.isPending || disconnect.isPending;
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border border-border p-4">
        <p className="font-medium text-foreground">Coding Platform</p>
        <SelectField
          label="Platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value as ExternalPlatform)}
          options={CODING_PLATFORMS.map((p) => ({ value: p, label: PLATFORM_META[p].label }))}
        />
        <InputField
          label="Profile URL"
          required
          type="url"
          placeholder={meta.placeholder}
          value={profileUrl}
          onChange={(e) => setProfileUrl(e.target.value)}
        />
        <InputField label={meta.usernameLabel} value={username} onChange={(e) => setUsername(e.target.value)} />
        <div className="flex gap-2">
          <Button size="sm" type="submit" isLoading={isPending}>
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => {
              setIsEditing(false);
              setPlatform(existing?.platform ?? "LEETCODE");
              setUsername(existing?.username ?? "");
              setProfileUrl(existing?.profileUrl ?? "");
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  const meta = PLATFORM_META[existing!.platform];
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium text-foreground">{meta.label}</p>
        <VerificationBadge status={existing!.verificationStatus as never} />
      </div>
      <a href={existing!.profileUrl} target="_blank" rel="noreferrer" className="truncate text-sm text-brand hover:underline">
        {existing!.username || existing!.profileUrl}
      </a>
      <p className="text-xs text-muted">
        {existing!.lastSyncedAt ? `Last synced ${new Date(existing!.lastSyncedAt).toLocaleDateString()}` : "Manually entered"}
      </p>
      <div className="flex flex-wrap gap-2">
        {SYNCABLE_PLATFORMS.includes(existing!.platform) && (
          <Button size="sm" variant="secondary" isLoading={sync.isPending} onClick={() => sync.mutate(existing!.platform)}>
            Sync now
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
          Change platform
        </Button>
        <Button size="sm" variant="danger" onClick={() => disconnect.mutate(existing!.platform)}>
          Disconnect
        </Button>
      </div>
      {sync.isError && <p className="text-xs text-danger">{(sync.error as Error).message}</p>}
    </div>
  );
}
