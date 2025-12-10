import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import RentalHistory from "../pages/RentalHistory";

// Mock fetch
global.fetch = vi.fn();

// Mock store
const mockStore = configureStore({
  reducer: {
    users: () => ({ user: { _id: "test-user-id", role: "customer" } }),
  },
});

// Helper renderer
const renderWithProviders = () =>
  render(
    <Provider store={mockStore}>
      <MemoryRouter>
        <RentalHistory />
      </MemoryRouter>
    </Provider>
  );

// Mock API URL
beforeAll(() => {
  process.env.REACT_APP_SERVER_URL = "http://localhost:5000";
});

describe("RentalHistory Component", () => {
  it("renders the heading 'My Rental History'", async () => {
    // Mock API -> empty array
    fetch.mockResolvedValueOnce({
      json: async () => [],
      ok: true,
    });

    renderWithProviders();

    const heading = await screen.findByRole("heading", {
      name: /my rental history/i,
    });

    expect(heading).toBeInTheDocument();
  });

  it("shows empty message when no rentals exist", async () => {
    fetch.mockResolvedValueOnce({
      json: async () => [],
      ok: true,
    });

    renderWithProviders();

    const msg = await screen.findByText(/you have no rental history yet/i);
    expect(msg).toBeInTheDocument();
  });

  it("renders a table when rentals exist", async () => {
    // Mock API -> one rental record
    fetch.mockResolvedValueOnce({
      json: async () => [
        {
          equipmentName: "Tent",
          image: "tent.jpg",
          rentalDuration: "3 Days",
          rentalDate: "2025-01-10",
          totalCost: 20,
          status: "approved",
        },
      ],
      ok: true,
    });

    renderWithProviders();

    const table = await screen.findByRole("table");
    expect(table).toBeInTheDocument();

    expect(screen.getByText("Tent")).toBeInTheDocument();
  });
});
