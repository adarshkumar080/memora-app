import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Album } from "@/lib/memora-store";
import { NotebookFlipbook } from "@/components/album/NotebookFlipbook";

const createAlbum = (): Album => ({
  id: "album-test",
  title: "Test Album",
  ownerId: "owner-test",
  type: "two-person",
  theme: "memories",
  coverColor: "#ffffff",
  inviteCode: "TEST",
  createdAt: "",
  updatedAt: "",
  members: [],
  pages: Array.from({ length: 4 }, (_, index) => ({
    id: `page-${index + 1}`,
    albumId: "album-test",
    position: index,
    background: "paper-cream",
    elements: [],
    createdAt: "",
  })),
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("NotebookFlipbook", () => {
  it("can turn forward and then back to the previous spread", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 0),
    );
    render(<NotebookFlipbook album={createAlbum()} onEditPage={() => {}} />);

    fireEvent.click(screen.getByTitle("Next spread (→)"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(650);
    });
    expect(screen.getByText(/Pages/).textContent).toContain("3–4");

    fireEvent.click(screen.getByTitle("Previous spread (←)"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(650);
    });
    expect(screen.getByText(/Pages/).textContent).toContain("1–2");
  });
});
