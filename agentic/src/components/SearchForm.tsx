"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./SearchForm.module.css";
import { TRENDING_QUERIES } from "@/lib/constants";

type SearchFormProps = {
  initialQuery?: string;
  autoFocus?: boolean;
  variant?: "default" | "compact";
  showActions?: boolean;
};

const searchIcons = {
  search: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 5L20.49 19l-5-5zm-6 0C7.02 14 5 11.98 5 9.5S7.02 5 9.5 5 14 7.02 14 9.5 11.98 14 9.5 14z"
      />
    </svg>
  ),
  mic: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm4.5-3A4.5 4.5 0 0 1 12 16.5 4.5 4.5 0 0 1 7.5 12H6a6 6 0 0 0 5 5.91V21h2v-3.09A6 6 0 0 0 18 12z"
      />
    </svg>
  ),
  lens: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21 12a9 9 0 0 0-9-9H9a7 7 0 0 0-7 7v3a9 9 0 0 0 9 9h3a7 7 0 0 0 7-7zM5 10a4 4 0 0 1 4-4h3a6 6 0 0 1 6 6 4 4 0 0 1-4 4h-3a6 6 0 0 1-6-6z"
      />
    </svg>
  ),
};

export function SearchForm({
  initialQuery = "",
  autoFocus = false,
  variant = "default",
  showActions = false,
}: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const luckyCandidates = useMemo(
    () => TRENDING_QUERIES.filter(Boolean),
    [],
  );

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleLucky = () => {
    if (!luckyCandidates.length) {
      return;
    }
    const randomTopic =
      luckyCandidates[Math.floor(Math.random() * luckyCandidates.length)];
    router.push(`/search?q=${encodeURIComponent(randomTopic)}`);
  };

  return (
    <form
      className={`${styles.form} ${variant === "compact" ? styles.compact : ""}`}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Agentic search"
    >
      <div className={styles.field}>
        <button className={styles.iconButton} type="submit" aria-label="Search">
          {searchIcons.search}
        </button>
        <input
          type="search"
          name="q"
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder="Search Agentic or type a URL"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={styles.input}
          aria-label="Search terms"
        />
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Search by voice"
          title="Search by voice (mock)"
        >
          {searchIcons.mic}
        </button>
        <button
          className={styles.iconButton}
          type="button"
          aria-label="Search by image"
          title="Search by image (mock)"
        >
          {searchIcons.lens}
        </button>
      </div>
      {showActions && (
        <div className={styles.actions}>
          <button className={styles.actionButton} type="submit">
            Google Search
          </button>
          <button
            className={styles.actionButton}
            type="button"
            onClick={handleLucky}
          >
            I&apos;m Feeling Lucky
          </button>
        </div>
      )}
    </form>
  );
}

export default SearchForm;
