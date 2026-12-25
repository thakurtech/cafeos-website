import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyView } from "@/components/policy-view";
import { policies } from "@/content/legal";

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
  return <PolicyView policy={p} />;
}
