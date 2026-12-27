"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { friendlyError, getJob, getJobs, type ApiJob, type ApiJobDetail, type JobFilters, type JobsQuery } from "@/lib/orion-api";
import { apiJobToView, type JobView } from "@/lib/job-view";

/* ---- Job detail cache (one GET /jobs/{id} per job per tab; in-flight calls are shared) ---- */
const detailDone = new Map<string, ApiJobDetail>();
const detailInFlight = new Map<string, Promise<ApiJobDetail>>();

export function loadJobDetail(id: string): Promise<ApiJobDetail> {
  const hit = detailDone.get(id);
  if (hit) return Promise.resolve(hit);
  const running = detailInFlight.get(id);
  if (running) return running;
  const p = getJob(id)
    .then((d) => {
      detailDone.set(id, d);
      return d;
    })
    .finally(() => detailInFlight.delete(id));
  detailInFlight.set(id, p);
  return p;
}

interface ListState {
  key: string;
  jobs: ApiJob[];
  total: number;
  /** Accounting jobs dropped so far from the pages loaded (they are not counted in `total`) */
  removed: number;
  page: number;
  totalPages: number;
  error: unknown;
  failed: boolean;
}

export interface LiveJobs {
  jobs: JobView[];
  total: number;
  /** Accounting jobs dropped so far (a lower bound of what the API counts and Orion does not list) */
  removed: number;
  page: number;
  totalPages: number;
  filters: JobFilters | null;
  /** True while page 1 of the current query is loading (also before the first query is known) */
  loading: boolean;
  loadingMore: boolean;
  failed: boolean;
  errorMessage: string | null;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

/**
 * Live jobs for one query (null = not known yet, no request). A new query aborts the previous request, so only the
 * newest response is shown. loadMore appends the next page of the same query.
 */
export function useLiveJobs(query: JobsQuery | null, pageSize = 20): LiveJobs {
  const [state, setState] = useState<ListState | null>(null);
  const [filters, setFilters] = useState<JobFilters | null>(null);
  const [moreBusy, setMoreBusy] = useState(false);
  const [nonce, setNonce] = useState(0);
  const moreCtrl = useRef<AbortController | null>(null);

  const queryKey = query ? JSON.stringify(query) : "";
  const key = query ? `${queryKey}#${nonce}` : "";
  const stable = useMemo(() => (queryKey ? (JSON.parse(queryKey) as JobsQuery) : null), [queryKey]);

  useEffect(() => {
    if (!stable) return;
    const ctrl = new AbortController();
    getJobs({ ...stable, page: 1, page_size: pageSize }, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return;
        if (res.filters) setFilters(res.filters);
        setState({
          key,
          jobs: Array.isArray(res.jobs) ? res.jobs : [],
          // The API counts accounting jobs, which are dropped from every page: take off those seen so far
          // (exact once the last page is loaded; the API cannot filter them out before paging)
          total: Math.max(0, (res.total ?? 0) - (res.removed ?? 0)),
          removed: res.removed ?? 0,
          page: res.page ?? 1,
          totalPages: res.total_pages ?? 1,
          error: null,
          failed: false,
        });
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setState({ key, jobs: [], total: 0, removed: 0, page: 1, totalPages: 1, error: err, failed: true });
      });
    return () => {
      ctrl.abort();
      moreCtrl.current?.abort();
      moreCtrl.current = null;
      setMoreBusy(false);
    };
  }, [stable, key, pageSize]);

  const current = state && state.key === key ? state : null;

  const loadMore = useCallback(() => {
    if (!stable || !current || current.failed || moreBusy || current.page >= current.totalPages) return;
    const ctrl = new AbortController();
    moreCtrl.current?.abort();
    moreCtrl.current = ctrl;
    setMoreBusy(true);
    const nextPage = current.page + 1;
    getJobs({ ...stable, page: nextPage, page_size: pageSize }, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return;
        setState((prev) => {
          if (!prev || prev.key !== key) return prev;
          const seen = new Set(prev.jobs.map((j) => j.id));
          const add = (Array.isArray(res.jobs) ? res.jobs : []).filter((j) => !seen.has(j.id));
          const removed = prev.removed + (res.removed ?? 0);
          return {
            ...prev,
            jobs: [...prev.jobs, ...add],
            page: res.page ?? nextPage,
            totalPages: res.total_pages ?? prev.totalPages,
            removed,
            total: Math.max(0, (res.total ?? prev.total + prev.removed) - removed),
          };
        });
        setMoreBusy(false);
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setMoreBusy(false);
      });
  }, [stable, current, moreBusy, key, pageSize]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);

  const views = useMemo(() => (current ? current.jobs.map(apiJobToView) : []), [current]);

  return {
    jobs: views,
    total: current?.total ?? 0,
    removed: current?.removed ?? 0,
    page: current?.page ?? 1,
    totalPages: current?.totalPages ?? 1,
    filters,
    loading: !current,
    loadingMore: moreBusy,
    failed: !!current?.failed,
    errorMessage: current?.failed ? friendlyError(current.error, "jobs") : null,
    hasMore: !!current && !current.failed && current.page < current.totalPages,
    loadMore,
    retry,
  };
}
