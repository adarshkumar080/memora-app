import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthModal } from "@/components/auth/AuthModal";
import { MemoraStore } from "@/lib/memora-store";

const supabaseAuth = vi.hoisted(() => ({
  getSession: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: supabaseAuth },
}));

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
  supabaseAuth.getSession.mockResolvedValue({
    data: { session: { user: { id: userId } } },
    error: null,
  });
  supabaseAuth.updateUser.mockResolvedValue({ error: null });
});

afterEach(() => {
  MemoraStore.clearUser();
  localStorage.clear();
  vi.clearAllMocks();
});

describe("Profile settings", () => {
  it("saves the display name, phone number, and bio to Supabase metadata", async () => {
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
      expect(supabaseAuth.updateUser).toHaveBeenCalledWith({
        data: {
          display_name: "A. Friend",
          phone_number: "+1 555 123 4567",
          bio: "Collecting little memories.",
        },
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
