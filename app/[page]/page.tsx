import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { policies, updated } from "@/content/legal";

type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(policies).map((page) => ({ page }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  const p = policies[page];
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${page}` } } : {};
}

export default async function PolicyPage({ params }: Props) {
  const p = policies[(await params).page];
  if (!p) notFound();
  return (
    <>
      <Header />
      <main id="main" className="wrap policy">
        <h1>{p.title}</h1>
        <ul className="short">{p.short.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="policy-body">
          {p.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              <div>{s.p.map((t) => <p key={t}>{t}</p>)}</div>
            </section>
          ))}
        </div>
        <p className="note">Last updated {updated}.</p>
      </main>
      <Footer />
    </>
  );
}
