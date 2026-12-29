"use client";

import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";
import { MonthCalendar } from "@/components/MonthCalendar";
import { useInterviewCalendar } from "../context";

// The month grid — sits where "Placement Readiness" used to, top-right of the
// dashboard. Its companion <BookmarksCard> shows the selected day's entries.
export function CalendarCard() {
  const { view, setView, markers, selectedDate, setSelectedDate, todayIso, openForCreate } =
    useInterviewCalendar();

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Interview Calendar"
        action={
          <Button size="sm" onClick={() => openForCreate()}>
            + Add
          </Button>
        }
      />
      <MonthCalendar
        year={view.year}
        month={view.month}
        markers={markers}
        selectedDate={selectedDate}
        todayIso={todayIso}
        onSelectDate={setSelectedDate}
        onMonthChange={(year, month) => setView({ year, month })}
      />
    </Card>
  );
}
