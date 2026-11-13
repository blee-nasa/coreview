import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ClipboardCheck, Files, FolderKanban, Plus, Rows3, Rows4, UserPlus } from "lucide-react";
import { useDocumentDeletion } from "@components/DeleteDocumentModal";
import type { DocumentField } from "@components/DocumentTable";
import { Link } from "@components/Link";
import { Toggle } from "@components/Toggle";
import { useCache, useLoadFailure, useStoredBoolean } from "@contexts";
import { cx, getDocumentDashboard, type DocumentDashboard } from "@services";

import HOME_CONFIG from "../HomePage.json";
import { DashboardSection } from "./DashboardSection";
import "./DashboardView.css";

const DASHBOARD_COPY = HOME_CONFIG.DASHBOARD;
const DASHBOARD_CACHE_KEY = "dashboard";
const COMPACT_STORAGE_KEY = "coreview.dashboard.compact";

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
  const { requestDelete, cancelDelete, deletingId, deleteModal } = useDocumentDeletion(dashboard?.csrfToken, (id) => {
    setDashboard((current) => current && {
      ...current,
      assigned: without(current.assigned, id),
      submitted: without(current.submitted, id),
      managed: without(current.managed, id),
      pendingAssignment: without(current.pendingAssignment, id),
    });
  });
  const sectionProps = { compact, onDelete: requestDelete, deletingId };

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
        docs={dashboard?.assigned ?? null}
        empty={<p>{DASHBOARD_CONFIG.actions.emptyMessage}</p>}
      >
        {!!dashboard?.pendingAssignment.length && (
          <DashboardSection
            {...DASHBOARD_CONFIG.pendingAssignment}
            subsection
            compact={compact}
            docs={dashboard.pendingAssignment}
          />
        )}
      </DashboardSection>
      <DashboardSection
        {...DASHBOARD_CONFIG.submitted}
        {...sectionProps}
        docs={dashboard?.submitted ?? null}
        empty={(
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
          docs={dashboard.managed}
          empty={<p>{dashboard.groupLeader ? DASHBOARD_CONFIG.managed.emptyGroupMessage : DASHBOARD_CONFIG.managed.emptyBranchMessage}</p>}
        />
      )}
    </div>
  );
};
