import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Cart from "../pages/Cart";
import React from "react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "../Store/cartSlice";
import usersReducer from "../Store/usersSlice";

const createStore = (cartItems = []) =>
  configureStore({
    reducer: {
      cart: () => ({ cartItems }),
      users: () => ({ user: { _id: "u1", name: "Test User" } }),
    },
  });

const renderWithStore = (cartItems = []) => {
  return render(
    <Provider store={createStore(cartItems)}>
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    </Provider>
  );
};

describe("Cart Component", () => {
  it("renders the cart heading", () => {
    renderWithStore([]);
    const heading = screen.getByRole("heading", { name: /your cart/i });
    expect(heading).toBeInTheDocument();
  });

  it("shows empty cart message when there are no items", () => {
    renderWithStore([]);
    expect(
      screen.getByText(/your cart is empty/i)
    ).toBeInTheDocument();

    // summary must NOT exist
    expect(screen.queryByText(/order summary/i)).not.toBeInTheDocument();
  });

  it("shows order summary panel when there are items", () => {
    renderWithStore([
      {
        equipmentId: "eq1",
        name: "Camping Tent",
        rentalDuration: "3 Days",
        price: 10,
        image: "tent.jpg",
        ownerId: "owner1",
      },
    ]);

    expect(
      screen.getByText(/order summary/i)
    ).toBeInTheDocument();
  });

  it("renders an item and its total when cart has items", () => {
    renderWithStore([
      {
        equipmentId: "eq1",
        name: "Camping Tent",
        rentalDuration: "3 Days",
        price: 10,
        image: "tent.jpg",
        ownerId: "owner1",
      },
    ]);

    // item name
    expect(screen.getByText(/camping tent/i)).toBeInTheDocument();

    // find ALL OMR prices
    const omrList = screen.getAllByText((text) => text.includes("OMR"));
    expect(omrList.length).toBeGreaterThan(0);
  });
});
