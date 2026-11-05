import { useEffect, useState } from "react";
import { ClipboardCheck, Files, FolderKanban, Plus, UserPlus } from "lucide-react";
import { Card } from "@components/Card";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { DocumentTable, DocumentTableSkeleton } from "@components/DocumentTable";
import { Link } from "@components/Link";
import { useSession } from "@contexts";
import { deleteDocument, getDocumentDashboard, railsUrl, rootPath, type DashboardDocument, type DocumentDashboard } from "@services";

import "./DashboardView.css";

const DASHBOARD_CONFIG = {
  actions: {
    title: "Your Actions",
    icon: ClipboardCheck,
    emptyMessage: "No documents awaiting your review.",
  },
  pendingAssignment: {
    title: "Awaiting Reviewer Assignment",
    icon: UserPlus,
  },
  submitted: {
    title: "Your Documents In Review",
    icon: Files,
    emptyMessage: "No documents in review.",
    submitLabel: "Submit Document",
  },
  managed: {
    title: "Managed Documents In Review",
    icon: FolderKanban,
    emptyGroupMessage: "No group documents in review.",
    emptyBranchMessage: "No branch documents in review.",
  },
};

export const DashboardView = () => {
  const user = useSession();
  const [dashboard, setDashboard] = useState<DocumentDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [documentToDelete, setDocumentToDelete] = useState<DashboardDocument | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setDashboard(null);
    setActionError(null);
    setDocumentToDelete(null);
    getDocumentDashboard(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDashboard(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Unable to load documents.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user?.id, attempt]);

  const requestDelete = (document: DashboardDocument) => {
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
      setActionError(failure instanceof Error ? failure.message : "Unable to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="DashboardView">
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
      ) : error ? (
        <div>
          <p role="alert">{error}</p>
          <button type="button" className="retry" onClick={() => setAttempt((current) => current + 1)}>Try again</button>
        </div>
      ) : dashboard && (
        <>
          {documentToDelete && (
            <ConfirmDialog
              title="Delete document?"
              confirmLabel="Delete document"
              busy={deletingId !== null}
              error={actionError}
              onConfirm={handleDelete}
              onCancel={() => setDocumentToDelete(null)}
            >
              <p>Delete <strong>{documentToDelete.title}</strong>? This cannot be undone.</p>
            </ConfirmDialog>
          )}
          <section aria-labelledby="dashboard-actions">
            <h2 id="dashboard-actions">
              <DASHBOARD_CONFIG.actions.icon className="headingIcon" aria-hidden="true" />
              <span>{DASHBOARD_CONFIG.actions.title}</span>
              <span className="count">{dashboard.assigned.length}</span>
            </h2>
            {dashboard.assigned.length > 0 ? (
              <Card>
                <DocumentTable
                  docs={dashboard.assigned}
                  fields={["stage", "title", "category", "lastRevised", "dueDate", "roles", "delete"]}
                  onDelete={requestDelete}
                  deletingId={deletingId}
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
            {dashboard.pendingAssignment.length > 0 && (
              <div className="pending">
                <h3>
                  <DASHBOARD_CONFIG.pendingAssignment.icon className="headingIcon" aria-hidden="true" />
                  <span>{DASHBOARD_CONFIG.pendingAssignment.title}</span>
                  <span className="count">{dashboard.pendingAssignment.length}</span>
                </h3>
                <Card>
                  <DocumentTable docs={dashboard.pendingAssignment} fields={["title", "category", "contact", "submittedOn", "assignment"]} />
                </Card>
              </div>
            )}
          </section>
          <section aria-labelledby="dashboard-submitted">
            <h2 id="dashboard-submitted">
              <DASHBOARD_CONFIG.submitted.icon className="headingIcon" aria-hidden="true" />
              <span>{DASHBOARD_CONFIG.submitted.title}</span>
              <span className="count">{dashboard.submitted.length}</span>
            </h2>
            {dashboard.submitted.length > 0 ? (
              <Card>
                <DocumentTable
                  docs={dashboard.submitted}
                  fields={["stage", "title", "category", "lastRevised", "dueDate", "delete"]}
                  onDelete={requestDelete}
                  deletingId={deletingId}
                />
              </Card>
            ) : (
              <Card className="emptyMessage">
                <div className="emptyContent">
                  <DASHBOARD_CONFIG.submitted.icon className="emptyIcon" aria-hidden="true" />
                  <p>{DASHBOARD_CONFIG.submitted.emptyMessage}</p>
                  <Link to={railsUrl(`${rootPath()}documents/new/`)} className="submitLink">
                    <Plus size={16} aria-hidden="true" />
                    {DASHBOARD_CONFIG.submitted.submitLabel}
                  </Link>
                </div>
              </Card>
            )}
          </section>
          {dashboard.canManage && (
            <section aria-labelledby="dashboard-managed">
              <h2 id="dashboard-managed">
                <DASHBOARD_CONFIG.managed.icon className="headingIcon" aria-hidden="true" />
                <span>{DASHBOARD_CONFIG.managed.title}</span>
                <span className="count">{dashboard.managed.length}</span>
              </h2>
              {dashboard.managed.length > 0 ? (
                <Card>
                  <DocumentTable
                    docs={dashboard.managed}
                    fields={["stage", "title", "category", "contact", "lastRevised", "dueDate", "delete"]}
                    onDelete={requestDelete}
                    deletingId={deletingId}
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
            </section>
          )}
        </>
      )}
    </div>
  );
};
