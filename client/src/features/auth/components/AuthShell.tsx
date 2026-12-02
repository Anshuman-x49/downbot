import type { ReactNode } from "react";
import { DownBotLogoMark } from "./AuthIcons";

interface AuthShellProps {
  eyebrow: string;
  editorialTitle: string;
  editorialSubtitle: string;
  cardTitle: string;
  cardSubtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Editorial Split + Double-Bezel architectural frame preserving Stitch tokens
 * and high-end-visual-design spatial rhythm for DownBot.
 */
export function AuthShell({
  eyebrow,
  editorialTitle,
  editorialSubtitle,
  cardTitle,
  cardSubtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="relative min-h-[100dvh] w-full flex items-center justify-center px-4 py-8 md:px-10 md:py-24 overflow-x-clip bg-light-surface dark:bg-dark-surface">
      {/* Atmospheric warm terracotta radial mesh (static, GPU-safe) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_16%_14%,rgba(201,100,66,0.12),transparent_65%),radial-gradient(ellipse_55%_50%_at_86%_84%,rgba(181,87,58,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_18%_12%,rgba(217,119,87,0.16),transparent_65%),radial-gradient(ellipse_60%_50%_at_85%_85%,rgba(181,87,58,0.11),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-light-primary-container/60 to-transparent dark:via-dark-primary/60"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
        {/* Left Editorial Column */}
        <section className="w-full lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left gap-gutter-xl animate-downbot-enter">
          <div className="flex items-center gap-gutter-md">
            <div className="p-0.5 rounded-xl bg-black/[0.06] dark:bg-white/[0.08] ring-1 ring-black/[0.05] dark:ring-white/[0.08]">
              <div className="w-9 h-9 rounded-[10px] flex items-center justify-center bg-gradient-to-br from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">
                <DownBotLogoMark className="w-5 h-5" />
              </div>
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              DownBot
            </span>
          </div>

          <div className="flex flex-col items-center lg:items-start gap-gutter-lg">
            <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium bg-light-surface-container/80 dark:bg-dark-surface-container-low/90 text-light-primary dark:text-dark-primary ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary"
              />
              {eyebrow}
            </span>

            <h1 className="font-display text-[clamp(2.15rem,4.3vw,3.5rem)] leading-[1.08] tracking-[-0.03em] text-balance text-light-on-surface dark:text-dark-on-surface max-w-xl">
              {editorialTitle}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-md">
              {editorialSubtitle}
            </p>
          </div>

          {/* Desktop Double-Bezel architectural detail card */}
          <div className="hidden lg:block w-full max-w-md pt-gutter-sm">
            <div className="rounded-[2rem] p-1.5 bg-black/[0.04] dark:bg-white/[0.03] ring-1 ring-black/[0.06] dark:ring-white/[0.07]">
              <div className="rounded-[calc(2rem-0.375rem)] bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/95 p-gutter-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)] dark:shadow-[inset_0_1px_1px_rgba(245,244,238,0.1)] flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Session Architecture
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                    v2.4
                  </span>
                </div>
                <div className="h-px bg-black/[0.06] dark:bg-white/[0.07]" />
                <dl className="grid grid-cols-2 gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Token Custody
                    </dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                      HttpOnly + Memory
                    </dd>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Workspace Sync
                    </dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                      Streaming Ready
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Right Double-Bezel Auth Card */}
        <section className="w-full lg:col-span-6 flex justify-center lg:justify-end animate-downbot-enter-delayed">
          <div className="w-full max-w-md rounded-[2rem] p-1.5 sm:p-2 bg-black/[0.04] dark:bg-white/[0.03] ring-1 ring-black/[0.07] dark:ring-white/[0.08]">
            <article className="relative w-full rounded-[calc(2rem-0.375rem)] sm:rounded-[calc(2rem-0.5rem)] bg-light-surface-container-low dark:bg-dark-surface-container-low shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_1px_rgba(245,244,238,0.14)] p-gutter-xl sm:p-card-pad flex flex-col gap-gutter-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-light-primary-container/70 to-transparent dark:via-dark-primary/70"
              />

              <header className="flex flex-col gap-gutter-xs text-center">
                <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  {cardTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {cardSubtitle}
                </p>
              </header>

              <div className="flex flex-col gap-gutter-xl">{children}</div>

              <footer className="pt-gutter-lg border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-center gap-gutter-xs">
                {footer}
              </footer>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
