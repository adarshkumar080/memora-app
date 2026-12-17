import type { Album, Page, PageElement } from '@/lib/memora-store';

export type AlbumMetaPatch = {
  title?: string | undefined;
  description?: string | undefined;
  coverColor?: string | undefined;
  coverImage?: string | undefined;
  customTheme?: Album['customTheme'] | undefined;
  members?: Album['members'] | undefined;
  updatedAt?: string | undefined;
};

export type AlbumPagePatch = {
  title?: string | undefined;
  background?: Page['background'] | undefined;
  customTheme?: Page['customTheme'] | undefined;
  position?: number | undefined;
};

export type AlbumSyncOperation =
  | { type: 'update_meta'; patch: AlbumMetaPatch }
  | { type: 'upsert_page'; page: Page }
  | { type: 'delete_page'; pageId: string }
  | { type: 'reorder_pages'; pageIds: string[] }
  | { type: 'update_page'; pageId: string; patch: AlbumPagePatch }
  | { type: 'upsert_element'; pageId: string; element: PageElement }
  | { type: 'delete_element'; pageId: string; elementId: string };

function cloneValue<T>(value: T): T {
  return structuredClone(value);
}

function sameValue(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function diffAlbumOperations(previous: Album, next: Album): AlbumSyncOperation[] {
  const operations: AlbumSyncOperation[] = [];
  const metaPatch: AlbumMetaPatch = {};

  if (previous.title !== next.title) metaPatch.title = next.title;
  if (previous.description !== next.description) metaPatch.description = next.description;
  if (previous.coverColor !== next.coverColor) metaPatch.coverColor = next.coverColor;
  if (previous.coverImage !== next.coverImage) metaPatch.coverImage = next.coverImage;
  if (!sameValue(previous.customTheme, next.customTheme)) metaPatch.customTheme = cloneValue(next.customTheme);
  if (!sameValue(previous.members, next.members)) metaPatch.members = cloneValue(next.members);
  if (previous.updatedAt !== next.updatedAt) metaPatch.updatedAt = next.updatedAt;

  if (Object.keys(metaPatch).length > 0) {
    operations.push({ type: 'update_meta', patch: metaPatch });
  }

  const previousPages = new Map(previous.pages.map((page) => [page.id, page]));
  const nextPages = new Map(next.pages.map((page) => [page.id, page]));

  for (const prevPage of previous.pages) {
    if (!nextPages.has(prevPage.id)) {
      operations.push({ type: 'delete_page', pageId: prevPage.id });
    }
  }

  for (const nextPage of next.pages) {
    const prevPage = previousPages.get(nextPage.id);
    if (!prevPage) {
      operations.push({ type: 'upsert_page', page: cloneValue(nextPage) });
      continue;
    }

    const pagePatch: AlbumPagePatch = {};
    if (prevPage.title !== nextPage.title) pagePatch.title = nextPage.title;
    if (prevPage.background !== nextPage.background) pagePatch.background = nextPage.background;
    if (prevPage.position !== nextPage.position) pagePatch.position = nextPage.position;
    if (!sameValue(prevPage.customTheme, nextPage.customTheme)) {
      pagePatch.customTheme = cloneValue(nextPage.customTheme);
    }
    if (Object.keys(pagePatch).length > 0) {
      operations.push({ type: 'update_page', pageId: nextPage.id, patch: pagePatch });
    }

    const prevElements = new Map(prevPage.elements.map((element) => [element.id, element]));
    const nextElementIds = new Set(nextPage.elements.map((element) => element.id));

    for (const prevElement of prevPage.elements) {
      if (!nextElementIds.has(prevElement.id)) {
        operations.push({
          type: 'delete_element',
          pageId: nextPage.id,
          elementId: prevElement.id,
        });
      }
    }

    for (const nextElement of nextPage.elements) {
      const prevElement = prevElements.get(nextElement.id);
      if (!prevElement || !sameValue(prevElement, nextElement)) {
        operations.push({
          type: 'upsert_element',
          pageId: nextPage.id,
          element: cloneValue(nextElement),
        });
      }
    }
  }

  const prevOrder = previous.pages.map((page) => page.id);
  const nextOrder = next.pages.map((page) => page.id);
  if (!sameValue(prevOrder, nextOrder)) {
    operations.push({ type: 'reorder_pages', pageIds: nextOrder });
  }

  return operations;
}

export function applyAlbumOperations(album: Album, operations: AlbumSyncOperation[]): Album {
  const next = cloneValue(album);

  for (const op of operations) {
    if (op.type === 'update_meta') {
      Object.assign(next, op.patch);
      continue;
    }

    if (op.type === 'delete_page') {
      next.pages = next.pages.filter((page) => page.id !== op.pageId);
      next.pages.forEach((page, index) => {
        page.position = index;
      });
      continue;
    }

    if (op.type === 'upsert_page') {
      const existingIndex = next.pages.findIndex((page) => page.id === op.page.id);
      if (existingIndex >= 0) {
        next.pages[existingIndex] = cloneValue(op.page);
      } else {
        next.pages.push(cloneValue(op.page));
      }
      continue;
    }

    if (op.type === 'reorder_pages') {
      const byId = new Map(next.pages.map((page) => [page.id, page]));
      const reordered: Page[] = [];
      for (const id of op.pageIds) {
        const page = byId.get(id);
        if (page) {
          reordered.push(page);
          byId.delete(id);
        }
      }
      for (const remaining of byId.values()) {
        reordered.push(remaining);
      }
      reordered.forEach((page, index) => {
        page.position = index;
      });
      next.pages = reordered;
      continue;
    }

    if (op.type === 'update_page') {
      const page = next.pages.find((item) => item.id === op.pageId);
      if (page) {
        Object.assign(page, op.patch);
      }
      continue;
    }

    if (op.type === 'delete_element') {
      const page = next.pages.find((item) => item.id === op.pageId);
      if (page) {
        page.elements = page.elements.filter((element) => element.id !== op.elementId);
      }
      continue;
    }

    if (op.type === 'upsert_element') {
      const page = next.pages.find((item) => item.id === op.pageId);
      if (page) {
        const existingIndex = page.elements.findIndex((element) => element.id === op.element.id);
        if (existingIndex >= 0) {
          page.elements[existingIndex] = cloneValue(op.element);
        } else {
          page.elements.push(cloneValue(op.element));
        }
      }
    }
  }

  return next;
}
