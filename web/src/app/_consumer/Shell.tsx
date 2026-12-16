import type { ReactNode } from "react";
import { ReferenceSite } from "../_brand/ReferenceSite";
import styles from "./consumer.module.css";
export default function Shell({ children }: { children: ReactNode }) {
  return <ReferenceSite mainId="account-main"><div className={`${styles.root} ref-account`}>{children}</div></ReferenceSite>;
}
