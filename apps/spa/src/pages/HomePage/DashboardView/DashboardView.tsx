import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ChevronDown, ClipboardCheck, Files, FolderKanban, Plus, RotateCcw, Rows3, Rows4, UserPlus } from "lucide-react";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { DELETE_DOCUMENT_COPY, DeleteDocumentModal } from "@components/DeleteDocumentModal";
import { DocumentTable, DocumentTableSkeleton, type DeletableDocument } from "@components/DocumentTable";
import { Link } from "@components/Link";
import { Toggle } from "@components/Toggle";
import { useCache, useSessionExpiration, useToasts } from "@contexts";
import { deleteDocument, getDocumentDashboard, HttpError, type DocumentDashboard } from "@services";

import HOME_CONFIG from "../HomePage.json";
import "./DashboardView.css";

const DASHBOARD_COPY = HOME_CONFIG.DASHBOARD;
const DASHBOARD_CACHE_KEY = "dashboard";
const COMPACT_STORAGE_KEY = "coreview.dashboard.compact";

const readCompact = () => {
  try {
    return localStorage.getItem(COMPACT_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const DASHBOARD_CONFIG = {
  actions: {
    title: DASHBOARD_COPY.ACTIONS.TITLE,
    icon: ClipboardCheck,
    emptyMessage: DASHBOARD_COPY.ACTIONS.EMPTY_MESSAGE,
  },
  pendingAssignment: {
    title: DASHBOARD_COPY.PENDING_ASSIGNMENT.TITLE,
    icon: UserPlus,
  },
  submitted: {
    title: DASHBOARD_COPY.SUBMITTED.TITLE,
    icon: Files,
    emptyMessage: DASHBOARD_COPY.SUBMITTED.EMPTY_MESSAGE,
    submitLabel: DASHBOARD_COPY.SUBMITTED.SUBMIT_LABEL,
  },
  managed: {
    title: DASHBOARD_COPY.MANAGED.TITLE,
    icon: FolderKanban,
    emptyGroupMessage: DASHBOARD_COPY.MANAGED.EMPTY_GROUP_MESSAGE,
    emptyBranchMessage: DASHBOARD_COPY.MANAGED.EMPTY_BRANCH_MESSAGE,
  },
};

export const DashboardView = () => {
  const cache = useCache();
  const { key: navigationKey } = useLocation();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const [dashboard, setDashboard] = useState<DocumentDashboard | null>(() => cache.get<DocumentDashboard>(DASHBOARD_CACHE_KEY) ?? null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<DeletableDocument | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [compact, setCompact] = useState(readCompact);
  const loading = !dashboard;

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    const cached = cache.get<DocumentDashboard>(DASHBOARD_CACHE_KEY) ?? null;
    setDashboard(cached);
    setActionError(null);
    setDocumentToDelete(null);
    getDocumentDashboard(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDashboard(data);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof HttpError && error.status === 401) {
          expireSession();
          return;
        }
        dismissErrorToast = addToast("error", DASHBOARD_COPY.LOAD_ERROR, {
          persistent: true,
          actions: (
            <Button variant="secondary" onClick={() => {
              dismissErrorToast?.();
              setAttempt((current) => current + 1);
            }}>
              <RotateCcw size={16} aria-hidden="true" />
              {DASHBOARD_COPY.RETRY}
            </Button>
          ),
        });
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, attempt, addToast, navigationKey, expireSession]);

  useEffect(() => {
    if (dashboard) cache.set(DASHBOARD_CACHE_KEY, dashboard);
  }, [cache, dashboard]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPACT_STORAGE_KEY, String(compact));
    } catch {
      // Storage can be unavailable (e.g. blocked); compact mode still works for this visit.
    }
  }, [compact]);

  const requestDelete = (document: DeletableDocument) => {
    setActionError(null);
    setDocumentToDelete(document);
  };

  const handleDelete = async () => {
    if (!dashboard || !documentToDelete || deletingId !== null) return;
    const document = documentToDelete;
    setDeletingId(document.id);
    setActionError(null);
    try {
      await deleteDocument(document.id, dashboard.csrfToken);
      setDashboard((current) => current ? {
        ...current,
        assigned: current.assigned.filter((item) => item.id !== document.id),
        submitted: current.submitted.filter((item) => item.id !== document.id),
        managed: current.managed.filter((item) => item.id !== document.id),
        pendingAssignment: current.pendingAssignment.filter((item) => item.id !== document.id),
      } : current);
      setDocumentToDelete(null);
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : DELETE_DOCUMENT_COPY.ERROR);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={compact ? "DashboardView compact" : "DashboardView"}>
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
      {loading ? (
        <>
          <section aria-labelledby="dashboard-actions">
            <h2 id="dashboard-actions">
              <DASHBOARD_CONFIG.actions.icon className="headingIcon" aria-hidden="true" />
              <span>{DASHBOARD_CONFIG.actions.title}</span>
            </h2>
            <Card>
              <DocumentTableSkeleton fields={["stage", "title", "category", "lastRevised", "dueDate", "roles", "delete"]} />
            </Card>
          </section>
          <section aria-labelledby="dashboard-submitted">
            <h2 id="dashboard-submitted">
              <DASHBOARD_CONFIG.submitted.icon className="headingIcon" aria-hidden="true" />
              <span>{DASHBOARD_CONFIG.submitted.title}</span>
            </h2>
            <Card>
              <DocumentTableSkeleton fields={["stage", "title", "category", "lastRevised", "dueDate", "delete"]} />
            </Card>
          </section>
        </>
      ) : dashboard && (
        <>
          {documentToDelete && (
            <DeleteDocumentModal
              title={documentToDelete.title}
              busy={deletingId !== null}
              error={actionError}
              onConfirm={handleDelete}
              onCancel={() => setDocumentToDelete(null)}
            />
          )}
          <section aria-labelledby="dashboard-actions">
            <details className="tableDisclosure" open>
              <summary>
                <h2 id="dashboard-actions">
                  <DASHBOARD_CONFIG.actions.icon className="headingIcon" aria-hidden="true" />
                  <span>{DASHBOARD_CONFIG.actions.title}</span>
                  <span className="count">{dashboard.assigned.length}</span>
                </h2>
                <ChevronDown className="disclosureIcon" aria-hidden="true" />
              </summary>
              {dashboard.assigned.length > 0 ? (
                <Card>
                  <DocumentTable
                    docs={dashboard.assigned}
                    fields={["stage", "title", "category", "lastRevised", "dueDate", "roles", "delete"]}
                    onDelete={requestDelete}
                    deletingId={deletingId}
                    compact={compact}
                  />
                </Card>
              ) : (
                <Card className="emptyMessage">
                  <div className="emptyContent">
                    <DASHBOARD_CONFIG.actions.icon className="emptyIcon" aria-hidden="true" />
                    <p>{DASHBOARD_CONFIG.actions.emptyMessage}</p>
                  </div>
                </Card>
              )}
            </details>
            {dashboard.pendingAssignment.length > 0 && (
              <div className="pending">
                <details className="tableDisclosure" open>
                  <summary>
                    <h3>
                      <DASHBOARD_CONFIG.pendingAssignment.icon className="headingIcon" aria-hidden="true" />
                      <span>{DASHBOARD_CONFIG.pendingAssignment.title}</span>
                      <span className="count">{dashboard.pendingAssignment.length}</span>
                    </h3>
                    <ChevronDown className="disclosureIcon" aria-hidden="true" />
                  </summary>
                  <Card>
                    <DocumentTable docs={dashboard.pendingAssignment} fields={["title", "category", "contact", "submittedOn", "assignment"]} compact={compact} />
                  </Card>
                </details>
              </div>
            )}
          </section>
          <section aria-labelledby="dashboard-submitted">
            <details className="tableDisclosure" open>
              <summary>
                <h2 id="dashboard-submitted">
                  <DASHBOARD_CONFIG.submitted.icon className="headingIcon" aria-hidden="true" />
                  <span>{DASHBOARD_CONFIG.submitted.title}</span>
                  <span className="count">{dashboard.submitted.length}</span>
                </h2>
                <ChevronDown className="disclosureIcon" aria-hidden="true" />
              </summary>
              {dashboard.submitted.length > 0 ? (
                <Card>
                  <DocumentTable
                    docs={dashboard.submitted}
                    fields={["stage", "title", "category", "lastRevised", "dueDate", "delete"]}
                    onDelete={requestDelete}
                    deletingId={deletingId}
                    compact={compact}
                  />
                </Card>
              ) : (
                <Card className="emptyMessage">
                  <div className="emptyContent">
                    <DASHBOARD_CONFIG.submitted.icon className="emptyIcon" aria-hidden="true" />
                    <p>{DASHBOARD_CONFIG.submitted.emptyMessage}</p>
                    <Link to="/new" className="submitLink">
                      <Plus size={16} aria-hidden="true" />
                      {DASHBOARD_CONFIG.submitted.submitLabel}
                    </Link>
                  </div>
                </Card>
              )}
            </details>
          </section>
          {dashboard.canManage && (
            <section aria-labelledby="dashboard-managed">
              <details className="tableDisclosure" open>
                <summary>
                  <h2 id="dashboard-managed">
                    <DASHBOARD_CONFIG.managed.icon className="headingIcon" aria-hidden="true" />
                    <span>{DASHBOARD_CONFIG.managed.title}</span>
                    <span className="count">{dashboard.managed.length}</span>
                  </h2>
                  <ChevronDown className="disclosureIcon" aria-hidden="true" />
                </summary>
                {dashboard.managed.length > 0 ? (
                  <Card>
                    <DocumentTable
                      docs={dashboard.managed}
                      fields={["stage", "title", "category", "contact", "lastRevised", "dueDate", "delete"]}
                      onDelete={requestDelete}
                      deletingId={deletingId}
                      compact={compact}
                    />
                  </Card>
                ) : (
                  <Card className="emptyMessage">
                    <div className="emptyContent">
                      <DASHBOARD_CONFIG.managed.icon className="emptyIcon" aria-hidden="true" />
                      <p>{dashboard.groupLeader ? DASHBOARD_CONFIG.managed.emptyGroupMessage : DASHBOARD_CONFIG.managed.emptyBranchMessage}</p>
                    </div>
                  </Card>
                )}
              </details>
            </section>
          )}
        </>
      )}
    </div>
  );
};
