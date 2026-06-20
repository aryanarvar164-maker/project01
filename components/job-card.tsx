"use client";

import { forwardRef } from "react";
import { HNJob } from "@/lib/types";
import { formatAbsoluteTime, extractYCBatch } from "@/lib/hn-api";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight } from "lucide-react";

interface JobCardProps {
  job: HNJob;
}

export const JobCard = forwardRef<HTMLDivElement, JobCardProps>(
  ({ job }, ref) => {
    const ycBatch = extractYCBatch(job.title);
    const hasUrl = Boolean(job.url);

    const TitleTag = hasUrl ? "a" : "div";
    const titleProps = hasUrl
      ? {
          href: job.url,
          target: "_blank",
          rel: "noopener noreferrer",
        }
      : {};

    return (
      <div
        ref={ref}
        className="job-card group relative overflow-hidden rounded-lg border border-wire bg-card pl-5 pr-4 py-4 sm:pl-6 sm:pr-5 sm:py-5 transition-shadow hover:shadow-[0_2px_16px_-4px_rgba(27,27,22,0.12)]"
      >
        {/* Signature left-edge accent bar — pulses orange on entrance, stays as a quiet rail afterward */}
        <span
          aria-hidden="true"
          className="accent-bar absolute left-0 top-0 h-full w-[3px] bg-ember/70 transition-all group-hover:w-[5px] group-hover:bg-ember"
        />

        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <TitleTag
            {...titleProps}
            className={cn_title(hasUrl)}
          >
            {job.title}
            {hasUrl && (
              <ArrowUpRight
                className="inline-block h-4 w-4 shrink-0 -translate-y-0.5 text-ember opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            )}
          </TitleTag>

          {ycBatch && (
            <Badge variant="default" className="shrink-0">
              YC {ycBatch}
            </Badge>
          )}
        </div>

        <div className="hairline mt-3 mb-2.5 sm:mt-3.5 sm:mb-3" />

        <p className="font-mono text-xs text-muted-foreground tabular sm:text-[13px]">
          <span className="text-ink/70">by</span>{" "}
          <span className="font-medium text-ink/90">{job.by}</span>
          <span className="px-1.5 text-wire">·</span>
          <time dateTime={new Date(job.time * 1000).toISOString()}>
            {formatAbsoluteTime(job.time)}
          </time>
        </p>
      </div>
    );
  }
);

JobCard.displayName = "JobCard";

function cn_title(hasUrl: boolean) {
  return [
    "font-sans text-[15px] sm:text-base font-semibold leading-snug text-ink",
    hasUrl
      ? "cursor-pointer underline-offset-[3px] hover:underline hover:text-ember-dark inline-flex items-start gap-1"
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
