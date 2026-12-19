import { Suspense } from "react";
import { connection } from "next/server";
import CategoryDirectory from "@/components/category-directory/category-directory";
import styles from "@/components/category-directory/category-directory.module.css";
import { getActiveMainCategories } from "@/lib/category-directory";

async function CategoryDirectoryContent() {
  await connection();
  const categories = await getActiveMainCategories();

  return <CategoryDirectory categories={categories} />;
}

function CategoryDirectoryFallback() {
  return (
    <main aria-busy="true" className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Browse</p>
          <h1 className={styles.heading}>Loading categories...</h1>
        </div>
      </header>
    </main>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoryDirectoryFallback />}>
      <CategoryDirectoryContent />
    </Suspense>
  );
}
