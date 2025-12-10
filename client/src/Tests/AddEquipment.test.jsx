// src/Tests/AddEquipment.test.jsx
import React from "react";
import { describe, it, expect, beforeAll, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import AddEquipment from "../pages/AddEquipment";
import userReducer from "../Store/usersSlice";
import "@testing-library/jest-dom";

// ----------------------
// FIX 1: define API_URL
// ----------------------
beforeAll(() => {
  process.env.REACT_APP_SERVER_URL = "http://localhost:5000";

  // Hide React warnings caused by fetch during tests
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// ----------------------
// FIX 2: Default fetch mock
// Every test starts with empty list unless overwritten
// ----------------------
beforeEach(() => {
  global.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]), // empty equipment list
    })
  );
});

// Utility: create fresh store per test
const makeStore = () =>
  configureStore({
    reducer: { users: userReducer },
    preloadedState: {
      users: {
        user: { role: "owner", _id: "test-user-id" },
      },
    },
  });

// Utility: render component
const renderWithProviders = (ui) =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );

// ----------------------
// TEST SUITE
// ----------------------
describe("AddEquipment Component", () => {
  it("renders the heading My Equipment", () => {
    renderWithProviders(<AddEquipment />);
    expect(screen.getByText(/my equipment/i)).toBeInTheDocument();
  });

  it("renders the Add Equipment button", () => {
    renderWithProviders(<AddEquipment />);
    expect(
      screen.getByRole("button", { name: /add equipment/i })
    ).toBeInTheDocument();
  });

  it("renders the table headings when equipment list is NOT empty", async () => {
    // Override default mock for THIS test only
    global.fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              _id: "1",
              name: "Tent",
              price: "10",
              description: "A very good tent",
              image: "tent.jpg",
            },
          ]),
      })
    );

    renderWithProviders(<AddEquipment />);

    // Wait for the table to show
    expect(await screen.findByText(/name/i)).toBeInTheDocument();
    expect(screen.getByText(/price/i)).toBeInTheDocument();
    expect(screen.getByText(/description/i)).toBeInTheDocument();
    expect(screen.getByText(/actions/i)).toBeInTheDocument();
  });
});
