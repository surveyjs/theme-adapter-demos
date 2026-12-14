import type { Locator, Page } from "@playwright/test";
import { testEachTheme, expect } from "./support/test";

/**
 * Survey surfaces on the host page, checked by computed style rather than by
 * screenshot, so a failure names the element and the colour.
 *
 * The shadcn adapter is panelless: the survey has no surface of its own and
 * shows whatever the host puts behind it (a page, a <Card>). The basic header
 * and the TOC must not paint --background over that, which shows as a darker
 * band on a --card host in dark mode. Floating lists (the TOC menu on a narrow
 * screen) use --popover, like shadcn's Popover.
 */
const TRANSPARENT = "rgba(0, 0, 0, 0)";
const SURVEY = ".sd-root-modern";
/** WCAG AA for normal text. */
const MIN_TEXT_CONTRAST = 4.5;

/** The computed value of a shadcn colour token, in the form getComputedStyle reports. */
async function resolveToken(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.backgroundColor = `var(${name})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, token);
}

/**
 * Contrast ratio between a button's label and what is painted behind it: the
 * button's own background over every painted ancestor, so a translucent fill
 * (shadcn's `dark:bg-input/30`) is measured the way it shows.
 */
async function labelContrast(button: Locator): Promise<number> {
  return button.evaluate((el) => {
    type Rgba = [r: number, g: number, b: number, a: number];
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    // The canvas converts any CSS colour (oklch, lab, color-mix results) to sRGB.
    const rgba = (color: string): Rgba => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = ([r, g, b, a]: Rgba, [ur, ug, ub]: Rgba): Rgba => [
      r * a + ur * (1 - a),
      g * a + ug * (1 - a),
      b * a + ub * (1 - a),
      1,
    ];
    const luminance = ([r, g, b]: Rgba): number => {
      const channel = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };

    // Painted layers from the button up; composited from the page down.
    const layers: Rgba[] = [];
    for (let node: Element | null = el; node; node = node.parentElement) {
      const layer = rgba(getComputedStyle(node).backgroundColor);
      if (layer[3] > 0) layers.push(layer);
    }
    const background = layers.reduceRight<Rgba>((under, top) => over(top, under), [255, 255, 255, 1]);

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    const label = walker.nextNode()?.parentElement ?? el;
    const text = over(rgba(getComputedStyle(label).color), background);

    const textLuminance = luminance(text);
    const backgroundLuminance = luminance(background);
    return (
      (Math.max(textLuminance, backgroundLuminance) + 0.05) /
      (Math.min(textLuminance, backgroundLuminance) + 0.05)
    );
  });
}

testEachTheme(
  "survey surfaces",
  async ({ page, open }) => {
    await open("all-questions");
    const survey = page.locator(SURVEY).first();

    // headerView: "basic" and showTOC: true come from the all-questions schema.
    await expect(survey.locator(".sd-container-modern__title")).toHaveCSS("background-color", TRANSPARENT);
    const toc = survey.locator(".sv_progress-toc:not(.sv_progress-toc--mobile)");
    await expect(toc).toHaveCSS("background-color", TRANSPARENT);
    // The current page keeps its highlight on the transparent list.
    await expect(toc.locator(".sv-list__item--selected .sv-list__item-body")).not.toHaveCSS(
      "background-color",
      TRANSPARENT
    );

    const next = survey.getByRole("button", { name: "Next" }).first();
    expect(await labelContrast(next)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  },
  { apps: ["shadcn"] }
);

testEachTheme(
  "mobile survey surfaces",
  async ({ page, open }) => {
    await page.setViewportSize({ width: 400, height: 900 });
    await open("all-questions");
    const survey = page.locator(SURVEY).first();

    await expect(survey.locator(".sd-container-modern__title")).toHaveCSS("background-color", TRANSPARENT);

    // On a narrow screen the TOC is a button that opens the page list as a sheet.
    await survey.locator(".sv_progress-toc--mobile").click();
    const sheet = page.locator(".sv-popup--menu-tablet, .sv-popup--menu-phone").filter({ visible: true });
    await expect(sheet).toHaveCount(1);

    const popover = await resolveToken(page, "--popover");
    await expect(sheet.locator(".sv-popup__container")).toHaveCSS("background-color", popover);
    await expect(sheet.locator(".sv-popup__body-content")).toHaveCSS("background-color", popover);
    await expect(sheet.locator(".sv-popup__body-footer")).toHaveCSS("background-color", popover);
  },
  { apps: ["shadcn"] }
);

testEachTheme(
  "survey complete button contrast",
  async ({ page, open }) => {
    await open("checkout");
    const survey = page.locator(SURVEY).first();
    const prefill = survey.getByRole("button", { name: "Prefill demo data" });
    const next = survey.getByRole("button", { name: "Next" });
    const complete = survey.getByRole("button", { name: "Complete" });

    // Fill each page and move on until the last page shows the primary button.
    for (let step = 0; step < 10 && !(await complete.isVisible()); step++) {
      await prefill.click();
      await next.click();
    }
    await expect(complete).toBeVisible();
    expect(await labelContrast(complete)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  },
  { apps: ["shadcn"] }
);
