"use client";

import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";

export function StrongerProfileTransition({ onContinue }: { onContinue: () => void }) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <CardHeader
          title="Let's make your profile stronger 🚀"
          description="Your resume gave us a starting point. Now let's add a few things that help build your complete placement profile."
        />
        <ul className="flex flex-col gap-1 text-sm text-muted">
          <li>Add a few more skills</li>
          <li>Link your GitHub, LinkedIn, and coding profiles</li>
          <li>Confirm your academic details</li>
        </ul>
        <Button onClick={onContinue}>Continue</Button>
      </div>
    </Card>
  );
}
