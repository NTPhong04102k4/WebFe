import type { ReactNode } from "react";

export type ContentSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

/** Khung cho các trang nội dung tĩnh (giới thiệu, pháp lý, bài viết). */
export function ContentPage({
  title,
  meta,
  intro,
  sections,
  children,
}: {
  title: string;
  meta?: string;
  intro?: string;
  sections: ContentSection[];
  children?: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
      {meta ? <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{meta}</p> : null}
      {intro ? (
        <p className="mt-4 leading-relaxed text-slate-700 dark:text-slate-300">{intro}</p>
      ) : null}
      {sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {section.heading}
          </h2>
          {section.paragraphs?.map((text) => (
            <p key={text} className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">
              {text}
            </p>
          ))}
          {section.items ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700 dark:text-slate-300">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      {children}
    </article>
  );
}
