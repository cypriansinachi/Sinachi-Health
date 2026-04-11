"use client";

import * as React from "react";
import {
  DayPicker,
  type DateRange,
  type Matcher,
} from "react-day-picker";
import { startOfToday } from "date-fns";
import {
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
} from "@phosphor-icons/react";
import { cn } from "../../lib/utils";

const calendarClassNames = {
  root: "w-full p-1",
  months: "flex flex-col gap-4 w-full",
  month: "w-full space-y-3",
  month_caption: "flex h-10 items-center justify-center px-1 relative",
  caption_label: "text-sm font-semibold text-foreground",
  nav: "flex items-center gap-1 absolute inset-x-0 top-0 h-10 justify-between px-0.5 pointer-events-none",
  button_previous:
    "pointer-events-auto inline-flex size-9 items-center justify-center rounded-lg border border-border/60 bg-surface text-foreground shadow-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30",
  button_next:
    "pointer-events-auto inline-flex size-9 items-center justify-center rounded-lg border border-border/60 bg-surface text-foreground shadow-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30",
  month_grid: "w-full border-collapse",
  weeks: "w-full",
  weekdays: "flex w-full justify-between gap-0.5 mb-1",
  weekday:
    "w-9 text-center text-[0.65rem] font-bold uppercase tracking-wide text-text-muted",
  week: "mt-1 flex w-full justify-between gap-0.5",
  day: "relative flex h-9 w-9 items-center justify-center p-0 text-center",
  day_button: cn(
    "inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium text-foreground transition-colors",
    "hover:bg-brand-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/35",
    "aria-selected:opacity-100"
  ),
  selected:
    "!bg-brand-primary !text-text-light hover:!bg-brand-primary-hover hover:!text-text-light rounded-lg",
  today: "font-bold text-brand-primary",
  outside: "text-text-muted/35 aria-selected:text-text-light/90",
  disabled: "text-text-muted/30 cursor-not-allowed hover:bg-transparent opacity-50",
  range_start: "!bg-brand-primary !text-text-light rounded-lg rounded-r-none",
  range_end: "!bg-brand-primary !text-text-light rounded-lg rounded-l-none",
  range_middle:
    "rounded-none !bg-brand-primary/15 !text-brand-primary aria-selected:!bg-brand-primary/20",
};

type CalendarBase = {
  className?: string;
  defaultMonth?: Date;
  /** 0 Sunday — 1 Monday */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  disabled?: Matcher | Matcher[];
  /** Shorthand: block past dates */
  disablePast?: boolean;
};

export type SinachiCalendarSingleProps = CalendarBase & {
  mode: "single";
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
};

export type SinachiCalendarRangeProps = CalendarBase & {
  mode: "range";
  selected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
};

export type SinachiCalendarProps =
  | SinachiCalendarSingleProps
  | SinachiCalendarRangeProps;

export function SinachiCalendar(props: SinachiCalendarProps) {
  const {
    className,
    defaultMonth,
    weekStartsOn = 1,
    disabled: disabledProp,
    disablePast = true,
  } = props;

  const disabled = React.useMemo(() => {
    const matchers: Matcher[] = [];
    if (disablePast) matchers.push({ before: startOfToday() });
    if (disabledProp) {
      if (Array.isArray(disabledProp)) matchers.push(...disabledProp);
      else matchers.push(disabledProp);
    }
    return matchers.length ? matchers : undefined;
  }, [disablePast, disabledProp]);

  const components = React.useMemo(
    () => ({
      Chevron: (p: {
        className?: string;
        orientation?: "left" | "right" | "up" | "down";
      }) =>
        p.orientation === "left" ? (
          <CaretLeft className={cn("size-4", p.className)} weight="bold" />
        ) : p.orientation === "right" ? (
          <CaretRight className={cn("size-4", p.className)} weight="bold" />
        ) : p.orientation === "up" ? (
          <CaretUp className={cn("size-4", p.className)} weight="bold" />
        ) : (
          <CaretDown className={cn("size-4", p.className)} weight="bold" />
        ),
    }),
    []
  );

  if (props.mode === "single") {
    return (
      <div className={cn("rounded-xl border border-border/50 bg-surface/50 p-2", className)}>
        <DayPicker
          mode="single"
          selected={props.selected}
          onSelect={props.onSelect}
          defaultMonth={defaultMonth ?? props.selected ?? new Date()}
          weekStartsOn={weekStartsOn}
          disabled={disabled}
          showOutsideDays
          classNames={calendarClassNames}
          components={components}
        />
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border border-border/50 bg-surface/50 p-2", className)}>
      <DayPicker
        mode="range"
        selected={props.selected}
        onSelect={props.onSelect}
        defaultMonth={defaultMonth ?? props.selected?.from ?? new Date()}
        weekStartsOn={weekStartsOn}
        disabled={disabled}
        showOutsideDays
        classNames={calendarClassNames}
        components={components}
      />
    </div>
  );
}

export type { DateRange };
