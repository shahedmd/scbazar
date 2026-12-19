import { NextRequest, NextResponse, connection } from "next/server";
import { getProductSearchIndex } from "@/lib/product-search-index";

const pageSize = 10;

export async function GET(request: NextRequest) {
  await connection();

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const pageValue = request.nextUrl.searchParams.get("page") ?? "1";
  const page = Number(pageValue);

  if (!Number.isSafeInteger(page) || page < 1 || page > 1000) {
    return NextResponse.json(
      { error: "The requested search page is invalid." },
      { status: 400 },
    );
  }

  if (query.length > 160) {
    return NextResponse.json(
      { error: "Search text must be 160 characters or fewer." },
      { status: 400 },
    );
  }

  if (query.length < 2) {
    return NextResponse.json({
      products: [],
      page: 1,
      pageSize,
      totalCount: 0,
      totalPages: 0,
    });
  }

  const productIndex = await getProductSearchIndex();
  const normalizedQuery = query.toLowerCase();
  const matchingProducts = productIndex.filter((product) =>
    product.name.toLowerCase().includes(normalizedQuery),
  );
  const totalCount = matchingProducts.length;
  const from = (page - 1) * pageSize;
  const products = matchingProducts.slice(from, from + pageSize);

  return NextResponse.json(
    {
      products,
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
