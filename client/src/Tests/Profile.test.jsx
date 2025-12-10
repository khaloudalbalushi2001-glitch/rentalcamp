import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import Profile from "../pages/Profile";
import React from "react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "../Store/Store";

// Mock localStorage with test user
beforeEach(() => {
  const user = { _id: "12345", name: "Anthony", email: "test@mail.com", role: "customer" };
  localStorage.setItem("user", JSON.stringify(user));
});

// Helper renderer
const renderWithProviders = (ui) =>
  render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );

describe("Profile Component", () => {
  it("renders the Profile heading", () => {
    renderWithProviders(<Profile />);
    const heading = screen.getByRole("heading", { name: /your profile/i });
    expect(heading).toBeInTheDocument();
  });

  it("shows the user's name in the input field", () => {
    renderWithProviders(<Profile />);
    const nameInput = screen.getByDisplayValue("Anthony");
    expect(nameInput).toBeInTheDocument();
  });

  it("renders Save Changes button", () => {
    renderWithProviders(<Profile />);
    const saveButton = screen.getByRole("button", { name: /save changes/i });
    expect(saveButton).toBeInTheDocument();
  });

  it("renders password change inputs", () => {
    renderWithProviders(<Profile />);

    expect(screen.getByPlaceholderText("Current password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("New password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Repeat new password")).toBeInTheDocument();
  });

  it("renders Update Password button", () => {
    renderWithProviders(<Profile />);
    const updatePasswordButton = screen.getByRole("button", { name: /update password/i });
    expect(updatePasswordButton).toBeInTheDocument();
  });
});
