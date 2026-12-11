import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = { title: 'Save to WhatsApp demo | SOR7ED', description: 'Preview a simulated save. No message is sent and nothing is saved.', alternates: { canonical: "https://www.sor7ed.com/save/demo" }, robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) { return children; }
