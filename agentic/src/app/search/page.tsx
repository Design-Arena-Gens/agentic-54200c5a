import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import styles from "./search.module.css";
import {
  SEARCH_TABS,
  TRENDING_QUERIES,
} from "@/lib/constants";
import {
  fetchImageResults,
  fetchKnowledgePanel,
  fetchNewsResults,
  fetchWebResults,
  ImageResult,
  KnowledgePanel,
  NewsResult,
  WebResult,
} from "@/lib/search";

type SearchParams = {
  q?: string;
  tab?: string;
};

const IMPLEMENTED_TABS = new Set(["all", "news", "images"]);

const googleLetters = ["G", "o", "o", "g", "l", "e"] as const;
const googleColors = ["blue", "red", "yellow", "blue", "green", "red"] as const;

const hashString = (input: string) => {
  let hash = 7;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) % 2_147_483_647;
  }
  return hash;
};

const computeResultStats = (query: string) => {
  const hash = hashString(query || "search");
  const count = 1_200_000 + (hash % 2_000_000);
  const duration = (0.22 + (hash % 40) / 100).toFixed(2);
  return { count, duration };
};

const formatResultsCount = (count: number) =>
  new Intl.NumberFormat("en-US").format(count);

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const differenceFromNow = (date: string | undefined) => {
  if (!date) {
    return "";
  }
  const then = new Date(date).getTime();
  if (Number.isNaN(then)) {
    return "";
  }
  const now = Date.now();
  const diffMs = then - now;
  const diffMinutes = Math.round(diffMs / (1000 * 60));

  if (Math.abs(diffMinutes) < 60) {
    return relativeTimeFormatter.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return relativeTimeFormatter.format(diffHours, "hour");
  }

  const diffDays = Math.round(diffHours / 24);
  return relativeTimeFormatter.format(diffDays, "day");
};

const generateRelatedSearches = (query: string) => {
  const trimmed = query.toLowerCase().trim();
  const base = trimmed || "search";
  const tokens = base.split(" ").filter(Boolean);
  const primary = tokens[0] ?? base;

  const suggestions = new Set<string>([
    `${base} news`,
    `${base} latest`,
    `${primary} meaning`,
    `${base} tutorial`,
    `${primary} vs alternatives`,
    `${base} near me`,
    `${base} 2024`,
  ]);

  while (suggestions.size < 8) {
    suggestions.add(`${base} insights ${suggestions.size}`);
  }

  return Array.from(suggestions);
};

const generatePeopleAlsoAsk = (query: string) => {
  const base = query.toLowerCase().trim() || "search";
  return [
    `What is ${base}?`,
    `How does ${base} work?`,
    `Why is ${base} trending right now?`,
    `What are the best resources to learn ${base}?`,
  ];
};

const buildTabHref = (tab: string, query: string) => {
  const params = new URLSearchParams();
  params.set("q", query);
  if (tab !== "all") {
    params.set("tab", tab);
  }
  return `/search?${params.toString()}`;
};

const renderKnowledgePanel = (panel: KnowledgePanel | null) => {
  if (!panel) {
    return null;
  }

  return (
    <aside className={styles.knowledgePanel}>
      {panel.thumbnail && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={styles.knowledgeImage}
          src={panel.thumbnail}
          alt={panel.title}
          loading="lazy"
        />
      )}
      <h2 className={styles.knowledgeTitle}>{panel.title}</h2>
      {panel.description && (
        <p className={styles.knowledgeSubtitle}>{panel.description}</p>
      )}
      <p className={styles.knowledgeExtract}>{panel.extract}</p>
      {panel.infobox && (
        <dl className={styles.knowledgeMeta}>
          {panel.infobox.map((entry) => (
            <div key={entry.label} className={styles.knowledgeMetaRow}>
              <dt>{entry.label}</dt>
              <dd>{entry.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        className={styles.knowledgeLink}
        href={panel.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        View full profile
      </Link>
    </aside>
  );
};

const renderWebResults = (results: WebResult[]) => {
  if (!results.length) {
    return (
      <div className={styles.emptyState}>
        <h2>No results found</h2>
        <p>Try searching for different keywords or check your spelling.</p>
      </div>
    );
  }

  return (
    <div className={styles.webResults}>
      {results.map((result) => (
        <article key={result.id} className={styles.resultItem}>
          <Link
            className={styles.resultUrl}
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {(() => {
              try {
                return new URL(result.url).hostname;
              } catch {
                return result.url;
              }
            })()}
          </Link>
          <Link
            className={styles.resultTitle}
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <h3>{result.title}</h3>
          </Link>
          {result.description && (
            <p className={styles.resultDescription}>{result.description}</p>
          )}
          {result.snippet && (
            <p className={styles.resultSnippet}>{result.snippet}</p>
          )}
        </article>
      ))}
    </div>
  );
};

const renderNews = (news: NewsResult[]) => {
  if (!news.length) {
    return (
      <div className={styles.emptyState}>
        <h2>No top stories yet</h2>
        <p>We&apos;ll surface headlines as soon as we find relevant coverage.</p>
      </div>
    );
  }

  return (
    <div className={styles.newsGrid}>
      {news.map((item) => (
        <article key={item.id} className={styles.newsCard}>
          <Link
            className={styles.newsTitle}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {item.title}
          </Link>
          <div className={styles.newsMeta}>
            <span>{item.source}</span>
            {item.publishedAt && (
              <span>{differenceFromNow(item.publishedAt)}</span>
            )}
            {typeof item.points === "number" && (
              <span>{item.points} points</span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

const renderImages = (images: ImageResult[]) => {
  if (!images.length) {
    return (
      <div className={styles.emptyState}>
        <h2>No images found</h2>
        <p>Try searching with a broader topic or different keywords.</p>
      </div>
    );
  }

  return (
    <div className={styles.imageGrid}>
      {images.map((image) => (
        <Link
          key={image.id}
          className={styles.imageTile}
          href={image.contextLink ?? image.image}
          target="_blank"
          rel="noopener noreferrer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.image} alt={image.title} loading="lazy" />
          <span className={styles.imageCaption}>{image.title}</span>
        </Link>
      ))}
    </div>
  );
};

const renderPeopleAlsoAsk = (questions: string[], query: string) => (
  <section className={styles.peopleSection}>
    <h2>People also ask</h2>
    <ul>
      {questions.map((question) => (
        <li key={question}>
          <Link href={`/search?q=${encodeURIComponent(question)}`}>
            {question}
          </Link>
        </li>
      ))}
    </ul>
    <Link
      className={styles.peopleFooter}
      href={`/search?q=${encodeURIComponent(query)}&tab=news`}
    >
      View more answers
    </Link>
  </section>
);

const renderRelatedSearches = (related: string[]) => (
  <section className={styles.relatedSection}>
    <h2>Related searches</h2>
    <div className={styles.relatedChips}>
      {related.map((term) => (
        <Link
          key={term}
          className="chip"
          href={`/search?q=${encodeURIComponent(term)}`}
        >
          {term}
        </Link>
      ))}
    </div>
  </section>
);

const renderTrendingRail = (query: string) => (
  <section className={styles.trendingRail}>
    <h3>Searches related to {query}</h3>
    <ul>
      {TRENDING_QUERIES.map((topic) => (
        <li key={topic}>
          <Link href={`/search?q=${encodeURIComponent(topic)}`}>{topic}</Link>
        </li>
      ))}
    </ul>
  </section>
);

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const query = (searchParams.q ?? "").toString().trim();
  const tabParam = (searchParams.tab ?? "").toString().toLowerCase();
  const activeTab = tabParam && SEARCH_TABS.some((tab) => tab.value === tabParam)
    ? tabParam
    : "all";

  if (!query) {
    return (
      <div className={styles.emptyLayout}>
        <header className={styles.header}>
          <Link className={styles.logo} href="/">
            {googleLetters.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className={styles[googleColors[index]]}
              >
                {letter}
              </span>
            ))}
          </Link>
          <SearchForm variant="compact" />
        </header>
        <main className={styles.emptyState}>
          <h1>Search Agentic</h1>
          <p>Type something into the search box to explore the web.</p>
        </main>
      </div>
    );
  }

  const [webResults, newsResults, imageResults] = await Promise.all([
    fetchWebResults(query),
    (activeTab === "all" || activeTab === "news")
      ? fetchNewsResults(query)
      : Promise.resolve([] as NewsResult[]),
    (activeTab === "all" || activeTab === "images")
      ? fetchImageResults(query)
      : Promise.resolve([] as ImageResult[]),
  ]);

  const knowledgePanel = await fetchKnowledgePanel(
    webResults[0]?.title ?? query,
  );

  const implemented = IMPLEMENTED_TABS.has(activeTab);

  const { count: simulatedResultsCount, duration: simulatedTime } =
    computeResultStats(query);

  const related = generateRelatedSearches(query);
  const peopleAlsoAsk = generatePeopleAlsoAsk(query);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.logo} href="/">
          {googleLetters.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className={styles[googleColors[index]]}
            >
              {letter}
            </span>
          ))}
        </Link>
        <div className={styles.searchFormWrapper}>
          <SearchForm variant="compact" initialQuery={query} />
        </div>
        <div className={styles.headerActions}>
          <button type="button">Settings</button>
          <button type="button">Tools</button>
        </div>
      </header>

      <nav className={styles.tabs} aria-label="Search types">
        {SEARCH_TABS.map((tab) => (
          <Link
            key={tab.value}
            className={`${styles.tab} ${
              activeTab === tab.value ? styles.activeTab : ""
            } ${IMPLEMENTED_TABS.has(tab.value) ? "" : styles.tabDisabled}`}
            href={buildTabHref(tab.value, query)}
            aria-current={activeTab === tab.value ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <main className={styles.main}>
        <div className={styles.meta}>
          About {formatResultsCount(simulatedResultsCount)} results (
          {simulatedTime} seconds)
        </div>
        <div className={styles.layout}>
          <section className={styles.resultsColumn}>
            {!implemented && (
              <div className={styles.comingSoon}>
                <h2>{SEARCH_TABS.find((tab) => tab.value === activeTab)?.label} search</h2>
                <p>
                  We&apos;re still training this experience. In the meantime,
                  discover highlights from the web below.
                </p>
              </div>
            )}

            {(activeTab === "all" || !implemented) && (
              <>
                {renderWebResults(webResults)}
                {renderPeopleAlsoAsk(peopleAlsoAsk, query)}
                <section className={styles.topStories}>
                  <div className={styles.sectionHeader}>
                    <h2>Top stories</h2>
                    <Link href={buildTabHref("news", query)}>More news</Link>
                  </div>
                  {renderNews(newsResults.slice(0, 3))}
                </section>
                {renderRelatedSearches(related)}
              </>
            )}

            {activeTab === "news" && implemented && (
              <>
                <div className={styles.sectionHeader}>
                  <h2>Top stories</h2>
                  <span className={styles.sectionSubtitle}>
                    Curated from Hacker News and the open web
                  </span>
                </div>
                {renderNews(newsResults)}
              </>
            )}

            {activeTab === "images" && implemented && (
              <>
                <div className={styles.sectionHeader}>
                  <h2>Images</h2>
                  <span className={styles.sectionSubtitle}>
                    Powered by NASA open imagery
                  </span>
                </div>
                {renderImages(imageResults)}
              </>
            )}
          </section>

          <aside className={styles.sidebar}>
            {renderKnowledgePanel(knowledgePanel)}
            {renderTrendingRail(query)}
          </aside>
        </div>
      </main>
    </div>
  );
}
