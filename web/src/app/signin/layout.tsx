import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = { title: 'Sign in | SOR7ED', description: 'Sign in to your existing SOR7ED account.', alternates: { canonical: "https://www.sor7ed.com/signin" }, robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) { return children; }
