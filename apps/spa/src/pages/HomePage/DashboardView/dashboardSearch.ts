import Fuse from "fuse.js";
import { badgeFor } from "@components/Badge";
import { DOCUMENT_STATUS_BADGES } from "@components/DocumentStatusBadge";
import { DOCUMENT_TYPE_BADGES } from "@components/DocumentTypeBadge";
import type { DocumentField, DocumentHighlights } from "@components/DocumentTable";
import type { DashboardDocument } from "@services";

type SearchableDocument = DashboardDocument & { subject?: string | null };

export const createDashboardIndex = (groups: SearchableDocument[][]) => {
  const documents = [...new Map(groups.flat().map((document) => [document.id, document])).values()];
  return new Fuse(documents.map((document) => {
    const stage = badgeFor(DOCUMENT_STATUS_BADGES, document.stage);
    const category = badgeFor(DOCUMENT_TYPE_BADGES, document.category);
    const term = (field: DocumentField, text: string | null | undefined, offset = 0) => ({ field, text: text ?? "", offset });
    let authorOffset = 0;
    const authors = document.authors.map((author) => author.name).filter(Boolean).map((name) => {
      const entry = term("authors", name, authorOffset);
      authorOffset += name!.length + 2;
      return entry;
    });
    return {
      id: document.id,
      title: document.title,
      terms: [
        term("contact", document.contact),
        ...authors,
        ...[document.stage, stage.text, stage.abbreviation].map((text) => term("stage", text)),
        ...[document.category, category.text, category.abbreviation].map((text) => term("category", text)),
        term("subject", document.subject),
      ].filter(({ text }) => !!text),
    };
  }), {
    keys: [{ name: "title", weight: 2 }, "terms.text"],
    includeMatches: true,
    ignoreLocation: true,
    threshold: 0.35,
    minMatchCharLength: 2,
  });
};

export const searchDashboard = (index: ReturnType<typeof createDashboardIndex>, query: string) => {
  if (!query.trim()) return null;
  return new Map(index.search(query.trim()).map(({ item, matches = [] }) => {
    const highlights: DocumentHighlights = {};
    for (const match of matches) {
      const entry = match.key === "title"
        ? { field: "title" as const, offset: 0 }
        : item.terms[match.refIndex ?? -1];
      if (!entry) continue;
      highlights[entry.field] = [
        ...(highlights[entry.field] ?? []),
        ...match.indices.map(([start, end]): [number, number] => [start + entry.offset, end + entry.offset]),
      ];
    }
    return [item.id, highlights];
  }));
};

export const matchingDocumentIds = (index: ReturnType<typeof createDashboardIndex>, query: string) => {
  const results = searchDashboard(index, query);
  return results ? new Set(results.keys()) : null;
};