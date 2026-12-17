import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthModal } from "@/components/auth/AuthModal";
import { MemoraStore } from "@/lib/memora-store";

const mongoClientMocks = vi.hoisted(() => ({
  getMongoSession: vi.fn(),
  updateProfileWithMongo: vi.fn(),
  resetPasswordWithMongo: vi.fn(),
  signInWithMongo: vi.fn(),
  signOutWithMongo: vi.fn(),
  signUpWithMongo: vi.fn(),
  uploadMediaFileToMongo: vi.fn(),
}));

vi.mock("@/lib/mongo-client", () => mongoClientMocks);

const userId = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  localStorage.clear();
  MemoraStore.setUser({
    id: userId,
    email: "friend@example.com",
    displayName: "Friend",
    role: "user",
    plan: "free",
  });
  mongoClientMocks.getMongoSession.mockResolvedValue({
    session: {
      access_token: "test-token",
      user: {
        id: userId,
        email: "friend@example.com",
        displayName: "Friend",
        role: "user",
        plan: "free",
      },
    },
  });
  mongoClientMocks.updateProfileWithMongo.mockResolvedValue({
    id: userId,
    email: "friend@example.com",
    displayName: "A. Friend",
    phoneNumber: "+1 555 123 4567",
    bio: "Collecting little memories.",
    role: "user",
    plan: "free",
  });
});

afterEach(() => {
  MemoraStore.clearUser();
  localStorage.clear();
  vi.clearAllMocks();
});

describe("Profile settings", () => {
  it("saves the display name, phone number, and bio to MongoDB profile", async () => {
    render(<AuthModal isOpen onClose={() => {}} initialMode="profile" />);

    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "A. Friend" },
    });
    fireEvent.change(screen.getByLabelText("Phone number (optional)"), {
      target: { value: "+1 555 123 4567" },
    });
    fireEvent.change(screen.getByLabelText(/Bio \(optional\)/), {
      target: { value: "Collecting little memories." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => {
      expect(mongoClientMocks.updateProfileWithMongo).toHaveBeenCalledWith({
        displayName: "A. Friend",
        phoneNumber: "+1 555 123 4567",
        bio: "Collecting little memories.",
      });
    });
    expect(MemoraStore.getUser()).toMatchObject({
      displayName: "A. Friend",
      phoneNumber: "+1 555 123 4567",
      bio: "Collecting little memories.",
    });
    expect(screen.getByText("Profile updated successfully.")).toBeInTheDocument();
  });
});
