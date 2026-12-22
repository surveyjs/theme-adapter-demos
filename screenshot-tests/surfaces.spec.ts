import type { Page } from "@playwright/test";
import { testEachTheme, expect, compareScreenshot, waitForSettledLayout } from "./support/test";

/**
 * Survey surfaces on the host page, captured element by element, so a failing
 * baseline names the surface that changed.
 *
 * The shadcn adapter is panelless: the survey has no surface of its own and
 * shows whatever the host puts behind it (a page, a <Card>). The basic header
 * and the TOC must not paint --background over that, which shows as a darker
 * band on a --card host in dark mode. Floating lists (the TOC menu on a narrow
 * screen) use --popover, like shadcn's Popover.
 *
 * One cell is enough: the shadcn styles change only --radius, never a colour,
 * and in light mode --background, --card and --popover are the same white, so
 * a wrong fill shows in dark mode only. The Next and Complete buttons, contrast
 * included, are in every cell of pages.spec.ts.
 */
const SURVEY = ".sd-root-modern";
const CELL = { apps: ["shadcn"], themes: ["base-rhea"], modes: ["dark"] } as const;

/**
 * The all-questions route puts the survey straight on the --background page,
 * where a surface that wrongly paints --background leaves the same pixels.
 * Painting the survey's root with --card, as a <Card> host would, makes such a
 * fill show as a band.
 */
async function hostOnCard(page: Page): Promise<void> {
  await page.addStyleTag({ content: `${SURVEY} { background-color: var(--card); }` });
  await waitForSettledLayout(page);
}

testEachTheme(
  "survey surfaces",
  async ({ page, open, name }) => {
    await open("all-questions");
    await hostOnCard(page);
    const survey = page.locator(SURVEY).first();

    // headerView: "basic" and showTOC: true come from the all-questions schema.
    await compareScreenshot(page, survey.locator(".sd-container-modern__title"), name("surfaces-header"));
    // The current page keeps its highlight on the transparent list.
    await compareScreenshot(
      page,
      survey.locator(".sv_progress-toc:not(.sv_progress-toc--mobile)"),
      name("surfaces-toc")
    );
  },
  CELL
);

testEachTheme(
  "mobile survey surfaces",
  async ({ page, open, name }) => {
    await page.setViewportSize({ width: 400, height: 900 });
    await open("all-questions");
    await hostOnCard(page);
    const survey = page.locator(SURVEY).first();

    // On a narrow screen the TOC is a button that opens the page list as a sheet.
    await survey.locator(".sv_progress-toc--mobile").click();
    const sheet = page.locator(".sv-popup--menu-tablet, .sv-popup--menu-phone").filter({ visible: true });
    await expect(sheet).toHaveCount(1);
    await waitForSettledLayout(page);
    await compareScreenshot(page, sheet.locator(".sv-popup__container"), name("mobile-surfaces-toc-menu"));
  },
  CELL
);
