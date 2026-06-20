import { JobsBoard } from "@/components/jobs-board";

export default function Home() {
  return (
    <main className="paper-grain min-h-screen pb-20">
      <div className="container max-w-[680px]">
        <header className="pb-8 pt-12 sm:pt-16">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ember">
              YC · jobs
            </span>
            <span className="hairline flex-1" />
            <time
              className="font-mono text-[11px] tabular text-muted-foreground"
              dateTime={new Date().toISOString()}
            >
              live feed
            </time>
          </div>

          <h1 className="mt-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Hacker News Jobs Board
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-[15px]">
            Fresh roles from YC-backed companies, pulled straight from the
            Hacker News API.
          </p>
        </header>

        <JobsBoard />
      </div>
    </main>
  );
}
