/**
 * PAGINATION & CHUNKED LOADING ENGINE
 *
 * Prevents rendering massive datasets into the DOM simultaneously.
 * Provides accessible slice bounds, page jumping, and performance optimization.
 */

import { useState, useMemo, useEffect } from "react";

export interface PaginationState<T> {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  paginatedItems: T[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  canNext: boolean;
  canPrev: boolean;
}

export function usePagination<T>(
  items: T[],
  initialPageSize = 24,
  initialPage = 1,
): PaginationState<T> {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Reset to page 1 if items length changes (e.g. after filter change)
  useEffect(() => {
    setCurrentPage(1);
  }, [items.length]);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Ensure current page is within valid range
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const paginatedItems = useMemo(() => {
    return items.slice(startIndex, endIndex);
  }, [items, startIndex, endIndex]);

  const canPrev = safePage > 1;
  const canNext = safePage < totalPages;

  const setPage = (p: number) => {
    const target = Math.min(Math.max(1, p), totalPages);
    setCurrentPage(target);
  };

  const nextPage = () => {
    if (canNext) setCurrentPage((prev) => prev + 1);
  };

  const prevPage = () => {
    if (canPrev) setCurrentPage((prev) => prev - 1);
  };

  return {
    currentPage: safePage,
    pageSize,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    paginatedItems,
    setPage,
    setPageSize,
    nextPage,
    prevPage,
    canNext,
    canPrev,
  };
}
