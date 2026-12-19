"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TopSellingProductCard from "@/components/homepage-top-selling-products/top-selling-product-card";
import type {
  CategoryProduct,
  CategoryProductListing,
} from "@/lib/category-products";
import styles from "./category-products-page.module.css";

const productsPerPage = 16;
const validSortOptions = ["default", "newest", "price-asc", "price-desc"] as const;
const validFilterFlags = ["top-selling", "premium"] as const;
const categoryProductImageSizes =
  "(max-width: 600px) 46vw, (max-width: 900px) 30vw, (max-width: 1150px) 24vw, (max-width: 1300px) 22vw, 280px";
type SortOption = (typeof validSortOptions)[number];
type ProductFilterFlag = (typeof validFilterFlags)[number];

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function getPriceBounds(products: CategoryProduct[]) {
  if (products.length === 0) {
    return { min: 0, max: 1 };
  }

  const prices = products.map((product) => product.price);
  const max = Math.ceil(Math.max(...prices));

  return { min: 0, max: Math.max(1, max) };
}

function getBoundedPrice(value: string | null, fallback: number, bound: number) {
  if (value === null || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed)
    ? Math.max(fallback, Math.min(bound, parsed))
    : fallback;
}

function isValidSort(value: string | null): value is SortOption {
  return validSortOptions.some((option) => option === value);
}

function isValidFilterFlag(value: string): value is ProductFilterFlag {
  return validFilterFlags.some((flag) => flag === value);
}

function writeSearchParams(params: URLSearchParams, replace = false) {
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
  const currentUrl = `${window.location.pathname}${window.location.search}`;

  if (nextUrl === currentUrl) {
    return;
  }

  if (replace) {
    window.history.replaceState(null, "", nextUrl);
  } else {
    window.history.pushState(null, "", nextUrl);
  }
}

function getCurrentPrice(product: CategoryProduct) {
  return product.offerPrice !== null && product.offerPrice < product.price
    ? product.offerPrice
    : product.price;
}

function PriceRangeFilter({
  bounds,
  initialRange,
  disabled,
  onCommit,
}: {
  bounds: { min: number; max: number };
  initialRange: { min: number; max: number };
  disabled: boolean;
  onCommit: (range: { min: number; max: number }) => void;
}) {
  const [range, setRange] = useState(initialRange);
  const rangeStyle = {
    left: `${((range.min - bounds.min) / (bounds.max - bounds.min)) * 100}%`,
    width: `${((range.max - range.min) / (bounds.max - bounds.min)) * 100}%`,
  };

  const commitEndpoint = (endpoint: "min" | "max", value: number) => {
    const nextRange =
      endpoint === "min"
        ? { ...range, min: Math.min(value, range.max) }
        : { ...range, max: Math.max(value, range.min) };

    setRange(nextRange);
    onCommit(nextRange);
  };

  return (
    <div className={styles.priceFilter}>
      <div aria-live="polite" className={styles.priceLabels}>
        <span>{formatPrice(range.min)}</span>
        <span>{formatPrice(range.max)}</span>
      </div>
      <div className={styles.rangeInputs}>
        <span
          aria-hidden="true"
          className={styles.selectedRange}
          style={rangeStyle}
        />
        <input
          aria-label="Minimum price"
          disabled={disabled}
          max={bounds.max}
          min={bounds.min}
          onChange={(event) => {
            const value = Number(event.currentTarget.value);
            setRange((current) => ({
              ...current,
              min: Math.min(value, current.max),
            }));
          }}
          onKeyUp={(event) =>
            commitEndpoint("min", Number(event.currentTarget.value))
          }
          onPointerUp={(event) =>
            commitEndpoint("min", Number(event.currentTarget.value))
          }
          step="1"
          type="range"
          value={range.min}
        />
        <input
          aria-label="Maximum price"
          disabled={disabled}
          max={bounds.max}
          min={bounds.min}
          onChange={(event) => {
            const value = Number(event.currentTarget.value);
            setRange((current) => ({
              ...current,
              max: Math.max(value, current.min),
            }));
          }}
          onKeyUp={(event) =>
            commitEndpoint("max", Number(event.currentTarget.value))
          }
          onPointerUp={(event) =>
            commitEndpoint("max", Number(event.currentTarget.value))
          }
          step="1"
          type="range"
          value={range.max}
        />
      </div>
    </div>
  );
}

export default function CategoryProductsPage({
  listing,
}: {
  listing: CategoryProductListing;
}) {
  const searchParams = useSearchParams();
  const searchParamsKey = searchParams.toString();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const priceBounds = useMemo(
    () => getPriceBounds(listing.products),
    [listing.products],
  );
  const currentParams = useMemo(
    () => new URLSearchParams(searchParamsKey),
    [searchParamsKey],
  );
  const allowedCategoryIds = useMemo(
    () => new Set(listing.childCategories.map((category) => category.id)),
    [listing.childCategories],
  );
  const selectedCategories = useMemo(
    () =>
      Array.from(
        new Set(
          currentParams
            .getAll("category")
            .filter((categoryId) => allowedCategoryIds.has(categoryId)),
        ),
      ),
    [allowedCategoryIds, currentParams],
  );
  const selectedFlags = useMemo(
    () =>
      Array.from(new Set(currentParams.getAll("flag").filter(isValidFilterFlag))),
    [currentParams],
  );
  const requestedMin = getBoundedPrice(
    currentParams.get("min_price"),
    priceBounds.min,
    priceBounds.max,
  );
  const requestedMax = getBoundedPrice(
    currentParams.get("max_price"),
    priceBounds.max,
    priceBounds.max,
  );
  const priceRange = {
    min: Math.min(requestedMin, requestedMax),
    max: Math.max(requestedMin, requestedMax),
  };
  const showOffersOnly = currentParams.get("offer") === "1";
  const sortParameter = currentParams.get("sort");
  const sort = isValidSort(sortParameter) ? sortParameter : "default";
  const requestedPage = Number.parseInt(currentParams.get("page") ?? "1", 10);
  const currentPage =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const updateSearchParams = (
    updates: Record<string, string | string[] | null>,
  ) => {
    const nextParams = new URLSearchParams(window.location.search);

    for (const [key, value] of Object.entries(updates)) {
      nextParams.delete(key);
      if (Array.isArray(value)) {
        value.forEach((entry) => nextParams.append(key, entry));
      } else if (value) {
        nextParams.set(key, value);
      }
    }

    if (!Object.prototype.hasOwnProperty.call(updates, "page")) {
      nextParams.delete("page");
    }

    writeSearchParams(nextParams);
  };

  const toggleCategory = (categoryId: string) => {
    const nextCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];

    updateSearchParams({ category: nextCategories });
  };

  const toggleFlag = (flag: ProductFilterFlag) => {
    const nextFlags = selectedFlags.includes(flag)
      ? selectedFlags.filter((value) => value !== flag)
      : [...selectedFlags, flag];

    updateSearchParams({ flag: nextFlags });
  };

  const filteredProducts = useMemo(() => {
    const matchingProducts = listing.products.filter((product) => {
      const onOffer =
        product.offerPrice !== null && product.offerPrice < product.price;

      return (
        product.price >= priceRange.min &&
        product.price <= priceRange.max &&
        (selectedCategories.length === 0 ||
          selectedCategories.includes(product.categoryId)) &&
        (!selectedFlags.includes("top-selling") || product.isTopSelling) &&
        (!selectedFlags.includes("premium") || product.isPremium) &&
        (!showOffersOnly || onOffer)
      );
    });

    if (sort === "newest") {
      matchingProducts.sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime(),
      );
    } else if (sort === "price-asc") {
      matchingProducts.sort(
        (first, second) => getCurrentPrice(first) - getCurrentPrice(second),
      );
    } else if (sort === "price-desc") {
      matchingProducts.sort(
        (first, second) => getCurrentPrice(second) - getCurrentPrice(first),
      );
    }

    return matchingProducts;
  }, [
    listing.products,
    priceRange.max,
    priceRange.min,
    selectedCategories,
    selectedFlags,
    showOffersOnly,
    sort,
  ]);
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const firstProductIndex = (safePage - 1) * productsPerPage;
  const visibleProducts = filteredProducts.slice(
    firstProductIndex,
    firstProductIndex + productsPerPage,
  );

  const normalizedSearchParams = useMemo(() => {
    const params = new URLSearchParams();

    selectedCategories.forEach((categoryId) =>
      params.append("category", categoryId),
    );
    selectedFlags.forEach((flag) => params.append("flag", flag));

    if (priceRange.min > priceBounds.min) {
      params.set("min_price", String(priceRange.min));
    }

    if (priceRange.max < priceBounds.max) {
      params.set("max_price", String(priceRange.max));
    }

    if (showOffersOnly) {
      params.set("offer", "1");
    }

    if (sort !== "default") {
      params.set("sort", sort);
    }

    if (safePage > 1) {
      params.set("page", String(safePage));
    }

    return params.toString();
  }, [
    priceBounds.max,
    priceBounds.min,
    priceRange.max,
    priceRange.min,
    safePage,
    selectedCategories,
    selectedFlags,
    showOffersOnly,
    sort,
  ]);

  useEffect(() => {
    if (normalizedSearchParams === searchParamsKey) {
      return;
    }

    writeSearchParams(new URLSearchParams(normalizedSearchParams), true);
  }, [normalizedSearchParams, searchParamsKey]);

  const clearFilters = () => {
    const params = new URLSearchParams();

    if (sort !== "default") {
      params.set("sort", sort);
    }

    writeSearchParams(params);
  };

  const changePage = (page: number) => {
    updateSearchParams({ page: String(page) });
  };

  const activeFilters: {
    key: string;
    label: string;
    remove: () => void;
  }[] = listing.childCategories
    .filter((category) => selectedCategories.includes(category.id))
    .map((category) => ({
      key: `category-${category.id}`,
      label: category.name,
      remove: () =>
        updateSearchParams({
          category: selectedCategories.filter((id) => id !== category.id),
        }),
    }));

  if (priceRange.min > priceBounds.min || priceRange.max < priceBounds.max) {
    const priceLabel =
        priceRange.min === priceRange.max
          ? `Price: ${formatPrice(priceRange.min)}`
          : `Price: ${formatPrice(priceRange.min)}–${formatPrice(priceRange.max)}`;

    activeFilters.push({
      key: "price-range",
        label: priceLabel,
      remove: () =>
        updateSearchParams({ min_price: null, max_price: null }),
    });
  }

  const filterFlagLabels: Record<ProductFilterFlag, string> = {
    "top-selling": "Top Selling",
    premium: "Premium",
  };

  selectedFlags.forEach((flag) => {
    activeFilters.push({
      key: `flag-${flag}`,
      label: filterFlagLabels[flag],
      remove: () =>
        updateSearchParams({
          flag: selectedFlags.filter((selectedFlag) => selectedFlag !== flag),
        }),
    });
  });

  if (showOffersOnly) {
    activeFilters.push({
      key: "offer",
      label: "On Offer",
      remove: () => updateSearchParams({ offer: null }),
    });
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{listing.category.name}</h1>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            {listing.parentCategory ? (
              <>
                <li aria-hidden="true">›</li>
                <li>
                  <Link href={`/category/${listing.parentCategory.slug}`}>
                    {listing.parentCategory.name}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true">›</li>
            <li aria-current="page">{listing.category.name}</li>
          </ol>
        </nav>
      </header>

      <div className={styles.listingLayout}>
        <aside
          aria-label="Product filters"
          className={`${styles.sidebar} ${
            isMobileFiltersOpen
              ? styles.mobileFiltersOpen
              : styles.mobileFiltersClosed
          }`}
          id="product-filters"
        >
          <div className={styles.filterHeader}>
            <h2>Filters</h2>
            <button onClick={clearFilters} type="button">
              Clear all
            </button>
          </div>

          <details className={styles.filterSection} open>
            <summary>
              <span>Price Range</span>
              <span aria-hidden="true" className={styles.sectionToggle} />
            </summary>
            <PriceRangeFilter
              bounds={priceBounds}
              disabled={listing.products.length === 0}
              initialRange={priceRange}
              key={`${priceBounds.min}-${priceBounds.max}-${currentParams.get(
                "min_price",
              )}-${currentParams.get("max_price")}`}
              onCommit={(range) =>
                updateSearchParams({
                  min_price:
                    range.min > priceBounds.min ? String(range.min) : null,
                  max_price:
                    range.max < priceBounds.max ? String(range.max) : null,
                })
              }
            />
          </details>

          {listing.childCategories.length > 0 ? (
            <details className={styles.filterSection} open>
              <summary>
                <span>Filter by Category</span>
                <span aria-hidden="true" className={styles.sectionToggle} />
              </summary>
              <div className={styles.checkboxList}>
                {listing.childCategories.map((category) => (
                  <label className={styles.checkboxOption} key={category.id}>
                    <input
                      checked={selectedCategories.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                      type="checkbox"
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </details>
          ) : null}

          <details className={styles.filterSection} open>
            <summary>
              <span>Product Filters</span>
              <span aria-hidden="true" className={styles.sectionToggle} />
            </summary>
            <div className={styles.checkboxList}>
              <label className={styles.checkboxOption}>
                <input
                  checked={selectedFlags.includes("top-selling")}
                  onChange={() => toggleFlag("top-selling")}
                  type="checkbox"
                />
                <span>Top Selling</span>
              </label>
              <label className={styles.checkboxOption}>
                <input
                  checked={selectedFlags.includes("premium")}
                  onChange={() => toggleFlag("premium")}
                  type="checkbox"
                />
                <span>Premium</span>
              </label>
              <label className={styles.checkboxOption}>
                <input
                  checked={showOffersOnly}
                  onChange={() =>
                    updateSearchParams({ offer: showOffersOnly ? null : "1" })
                  }
                  type="checkbox"
                />
                <span>On Offer</span>
              </label>
            </div>
          </details>
        </aside>

        <section
          aria-label={`${listing.category.name} products`}
          className={styles.productsColumn}
        >
          <div className={styles.toolbar}>
            <button
              aria-controls="product-filters"
              aria-expanded={isMobileFiltersOpen}
              className={styles.mobileFilterToggle}
              onClick={() => setIsMobileFiltersOpen((open) => !open)}
              type="button"
            >
              Filters
              {activeFilters.length > 0 ? (
                <span className={styles.filterCount}>
                  {activeFilters.length}
                </span>
              ) : null}
            </button>
            <label className={styles.sortControl}>
              <span>Sort By:</span>
              <select
                onChange={(event) =>
                  updateSearchParams({ sort: event.currentTarget.value })
                }
                value={sort}
              >
                <option value="default">Default Sorting</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
            <p aria-live="polite" className={styles.resultCount}>
              {filteredProducts.length === 0
                ? "No products"
                : `Showing ${firstProductIndex + 1}–${Math.min(
                    firstProductIndex + productsPerPage,
                    filteredProducts.length,
                  )} of ${filteredProducts.length}`}
            </p>
          </div>

          {activeFilters.length > 0 ? (
            <div aria-label="Active filters" className={styles.activeFilters}>
              {activeFilters.map((filter) => (
                <button
                  aria-label={`Remove ${filter.label} filter`}
                  className={styles.activeFilter}
                  key={filter.key}
                  onClick={filter.remove}
                  type="button"
                >
                  <span>{filter.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button
                className={styles.clearFilters}
                onClick={clearFilters}
                type="button"
              >
                Clear filters
              </button>
            </div>
          ) : null}

          {visibleProducts.length > 0 ? (
            <div className={styles.productGrid}>
              {visibleProducts.map((product) => (
                <TopSellingProductCard
                  key={product.id}
                  imageSizes={categoryProductImageSizes}
                  product={product}
                  showTopSellerBadge={false}
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <h2>No products found</h2>
              <p>Try changing or clearing the selected filters.</p>
              <button onClick={clearFilters} type="button">
                Clear filters
              </button>
            </div>
          )}

          {totalPages > 1 ? (
            <nav aria-label="Product pages" className={styles.pagination}>
              <button
                aria-label="Previous page"
                disabled={safePage === 1}
                onClick={() => changePage(safePage - 1)}
                type="button"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    aria-current={page === safePage ? "page" : undefined}
                    aria-label={`Page ${page}`}
                    className={page === safePage ? styles.currentPage : ""}
                    key={page}
                    onClick={() => changePage(page)}
                    type="button"
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                aria-label="Next page"
                disabled={safePage === totalPages}
                onClick={() => changePage(safePage + 1)}
                type="button"
              >
                Next
              </button>
            </nav>
          ) : null}
        </section>
      </div>
    </main>
  );
}
