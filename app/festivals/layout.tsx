import type { ReactNode } from "react";
import { PrepProvider } from "@/components/prep-provider";
import { accountsOpen } from "@/lib/accounts";
import "./festivals.css";

export default function FestivalsLayout({ children }: { children: ReactNode }) {
  return <PrepProvider accounts={accountsOpen}>{children}</PrepProvider>;
}
