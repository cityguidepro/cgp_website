"use client";

import { Gutter } from "@payloadcms/ui";
import { useSearchParams } from "next/navigation";
import { Button } from "../shared/cgp/Button";
import Link from "next/link";
import { useCommunitySections } from "./OfficialNav";
import OfficialPanel from "./OfficialPanel";
import styles from "./ContentDashboard.module.css";

export default function ContentDashboard() {
  const sections = useCommunitySections();
  const panel = useSearchParams().get("panel");
  if (panel === "official" || panel === "posts") {
    return (
      <Gutter>
        <OfficialPanel key={panel} start={panel} />
      </Gutter>
    );
  }
  return (
    <Gutter className={styles.dashboard}>
      <h1>社区管理后台</h1>
      {sections.map(({ title, links }) => (
        <section key={title}>
          <h2>{title}</h2>
          <div className={styles.grid}>
            {links.map(({ id, label, description, href, create }) => (
              <div key={id} className={styles.card}>
                <Link className={styles.entry} href={href}>
                  <strong>{label}</strong>
                  <span>{description}</span>
                </Link>
                {create ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    className={styles.add}
                    href={create}
                    aria-label={"新建" + label}
                  >
                    新建
                  </Button>
                ) : (
                  <span className={styles.arrow} aria-hidden>
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </Gutter>
  );
}
