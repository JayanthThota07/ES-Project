// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreatePassword from "./CreatePassword";

describe("CreatePassword", () => {
  it("requires a long enough, matching password", async () => {
    const onCreate = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    render(<CreatePassword onCreate={onCreate} />);
    const submit = screen.getByRole("button", { name: /encrypt & continue/i });

    await user.type(screen.getByLabelText("Password"), "short");
    expect(screen.getByText(/at least 8 characters/i)).toBeTruthy();
    expect(submit.disabled).toBe(true);

    await user.type(screen.getByLabelText("Password"), "-but-longer");
    await user.type(screen.getByLabelText("Confirm password"), "something-else");
    expect(screen.getByText(/don't match/i)).toBeTruthy();
    expect(submit.disabled).toBe(true);

    await user.clear(screen.getByLabelText("Confirm password"));
    await user.type(screen.getByLabelText("Confirm password"), "short-but-longer");
    expect(submit.disabled).toBe(false);

    await user.click(submit);
    expect(onCreate).toHaveBeenCalledWith("short-but-longer");
  });
});
