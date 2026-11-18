import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { ClipboardCheck, Files, FolderKanban, Plus, Rows3, Rows4, UserPlus } from "lucide-react";
import { useDocumentDeletion } from "@components/DeleteDocumentModal";
import type { DocumentField } from "@components/DocumentTable";
import { Link } from "@components/Link";
import { SearchField } from "@components/SearchField";
import { Toggle } from "@components/Toggle";
import { useCache, useLoadFailure, useStoredBoolean } from "@contexts";
import { cx, getDocumentDashboard, type DocumentDashboard } from "@services";

import HOME_CONFIG from "../HomePage.json";
import { DashboardSection } from "./DashboardSection";
import { createDashboardIndex, searchDashboard } from "./dashboardSearch";
import "./DashboardView.css";

const DASHBOARD_COPY = HOME_CONFIG.DASHBOARD;
const DASHBOARD_CACHE_KEY = "dashboard";
const COMPACT_STORAGE_KEY = "coreview.dashboard.compact";
const SEARCH_DEBOUNCE_MS = 300;

const DASHBOARD_CONFIG = {
  actions: {
    title: DASHBOARD_COPY.ACTIONS.TITLE,
    icon: ClipboardCheck,
    fields: ["stage", "category", "title", "lastRevised", "dueDate", "delete"] as DocumentField[],
    emptyMessage: DASHBOARD_COPY.ACTIONS.EMPTY_MESSAGE,
  },
  pendingAssignment: {
    title: DASHBOARD_COPY.PENDING_ASSIGNMENT.TITLE,
    icon: UserPlus,
    fields: ["category", "title", "contact", "submittedOn", "assignment"] as DocumentField[],
  },
  submitted: {
    title: DASHBOARD_COPY.SUBMITTED.TITLE,
    icon: Files,
    fields: ["stage", "category", "title", "lastRevised", "dueDate", "delete"] as DocumentField[],
    emptyMessage: DASHBOARD_COPY.SUBMITTED.EMPTY_MESSAGE,
    submitLabel: DASHBOARD_COPY.SUBMITTED.SUBMIT_LABEL,
  },
  managed: {
    title: DASHBOARD_COPY.MANAGED.TITLE,
    icon: FolderKanban,
    fields: ["stage", "category", "title", "contact", "lastRevised", "dueDate", "delete"] as DocumentField[],
    emptyGroupMessage: DASHBOARD_COPY.MANAGED.EMPTY_GROUP_MESSAGE,
    emptyBranchMessage: DASHBOARD_COPY.MANAGED.EMPTY_BRANCH_MESSAGE,
  },
};

const without = <T extends { id: number }>(items: T[], id: number) => items.filter((item) => item.id !== id);

export const DashboardView = () => {
  const cache = useCache();
  const { key: navigationKey } = useLocation();
  const { attempt, reportLoadFailure } = useLoadFailure(DASHBOARD_COPY.LOAD_ERROR, DASHBOARD_COPY.RETRY);
  const [dashboard, setDashboard] = useState<DocumentDashboard | null>(() => cache.get<DocumentDashboard>(DASHBOARD_CACHE_KEY) ?? null);
  const [compact, setCompact] = useStoredBoolean(COMPACT_STORAGE_KEY);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const index = useMemo(() => createDashboardIndex(dashboard ? [
    dashboard.assigned, dashboard.submitted, dashboard.pendingAssignment,
    ...(dashboard.canManage ? [dashboard.managed] : []),
  ] : []), [dashboard]);
  const matches = useMemo(() => searchDashboard(index, debouncedQuery), [index, debouncedQuery]);
  const filtered = (documents: DocumentDashboard["assigned"] | undefined) =>
    documents ? (matches ? documents.filter(({ id }) => matches.has(id)) : documents) : null;
  const searchEmpty = <p>{DASHBOARD_COPY.SEARCH.NO_MATCHES}</p>;
  const { requestDelete, cancelDelete, deletingId, deleteModal } = useDocumentDeletion(dashboard?.csrfToken, (id) => {
    setDashboard((current) => current && {
      ...current,
      assigned: without(current.assigned, id),
      submitted: without(current.submitted, id),
      managed: without(current.managed, id),
      pendingAssignment: without(current.pendingAssignment, id),
    });
  });
  const sectionProps = { compact, onDelete: requestDelete, deletingId, matchHighlights: matches ?? undefined };

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    setDashboard(cache.get<DocumentDashboard>(DASHBOARD_CACHE_KEY) ?? null);
    cancelDelete();
    getDocumentDashboard(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDashboard(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) dismissErrorToast = reportLoadFailure(error);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, attempt, navigationKey, reportLoadFailure, cancelDelete]);

  useEffect(() => {
    if (dashboard) cache.set(DASHBOARD_CACHE_KEY, dashboard);
  }, [cache, dashboard]);

  return (
    <div className={cx("DashboardView", compact && "compact")}>
      <div className="toolbar">
        <SearchField
          label={DASHBOARD_COPY.SEARCH.LABEL}
          placeholder={DASHBOARD_COPY.SEARCH.PLACEHOLDER}
          clearLabel={DASHBOARD_COPY.SEARCH.CLEAR}
          value={query}
          onChange={setQuery}
          loading={!dashboard}
        />
        <span className="searchStatus" role="status">
          {dashboard && matches && DASHBOARD_COPY.SEARCH.RESULT_COUNT.replace("{count}", String(matches.size))}
        </span>
        <Toggle
          checked={compact}
          onChange={(event) => setCompact(event.target.checked)}
          offIcon={<Rows3 size={16} />}
          onIcon={<Rows4 size={16} />}
        >
          {DASHBOARD_COPY.COMPACT_MODE}
        </Toggle>
      </div>
      {deleteModal}
      <DashboardSection
        {...DASHBOARD_CONFIG.actions}
        {...sectionProps}
        docs={filtered(dashboard?.assigned)}
        empty={matches ? searchEmpty : <p>{DASHBOARD_CONFIG.actions.emptyMessage}</p>}
      >
        {!!dashboard?.pendingAssignment.length && (
          <DashboardSection
            {...DASHBOARD_CONFIG.pendingAssignment}
            subsection
            compact={compact}
            docs={filtered(dashboard.pendingAssignment)}
            empty={searchEmpty}
            matchHighlights={matches ?? undefined}
          />
        )}
      </DashboardSection>
      <DashboardSection
        {...DASHBOARD_CONFIG.submitted}
        {...sectionProps}
        docs={filtered(dashboard?.submitted)}
        empty={matches ? searchEmpty : (
          <>
            <p>{DASHBOARD_CONFIG.submitted.emptyMessage}</p>
            <Link to="/new" variant="secondary" className="submitLink">
              <Plus size={16} aria-hidden="true" />
              {DASHBOARD_CONFIG.submitted.submitLabel}
            </Link>
          </>
        )}
      />
      {dashboard?.canManage && (
        <DashboardSection
          {...DASHBOARD_CONFIG.managed}
          {...sectionProps}
          docs={filtered(dashboard.managed)}
          empty={matches ? searchEmpty : <p>{dashboard.groupLeader ? DASHBOARD_CONFIG.managed.emptyGroupMessage : DASHBOARD_CONFIG.managed.emptyBranchMessage}</p>}
        />
      )}
    </div>
  );
};
