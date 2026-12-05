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
    <main className="min-h-dvh w-full bg-light-surface dark:bg-dark-surface">
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 items-center px-4 py-8 sm:px-8 sm:py-12 xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-16 xl:px-12">
        <section className="hidden xl:flex flex-col items-start gap-8">
          <div className="flex items-center gap-gutter-md">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <DownBotLogoMark className="w-5 h-5" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              DownBot
            </span>
          </div>

          <div className="flex flex-col items-start gap-4">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {eyebrow}
            </span>

            <h1 className="max-w-xl font-serif text-5xl leading-[1.08] tracking-tight text-balance text-light-on-surface dark:text-dark-on-surface">
              {editorialTitle}
            </h1>

            <p className="max-w-md font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {editorialSubtitle}
            </p>
          </div>
        </section>

        <section className="w-full max-w-md mx-auto xl:mx-0">
          <div className="mb-6 flex items-center gap-3 xl:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <DownBotLogoMark className="w-5 h-5" />
            </div>
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              DownBot
            </span>
          </div>

          <article className="w-full rounded-2xl border border-black/8 dark:border-white/10 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 sm:p-8">
            <header className="mb-6 flex flex-col gap-2">
              <h2 className="font-serif text-3xl tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                {cardTitle}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {cardSubtitle}
              </p>
            </header>

            <div className="flex flex-col gap-5">{children}</div>

            <footer className="mt-6 pt-5 border-t border-black/[0.07] dark:border-white/8 flex flex-wrap items-center justify-center gap-1.5 text-center">
              {footer}
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
