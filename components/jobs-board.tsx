"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { HNJob } from "@/lib/types";
import { fetchJobIds, fetchJobsPage } from "@/lib/hn-api";
import { JobCard } from "@/components/job-card";
import { JobCardSkeleton } from "@/components/job-card-skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, Loader2, TriangleAlert } from "lucide-react";

const PAGE_SIZE = 6;

export function JobsBoard() {
  const [allIds, setAllIds] = useState<number[] | null>(null);
  const [jobs, setJobs] = useState<HNJob[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const newCardsCountRef = useRef(0);

  // Initial load: fetch the full ID list once, then the first page of jobs.
  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      setIsInitialLoading(true);
      setError(null);
      try {
        const ids = await fetchJobIds();
        if (cancelled) return;
        setAllIds(ids);

        const { jobs: firstPage, hasMore: more } = await fetchJobsPage(
          ids,
          0,
          PAGE_SIZE
        );
        if (cancelled) return;

        newCardsCountRef.current = firstPage.length;
        setJobs(firstPage);
        setHasMore(more);
        setPage(0);
      } catch (err) {
        if (!cancelled) {
          setError(
            "Couldn't load job postings from Hacker News. Check your connection and try again."
          );
        }
      } finally {
        if (!cancelled) setIsInitialLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (!allIds || isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    setError(null);
    const nextPage = page + 1;

    try {
      const { jobs: nextJobs, hasMore: more } = await fetchJobsPage(
        allIds,
        nextPage,
        PAGE_SIZE
      );
      newCardsCountRef.current = nextJobs.length;
      setJobs((prev) => [...prev, ...nextJobs]);
      setHasMore(more);
      setPage(nextPage);
    } catch (err) {
      setError("Couldn't load more jobs. Try again.");
    } finally {
      setIsLoadingMore(false);
    }
  }, [allIds, page, hasMore, isLoadingMore]);

  // GSAP entrance: stagger-fade only the cards that just arrived,
  // leaving previously rendered cards untouched.
  useEffect(() => {
    if (!listRef.current || newCardsCountRef.current === 0) return;

    const cards = listRef.current.querySelectorAll(".job-card");
    const newCount = newCardsCountRef.current;
    const newCards = Array.from(cards).slice(cards.length - newCount);
    const accentBars = newCards.map((card) =>
      card.querySelector(".accent-bar")
    );

    const ctx = gsap.context(() => {
      gsap.fromTo(
        newCards,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out",
          stagger: 0.07,
        }
      );
      gsap.fromTo(
        accentBars,
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 0.4,
          ease: "power2.out",
          stagger: 0.07,
          transformOrigin: "top",
        }
      );
    });

    newCardsCountRef.current = 0;
    return () => ctx.revert();
  }, [jobs]);

  return (
    <div className="w-full">
      <div ref={listRef} className="flex flex-col gap-3 sm:gap-3.5">
        {isInitialLoading &&
          Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <JobCardSkeleton key={`skeleton-${i}`} />
          ))}

        {!isInitialLoading &&
          jobs.map((job) => <JobCard key={job.id} job={job} />)}
      </div>

      {!isInitialLoading && jobs.length === 0 && !error && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-wire py-12 text-center">
          <Briefcase className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="font-mono text-sm text-muted-foreground">
            No job postings right now. Check back soon.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!isInitialLoading && hasMore && (
        <div className="mt-6 flex justify-center">
          <Button onClick={handleLoadMore} disabled={isLoadingMore} size="lg">
            {isLoadingMore ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Loading jobs
              </>
            ) : (
              "Load more jobs"
            )}
          </Button>
        </div>
      )}

      {!isInitialLoading && !hasMore && jobs.length > 0 && (
        <p className="mt-6 text-center font-mono text-xs text-muted-foreground">
          — end of the listings —
        </p>
      )}
    </div>
  );
}
