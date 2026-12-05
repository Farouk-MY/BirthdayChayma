import { expect, test, type Page } from "@playwright/test";

const TEST_PASSCODE = process.env.E2E_PASSCODE ?? "12345678";

async function unlockVault(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "دوّر القرص" })).toBeVisible();

  for (const ch of TEST_PASSCODE) {
    await page.getByRole("button", { name: ch, exact: true }).click();
  }

  await expect(
    page.getByRole("heading", { name: "عيد ميلاد مكتوب بين النجوم" })
  ).toBeVisible();
}

async function enterWorld(page: Page) {
  await unlockVault(page);
  await page.getByRole("button", { name: /ادخل لعالمنا/i }).click();
  await expect(
    page.getByRole("navigation", { name: /التنقل بين الفصول/i })
  ).toBeVisible();
}

test.describe("A Birthday Written in the Stars E2E Suite", () => {
  test("A. Vault authentication, wrong passcode, and protected media enforcement", async ({
    page,
  }) => {
    // 1. Unauthenticated requests to protected media MUST fail closed (401)
    const unauthPhoto = await page.request.get("/api/media/memories/Birthday1.jpg");
    expect(unauthPhoto.status()).toBe(401);

    // 2. Old unrestricted public asset URLs MUST be gone (404)
    const publicLeak = await page.request.get("/assets/memories/Birthday1.jpg");
    expect(publicLeak.status()).toBe(404);

    // 3. Wrong combination stays on lock screen, then recovers cleanly
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "دوّر القرص" })).toBeVisible();
    for (let i = 0; i < 8; i++) {
      await page.getByRole("button", { name: "0", exact: true }).click();
    }
    await expect(page.getByText(/الرمز موش صحيح/i)).toBeVisible();
    await expect(page.getByText(/الرمز موش صحيح/i)).toBeHidden();

    // 4. Correct code unlocks vault via server API and authorizes /api/media + 206 byte ranges
    for (const ch of TEST_PASSCODE) {
      await page.getByRole("button", { name: ch, exact: true }).click();
    }
    await expect(
      page.getByRole("heading", { name: "عيد ميلاد مكتوب بين النجوم" })
    ).toBeVisible();

    const authPhoto = await page.request.get("/api/media/memories/Birthday1.jpg");
    expect(authPhoto.status()).toBe(200);
    expect(authPhoto.headers()["content-type"]).toContain("image/jpeg");

    const rangeRes = await page.request.get(
      "/api/media/derived/videos/our-journey-720p.mp4",
      {
        headers: { Range: "bytes=0-1023" },
      }
    );
    expect(rangeRes.status()).toBe(206);
    expect(rangeRes.headers()["content-range"]).toMatch(/^bytes 0-1023\/\d+/);
  });

  test("B. Bilingual Tunisian Derja (default) <-> EN RTL/LTR switching and localStorage persistence", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "دوّر القرص" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar-TN");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page).toHaveTitle(/^عيد ميلاد مكتوب بين النجوم/);

    await page.getByRole("button", { name: /English|EN/i }).first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page).toHaveTitle(/^A Birthday Written in the Stars/);
    await expect(page.getByRole("heading", { name: "Turn the Dial" })).toBeVisible();

    // Persists English override in localStorage across reload
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page).toHaveTitle(/^A Birthday Written in the Stars/);

    await page.getByRole("button", { name: "تونسي" }).first().click();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar-TN");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page).toHaveTitle(/^عيد ميلاد مكتوب بين النجوم/);

    // Unlock in Tunisian Derja and verify Intro heading shows exact Arabic branding
    for (const ch of TEST_PASSCODE) {
      await page.getByRole("button", { name: ch, exact: true }).click();
    }
    await expect(
      page.getByRole("heading", { name: "عيد ميلاد مكتوب بين النجوم" })
    ).toBeVisible();
  });

  test("C & D. Chapters progression, story beat reset, factual Derja details, gallery & video modal", async ({
    page,
  }) => {
    await enterWorld(page);

    const nav = page.getByRole("navigation", { name: /التنقل بين الفصول/i });

    // Visit Chapter I — Bab Saadoun
    await nav.getByRole("button", { name: /الفصل I:/i }).click();
    await expect(page.getByText(/باب سعدون · تونس/i).first()).toBeVisible();
    await expect(page.getByText(/زلابية ومخارق باجة/i).first()).toBeVisible();
    await page.getByRole("button", { name: /زلابية ومخارق باجة/i }).first().click();
    await expect(page.getByText(/عايشة/).first()).toBeVisible();
    await expect(page.getByText("تكتشفوا 1/4")).toBeVisible();

    // Visit Chapter II — Dar El Anbar & verify story beat starts at 1/6, Mirror Reveal & Viewer
    await nav.getByRole("button", { name: /الفصل II:/i }).click();
    await expect(page.getByText(/^1\/6$/)).toBeVisible();
    await page.getByRole("button", { name: /التصاور \(\d+\)/i }).click();
    await expect(
      page.getByRole("button", { name: /أظهر تصاور دار العنبر/i })
    ).toBeVisible();
    await page
      .getByRole("button", { name: /أظهر تصاور دار العنبر/i })
      .click();
    await expect(page.getByText("تصويرة حقيقية").first()).toBeVisible();

    // Open first photo inside two-stage PhotoViewer lightbox and navigate
    await page
      .getByRole("button", { name: /اضغط باش تكبّر:/i })
      .first()
      .click();
    const viewerDialog = page.getByRole("dialog", { name: /عرض التصويرة:/i });
    await expect(viewerDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewerDialog).toBeHidden();

    // Illustrated tab distinction
    await page.getByRole("tab", { name: /المرسومة/i }).click();
    await expect(page.getByText(/مرسومة · للمراجعة/i).first()).toBeVisible();
    await page.getByRole("button", { name: "سكّر", exact: true }).click();

    // Visit Chapter III — Birthday Surprise
    await nav.getByRole("button", { name: /الفصل III:/i }).click();
    await expect(page.getByText(/Mikasa/i).first()).toBeVisible();
    await expect(page.getByText("تكتشفوا 3/4")).toBeVisible();

    // Visit Chapter IV — Casino Corniche -> unlocks Birthday Letter CTA
    await nav.getByRole("button", { name: /الفصل IV:/i }).click();
    await expect(page.getByText("تكتشفوا 4/4")).toBeVisible();
    await expect(
      nav.getByRole("button", { name: /رسالة عيد الميلاد/i })
    ).toBeEnabled();
  });

  test("E. Sealed birthday letter reveal, exact bilingual content, nicknames, and cinema modal", async ({
    page,
  }) => {
    await enterWorld(page);
    const nav = page.getByRole("navigation", { name: /التنقل بين الفصول/i });
    for (const label of [/الفصل I:/i, /الفصل II:/i, /الفصل III:/i, /الفصل IV:/i]) {
      await nav.getByRole("button", { name: label }).click();
    }

    await nav.getByRole("button", { name: /رسالة عيد الميلاد/i }).click();

    // Sealed envelope must appear before opening
    const openBtn = page.getByRole("button", { name: /افتح الرسالة/i });
    await expect(openBtn).toBeVisible();
    await openBtn.click();

    // Default Tunisian Derja letter visible + exact signature
    const article = page.getByRole("article").first();
    await expect(article).toBeVisible();
    await expect(article).toContainText("يا Vampira،");
    await expect(article).toContainText("الزلابية والمخارق");
    await expect(article).toContainText("«عايشة»");
    await expect(article).toContainText("من الـZombie متاعك.");

    // Switch to English directly inside Final Experience
    await page.getByRole("button", { name: /English|EN/i }).first().click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(article).toContainText("Dear Vampira,");
    await expect(article).toContainText("Zlabia and Mkhareq");
    await expect(article).toContainText("From your Zombie.");

    // Verify desktop cinema modal opens cleanly
    await page.getByRole("button", { name: /Our Journey Together/i }).click();
    const cinemaDialog = page.getByRole("dialog", { name: /Widescreen video player/i });
    await expect(cinemaDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(cinemaDialog).toBeHidden();
  });

  test("F. Session API removed, zero Three/React warnings, and always returns to lock screen", async ({
    page,
    context,
  }) => {
    const consoleWarnings: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "warning" || msg.type() === "error") {
        consoleWarnings.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // Session endpoint must be completely removed (404)
    const sessionRes = await page.request.get("/api/vault/session");
    expect(sessionRes.status()).toBe(404);

    await enterWorld(page);
    const nav = page.getByRole("navigation", { name: /التنقل بين الفصول/i });
    await nav.getByRole("button", { name: /الفصل I:/i }).click();
    await expect(page.getByText("تكتشفوا 1/4")).toBeVisible();

    // Verify neither Three.Clock deprecation nor React root unmount error occurred when leaving Hub
    expect(
      consoleWarnings.filter((m) =>
        m.includes("Clock: This module has been deprecated")
      )
    ).toEqual([]);
    expect(
      consoleWarnings.filter((m) =>
        m.includes("Attempted to synchronously unmount a root")
      )
    ).toEqual([]);
    expect(pageErrors).toEqual([]);

    // Reopening in a fresh page MUST require Lock Screen again & revoke protected media
    const reopenedPage = await context.newPage();
    await reopenedPage.goto("/");
    await expect(
      reopenedPage.getByRole("heading", { name: "دوّر القرص" })
    ).toBeVisible({ timeout: 25_000 });
    const reopenedMedia = await reopenedPage.request.get(
      "/api/media/memories/Birthday1.jpg"
    );
    expect(reopenedMedia.status()).toBe(401);
    await reopenedPage.close();

    // Reloading current tab ALSO returns cleanly to Lock Screen and revokes media until unlocked
    await page.reload();
    await expect(page.getByRole("heading", { name: "دوّر القرص" })).toBeVisible({
      timeout: 25_000,
    });
    const postReloadMedia = await page.request.get(
      "/api/media/memories/Birthday1.jpg"
    );
    expect(postReloadMedia.status()).toBe(401);
  });

  test("G. Responsive layouts (360px, 390px, 430px, 768px, 1440px) & mobile landscape video gate", async ({
    page,
  }) => {
    // 1. Mobile 390x844 portrait check (default Tunisian RTL) + story beat controls + overflow check
    await page.setViewportSize({ width: 390, height: 844 });
    await enterWorld(page);

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(false);

    // Navigate through 4 chapters cleanly on mobile dock + verify mobile story line stepping
    await page.getByRole("button", { name: /الفصل I:/i }).click();
    await page.getByRole("button", { name: /الفصل II:/i }).click();
    await expect(page.getByText(/^1\/6$/)).toBeVisible();
    await page.getByRole("button", { name: /السطر التالي/i }).click();
    await expect(page.getByText(/^2\/6$/)).toBeVisible();
    await page.getByRole("button", { name: /3\/6/i }).click();
    await expect(page.getByText(/^3\/6$/)).toBeVisible();
    await page.getByRole("button", { name: /السطر السابق/i }).click();
    await expect(page.getByText(/^2\/6$/)).toBeVisible();

    for (const idx of ["الفصل III:", "الفصل IV:"]) {
      await page.getByRole("button", { name: new RegExp(idx, "i") }).click();
    }
    await page.getByRole("button", { name: /رسالة عيد الميلاد|الرسالة/i }).first().click();
    await page.getByRole("button", { name: /افتح الرسالة/i }).click();
    await expect(page.getByText("من الـZombie متاعك.")).toBeVisible();

    // Narrow 360x800 Tunisian RTL check + mandatory landscape gate for final video
    await page.setViewportSize({ width: 360, height: 800 });
    const rtlMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(rtlMobileOverflow).toBe(false);

    await page.getByRole("button", { name: /رحلتنا مع بعضنا/i }).click();
    await expect(page.getByText("دوّر تلفونك بالعرض باش تتفرّج").first()).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);

    // Rotate viewport to landscape -> video mounts cleanly
    await page.setViewportSize({ width: 800, height: 360 });
    await expect(page.locator("video")).toHaveCount(1);
    await page.keyboard.press("Escape");

    // 2. Check EN toggle + 430x932, 768x1024 (tablet), and 1440x900 (desktop) overflow
    await page.getByRole("button", { name: /English|EN/i }).first().click();
    for (const vp of [
      { width: 430, height: 932 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
    }
  });
});
