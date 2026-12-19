"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import styles from "./product-search-box.module.css";

const minimumQueryLength = 2;
const searchDebounceMs = 300;

type SearchProduct = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  price: number;
  currentPrice: number;
};

type SearchResponse = {
  products: SearchProduct[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

function isSearchProduct(value: unknown): value is SearchProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;

  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.slug === "string" &&
    typeof product.imageUrl === "string" &&
    typeof product.price === "number" &&
    typeof product.currentPrice === "number"
  );
}

function isSearchResponse(value: unknown): value is SearchResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    Array.isArray(response.products) &&
    response.products.every(isSearchProduct) &&
    typeof response.page === "number" &&
    typeof response.pageSize === "number" &&
    typeof response.totalCount === "number" &&
    typeof response.totalPages === "number"
  );
}

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export default function ProductSearchBox({
  className,
}: {
  className: string;
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const normalizedQuery = query.trim();
  const shouldShowDropdown = isOpen && normalizedQuery.length > 0;
  const shouldSearch =
    isOpen && normalizedQuery.length >= minimumQueryLength;

  useEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !root.contains(event.target)
      ) {
        setIsOpen(false);
        setIsLoading(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, []);

  useEffect(() => {
    if (!shouldSearch) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const searchParams = new URLSearchParams({
          q: normalizedQuery,
          page: String(page),
        });
        const response = await fetch(
          `/api/product-search?${searchParams.toString()}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Product search failed with status ${response.status}.`);
        }

        const result: unknown = await response.json();

        if (!isSearchResponse(result)) {
          throw new Error("Product search returned an invalid response.");
        }

        setProducts(result.products);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
        setActiveIndex(-1);
        setErrorMessage(null);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setProducts([]);
        setTotalCount(0);
        setTotalPages(0);
        setErrorMessage("Search is temporarily unavailable. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, searchDebounceMs);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [normalizedQuery, page, shouldSearch]);

  function selectProduct(product: SearchProduct) {
    setIsOpen(false);
    setIsLoading(false);
    setQuery("");
    setProducts([]);
    setPage(1);
    setActiveIndex(-1);
    router.push(`/product/${product.slug}`);
  }

  function selectActiveProduct() {
    const product = products[activeIndex] ?? products[0];

    if (product) {
      selectProduct(product);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const nextQuery = event.target.value;

    setQuery(nextQuery);
    setPage(1);
    setProducts([]);
    setTotalCount(0);
    setTotalPages(0);
    setActiveIndex(-1);
    setErrorMessage(null);
    setIsOpen(true);
    setIsLoading(nextQuery.trim().length >= minimumQueryLength);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && products.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, products.length - 1));
    } else if (event.key === "ArrowUp" && products.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && shouldShowDropdown) {
      event.preventDefault();
      selectActiveProduct();
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      setIsLoading(false);
      setActiveIndex(-1);
    }
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    setProducts([]);
    setActiveIndex(-1);
    setErrorMessage(null);
    setIsLoading(true);
    inputRef.current?.focus();
  }

  return (
    <div
      className={`${styles.root} ${className}`}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
          setIsLoading(false);
          setActiveIndex(-1);
        }
      }}
      ref={rootRef}
    >
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          selectActiveProduct();
        }}
        role="search"
      >
        <input
          aria-activedescendant={
            activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          aria-autocomplete="list"
          aria-controls={
            products.length > 0 && !isLoading && !errorMessage
              ? listboxId
              : undefined
          }
          aria-expanded={shouldShowDropdown}
          aria-label="Search for products"
          autoComplete="off"
          className={styles.input}
          maxLength={160}
          onChange={handleInputChange}
          onFocus={() => {
            if (normalizedQuery.length > 0) {
              setIsOpen(true);
              setIsLoading(normalizedQuery.length >= minimumQueryLength);
            }
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search for products"
          ref={inputRef}
          role="combobox"
          type="search"
          value={query}
        />
        <button
          aria-label="Search products"
          className={styles.searchButton}
          type="submit"
        >
          <svg
            aria-hidden="true"
            fill="none"
            viewBox="0 0 24 24"
            width="20"
            height="20"
          >
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.2 4.2" />
          </svg>
        </button>
      </form>

      {shouldShowDropdown && (
        <div className={styles.dropdown}>
          {normalizedQuery.length < minimumQueryLength ? (
            <p className={styles.message} role="status">
              Type at least {minimumQueryLength} characters to search.
            </p>
          ) : isLoading ? (
            <p className={styles.message} role="status">
              Searching products...
            </p>
          ) : errorMessage ? (
            <p className={`${styles.message} ${styles.error}`} role="alert">
              {errorMessage}
            </p>
          ) : products.length === 0 ? (
            <p className={styles.message} role="status">
              No products match &quot;{normalizedQuery}&quot;.
            </p>
          ) : (
            <>
              <p className={styles.resultSummary} role="status">
                {totalCount} {totalCount === 1 ? "product" : "products"} found
              </p>
              <div
                aria-label="Product search results"
                className={styles.results}
                id={listboxId}
                role="listbox"
              >
                {products.map((product, index) => {
                  const hasOffer = product.currentPrice < product.price;

                  return (
                    <button
                      aria-selected={activeIndex === index}
                      className={
                        activeIndex === index
                          ? `${styles.result} ${styles.activeResult}`
                          : styles.result
                      }
                      id={`${listboxId}-option-${index}`}
                      key={product.id}
                      onClick={() => selectProduct(product)}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveIndex(index)}
                      role="option"
                      tabIndex={-1}
                      type="button"
                    >
                      <span className={styles.imageFrame}>
                        <Image
                          alt=""
                          fill
                          sizes="48px"
                          src={product.imageUrl}
                          unoptimized
                        />
                      </span>
                      <span className={styles.productName}>{product.name}</span>
                      <span className={styles.priceBlock}>
                        <span className={styles.currentPrice}>
                          {formatPrice(product.currentPrice)}
                        </span>
                        {hasOffer && (
                          <span className={styles.originalPrice}>
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {totalPages > 1 && (
                <nav
                  aria-label="Product search pagination"
                  className={styles.pagination}
                >
                  <button
                    aria-label="Previous search results page"
                    disabled={page <= 1}
                    onClick={() => changePage(page - 1)}
                    type="button"
                  >
                    Previous
                  </button>
                  <span aria-live="polite">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    aria-label="Next search results page"
                    disabled={page >= totalPages}
                    onClick={() => changePage(page + 1)}
                    type="button"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
