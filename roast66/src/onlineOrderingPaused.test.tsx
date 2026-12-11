import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "./i18n/LanguageContext";
import CategoryType from "./constants/categories";
import Navigation from "./components/Navigation";
import Footer from "./components/layout/Footer";
import Welcome from "./components/Customer/Welcome";
import Menu from "./components/Customer/Menu";
import OrderPage from "./pages/OrderPage";
import { publicPages } from "./seo";

// The flag is read once at module load, so set it before any import runs.
vi.hoisted(() => {
  vi.stubEnv("VITE_ENABLE_ONLINE_ORDERING", "false");
});

const mockGet = vi.fn();

vi.mock("./axiosConfig", () => ({
  default: {
    get: (...args: unknown[]) => mockGet(...args),
    post: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <LanguageProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </LanguageProvider>
  );
}

function orderLinks() {
  return screen
    .queryAllByRole("link")
    .filter((link) => link.getAttribute("href") === "/order");
}

describe("when online ordering is paused", () => {
  it("the order page says ordering is coming soon and shows no order form", () => {
    renderWithProviders(<OrderPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Online ordering is coming soon" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view menu/i })).toHaveAttribute("href", "/menu");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(mockGet).not.toHaveBeenCalled();
  });

  it("the header has no Order Now link", () => {
    renderWithProviders(<Navigation />);

    expect(orderLinks()).toHaveLength(0);
  });

  it("the footer has no Order Now link", () => {
    renderWithProviders(<Footer />);

    expect(orderLinks()).toHaveLength(0);
  });

  it("the homepage hero offers only the menu", () => {
    renderWithProviders(<Welcome />);

    expect(orderLinks()).toHaveLength(0);
    expect(screen.getByRole("link", { name: /view menu/i })).toHaveAttribute("href", "/menu");
  });

  it("menu items have no Order button", async () => {
    mockGet.mockResolvedValue({
      data: [
        {
          id: 1,
          name: "Espresso",
          description: "Strong coffee",
          price: 3.5,
          categoryType: CategoryType.COFFEE,
          isFeaturedOnHome: false,
          isArchived: false,
        },
      ],
    });

    renderWithProviders(<Menu />);

    await waitFor(() => expect(screen.getByText("Espresso")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /order espresso/i })).not.toBeInTheDocument();
  });

  it("the order page metadata says coming soon", () => {
    expect(publicPages["/order"].title).toBe("Online Ordering Coming Soon | Roast 66 Coffee");
  });
});
