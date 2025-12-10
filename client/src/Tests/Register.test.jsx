// src/Tests/Register.test.jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "../Store/Store";
import Register from "../pages/Register.jsx";

describe("Register Component", () => {
  const renderWithProviders = (ui) => {
    return render(
      <Provider store={store}>
        <MemoryRouter>{ui}</MemoryRouter>
      </Provider>
    );
  };

  it("should render the main title", () => {
    renderWithProviders(<Register />);
    const title = screen.getByRole("heading", {
      level: 1,
      name: /create your account/i,
    });
    expect(title).toBeInTheDocument();
  });

  it("should have email input", () => {
    renderWithProviders(<Register />);
    const emailInput = screen.getByLabelText(/email/i);
    expect(emailInput).toBeInTheDocument();
  });

  it("should have full name input", () => {
    renderWithProviders(<Register />);
    const nameInput = screen.getByLabelText(/full name/i);
    expect(nameInput).toBeInTheDocument();
  });

  it("should have password and confirm password inputs", () => {
    renderWithProviders(<Register />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toBeInTheDocument();

    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    expect(confirmPasswordInput).toBeInTheDocument();
  });

  it("should have role selector and register button", () => {
    renderWithProviders(<Register />);

    const roleSelect = screen.getByLabelText(/i am a/i);
    expect(roleSelect).toBeInTheDocument();

    const registerButton = screen.getByRole("button", { name: /register/i });
    expect(registerButton).toBeInTheDocument();
  });
});
