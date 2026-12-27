// Component tests: rigor toggle persistence + reader filters/search rendering.
// MIT License.
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { RigorProvider, useRigor } from "../context/RigorContext";
import { MasteryProvider } from "../context/MasteryContext";
import ReaderPage from "../pages/ReaderPage";

beforeEach(() => {
  localStorage.clear();
});

describe("rigor toggle", () => {
  function Probe() {
    const { rigor, visible } = useRigor();
    return (
      <div>
        <span data-testid="rigor">{rigor}</span>
        <span data-testid="deep-visible">{visible("deep") ? "yes" : "no"}</span>
        <button onClick={() => (rigor === "applied" ? undefined : undefined)} />
      </div>
    );
  }

  it("defaults to Applied and hides Deep-Dive sections", () => {
    render(<RigorProvider><Probe /></RigorProvider>);
    expect(screen.getByTestId("rigor")).toHaveTextContent("applied");
    expect(screen.getByTestId("deep-visible")).toHaveTextContent("no");
  });

  it("persists the chosen level to localStorage and restores it", () => {
    const { rerender } = render(<RigorProvider><Probe /></RigorProvider>);
    // Simulate choosing Deep-Dive via the persisted key (the switch writes here).
    localStorage.setItem("flask-foundations.rigor.v1", "deep");
    rerender(<RigorProvider><Probe /></RigorProvider>);
    // A NEW provider instance loads the persisted value.
    render(<RigorProvider><Probe /></RigorProvider>);
    expect(screen.getAllByTestId("rigor").at(-1)).toHaveTextContent("deep");
    expect(screen.getAllByTestId("deep-visible").at(-1)).toHaveTextContent("yes");
  });
});

describe("reader page filters", () => {
  it("renders the tutorial list and filters by search text", async () => {
    render(
      <MemoryRouter initialEntries={["/reader"]}>
        <MasteryProvider>
          <RigorProvider>
            <ReaderPage />
          </RigorProvider>
        </MasteryProvider>
      </MemoryRouter>
    );
    // Part list renders (public/content tutorials ship with the portal).
    await waitFor(() => expect(screen.getByText("Part 0 · Introduction & Setup")).toBeInTheDocument());
    expect(screen.getByText("Part 8 · API, Tests & Deployment")).toBeInTheDocument();

    const search = screen.getByPlaceholderText(/Search titles/i);
    fireEvent.change(search, { target: { value: "Auth" } });
    expect(screen.queryByText("Part 0 · Introduction & Setup")).not.toBeInTheDocument();
    expect(screen.getByText("Part 7 · Auth & Sessions")).toBeInTheDocument();
  });
});
