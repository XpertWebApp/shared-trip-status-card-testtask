import { test, expect } from "@playwright/test";

// End-to-end coverage of every state and the full submit lifecycle, run
// against the real app + MSW mocks.

test.describe("Shared Trip Status Card", () => {
  test("loads the brief fixture and renders core trip data", async ({ page }) => {
    await page.goto("/");

    const card = page.locator(".card");
    await expect(card.getByRole("heading", { name: "London to Nice" })).toBeVisible();
    await expect(card.getByText("Filling", { exact: true })).toBeVisible();
    await expect(card.getByText("14 August 2026")).toBeVisible();
    await expect(card.getByText("4 of 6 spaces taken")).toBeVisible();

    // Members rendered as labels only.
    await expect(card.getByText("Founder", { exact: true })).toBeVisible();
    await expect(card.getByText("Member 3", { exact: true })).toBeVisible();

    // Spec rule: no pricing anywhere on the card.
    await expect(card).not.toContainText("£");
    await expect(card).not.toContainText("$");
    await expect(card).not.toContainText(/price/i);
    // And we never use the word "seats".
    await expect(card).not.toContainText(/seats/i);
  });

  test("forming and filling show the interest form", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Register interest" })).toBeVisible();

    await page.goto("/?trip=trip_forming");
    await expect(page.getByRole("heading", { name: "Paris to Geneva" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Register interest" })).toBeVisible();
  });

  test("full trip replaces the form with a full message", async ({ page }) => {
    await page.goto("/?trip=trip_full");

    await expect(page.getByRole("heading", { name: "Madrid to Lisbon" })).toBeVisible();
    await expect(page.getByText("This trip is full.")).toBeVisible();
    // No form in the full state.
    await expect(page.getByRole("heading", { name: "Register interest" })).toHaveCount(0);
  });

  test("failed fetch surfaces an error with retry", async ({ page }) => {
    await page.goto("/?trip=error_trip");

    await expect(page.getByText("We couldn't load this trip.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  });

  test("demo control switches state and syncs the URL", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "London to Nice" })).toBeVisible();

    await page.getByLabel("Preview state").selectOption("trip_full");

    await expect(page.getByText("This trip is full.")).toBeVisible();
    await expect(page).toHaveURL(/\?trip=trip_full/);
  });

  test("submit lifecycle: failure-with-retry then success, no double submit", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel("Full name").fill("Satinder Test");
    await page.getByLabel("Email").fill("fail@test.com");

    const submit = page.getByRole("button", { name: "Register interest" });
    await submit.click();

    // In-flight: button shows Submitting and is disabled (prevents double submit).
    await expect(page.getByRole("button", { name: "Submitting…" })).toBeDisabled();

    // Failure surfaces clearly with a retry affordance.
    await expect(page.getByRole("alert")).toContainText("couldn't register");
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();

    // Fix the email and retry -> success.
    await page.getByLabel("Email").fill("ok@test.com");
    await page.getByRole("button", { name: "Try again" }).click();

    await expect(page.getByText("your interest is registered.")).toBeVisible();
  });

  test("prevents double submission via disabled in-flight button", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Full name").fill("Satinder Test");
    await page.getByLabel("Email").fill("ok@test.com");

    const submit = page.getByRole("button", { name: "Register interest" });
    await submit.click();

    // While in flight the submit control is disabled, so a second click is a no-op.
    const inFlight = page.getByRole("button", { name: "Submitting…" });
    await expect(inFlight).toBeDisabled();

    await expect(page.getByText("your interest is registered.")).toBeVisible();
  });

  test("captures responsive screenshots (desktop + mobile per project)", async ({ page }, testInfo) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "London to Nice" })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(`card-${testInfo.project.name}.png`),
      fullPage: true,
    });
    await testInfo.attach("card", {
      path: testInfo.outputPath(`card-${testInfo.project.name}.png`),
      contentType: "image/png",
    });
  });
});
