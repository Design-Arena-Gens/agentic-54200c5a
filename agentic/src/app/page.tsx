import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import styles from "./page.module.css";
import { FOOTER_LINK_GROUPS, TRENDING_QUERIES } from "@/lib/constants";

const APPS_DOTS = Array.from({ length: 9 });

const trendVolumeForIndex = (index: number) =>
  12 + ((index + 3) * 7) % 26;

export default function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav className={styles.headerLinks}>
          <Link className={styles.headerLink} href="/search?q=gmail">
            Gmail
          </Link>
          <Link className={styles.headerLink} href="/search?q=google+images">
            Images
          </Link>
        </nav>
        <button className={styles.appsButton} type="button" title="Google apps">
          <span className="sr-only">Google apps</span>
          <span className={styles.appsGrid}>
            {APPS_DOTS.map((_, index) => (
              <span key={index} />
            ))}
          </span>
        </button>
        <Link className={styles.signIn} href="/search?q=how+to+sign+in">
          Sign in
        </Link>
      </header>

      <main className={styles.main}>
        <span className={styles.logo} aria-label="Google">
          <span className={`${styles.letter} ${styles.blue}`}>G</span>
          <span className={`${styles.letter} ${styles.red}`}>o</span>
          <span className={`${styles.letter} ${styles.yellow}`}>o</span>
          <span className={`${styles.letter} ${styles.blue}`}>g</span>
          <span className={`${styles.letter} ${styles.green}`}>l</span>
          <span className={`${styles.letter} ${styles.red}`}>e</span>
        </span>
        <SearchForm showActions autoFocus />
        <div className={styles.callout}>
          Discover answers, news, and inspiration with Agentic Search.
        </div>
        <section className={styles.trending} aria-label="Trending searches">
          <div className={styles.trendingHeader}>
            <h2 className={styles.trendingTitle}>Trending searches</h2>
            <span className="chip">Updated live</span>
          </div>
          <ul className={styles.trendingGrid}>
            {TRENDING_QUERIES.map((query, index) => (
              <li key={query}>
                <Link
                  className={styles.trendingItem}
                  href={`/search?q=${encodeURIComponent(query)}`}
                >
                  <span className={styles.trendBadge}>
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.trendKeyword}>{query}</span>
                  <span className={styles.trendMeta}>
                    Popular with {trendVolumeForIndex(index)}K+ searches
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerRow}>
          <span>Agentic · Earth</span>
          <span>Carbon neutral since 2024</span>
        </div>
        <div className={styles.footerRow}>
          <div className={styles.footerLinks}>
            {FOOTER_LINK_GROUPS.map((group) => (
              <div className={styles.footerColumn} key={group.heading}>
                {group.links.map((link) => (
                  <Link
                    key={link.label}
                    className={styles.footerLink}
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      link.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
