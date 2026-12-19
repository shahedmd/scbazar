"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CategoryDirectoryItem } from "./types";
import styles from "./category-directory.module.css";

export default function CategoryDirectory({
  categories,
}: {
  categories: CategoryDirectoryItem[];
}) {
  const [search, setSearch] = useState("");
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    if (!query) {
      return categories;
    }

    return categories.filter((category) =>
      category.name.toLocaleLowerCase().includes(query),
    );
  }, [categories, search]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Find what you need</p>
          <h1 className={styles.heading}>All Categories</h1>
          <p className={styles.description}>
            Browse our main categories to find your everyday essentials.
          </p>
        </div>
        <label className={styles.searchBox}>
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 4 4" />
          </svg>
          <span className={styles.srOnly}>Search categories</span>
          <input
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search categories"
            type="search"
            value={search}
          />
        </label>
      </header>

      <p aria-live="polite" className={styles.resultCount}>
        {filteredCategories.length}{" "}
        {filteredCategories.length === 1 ? "category" : "categories"}
      </p>

      {filteredCategories.length > 0 ? (
        <div className={styles.grid}>
          {filteredCategories.map((category) => (
            <Link
              className={styles.card}
              href={category.href}
              key={category.id}
            >
              <span className={styles.imageFrame}>
                {category.imageUrl ? (
                  <Image
                    alt={category.name}
                    className={styles.image}
                    fill
                    sizes="(max-width: 600px) 42vw, (max-width: 900px) 28vw, 210px"
                    src={category.imageUrl}
                    unoptimized
                  />
                ) : (
                  <span aria-hidden="true" className={styles.imageFallback}>
                    {category.name.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className={styles.categoryName}>{category.name}</span>
              <span aria-hidden="true" className={styles.arrow}>
                →
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>
          {categories.length === 0
            ? "No active categories are available right now."
            : `No categories match "${search.trim()}".`}
        </p>
      )}
    </main>
  );
}
