import { chromium } from "playwright-core";
import Browserbase from "@browserbasehq/sdk";

const bb = new Browserbase({
  apiKey: process.env.BROWSERBASE_API_KEY,
});

// SEARCH GOOGLE FOR A KEYWORD AND EXTRACT RANKING RESULTS FOR A TARGET DOMAIN
export async function rankTracker(keyword, targetDomain) {
  let browser;
  try {
    // 1. INITIALIZE BROWSERBASE SESSION AND CONNECT PLAYWRIGHT
    console.log(`[RANK] Starting check for "${keyword}" (${targetDomain})`);
    const session = await bb.sessions.create({
      browserSettings: { blockAds: true },
    });
    console.log("[RANK] Session created, connecting Playwright...");
    browser = await chromium.connectOverCDP(session.connectUrl);
    const page = browser.contexts()[0].pages()[0];
    page.setDefaultNavigationTimeout(45000);

    // 2. INITIAL GOOGLE VISIT AND CONSENT HANDLING
    await page.goto("https://www.google.com", { waitUntil: "domcontentloaded" });
    try {
      const btn = await page.$(
        'button[id="L2AGLb"], form[action*="consent"] button',
      );
      if (btn) {
        await btn.click();
        await page.waitForTimeout(1500);
      }
    } catch (error) {}

    let found = null;
    let allResults = [];
    const cleanTarget = targetDomain.replace("www.", "").toLowerCase();

    // 3. SEARCH LOOP: ITERATE THROUGH 5 PAGES OF RESULTS
    for (let gPage = 0; gPage < 5; gPage++) {
      if (gPage === 0) {
        await page.goto(
          `https://www.google.com/search?q=${encodeURIComponent(keyword)}&hl=en&gl=in`,
          { waitUntil: "domcontentloaded" },
        );
      } else {
        const nextBtn = await page.$("a#pnnext");
        if (!nextBtn) {
          console.log(`[RANK] No Next button after page ${gPage}, stopping.`);
          break;
        }
        await Promise.all([
          page.waitForNavigation({ waitUntil: "domcontentloaded" }).catch(() => {}),
          nextBtn.click(),
        ]);
      }
      console.log(
        `[RANK] Page ${gPage + 1}:`,
        page.url(),
        "| Title:",
        await page.title(),
      );

      // 4. PAGE EXTRACTION: RETRY UP TO 3 TIMES IF RESULTS ARE MISSING
      let pageResults = [];
      for (let retry = 0; retry < 3; retry++) {
        try {
          await page.waitForSelector("h3", {
            state: "attached",
            timeout: 8000,
          });
          await page.waitForTimeout(1500);
          pageResults = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("h3"))
              .map((h3) => {
                const title = h3.innerText.trim();
                if (!title || title.startsWith("AI Mode")) return null;

                let a = h3.closest("a");
                if (!a) {
                  let p = h3.parentElement;
                  for (let j = 0; j < 5 && p; j++, p = p.parentElement) {
                    if (p.tagName === "A") {
                      a = p;
                      break;
                    }
                    const sub = p.querySelector("a[href]");
                    if (sub && sub.contains(h3)) {
                      a = sub;
                      break;
                    }
                  }
                }
                if (!a || !a.href.startsWith("http")) return null;

                let resultUrl = "";
                let s = "";
                let c = a.parentElement;
                for (let j = 0; j < 10 && c; j++, c = c.parentElement) {
                  if (!resultUrl) {
                    if (!a.href.includes("google.")) {
                      resultUrl = a.href;
                    } else {
                      const extLink = Array.from(
                        c.querySelectorAll('a[href^="http"]'),
                      ).find((el) => !el.href.includes("google."));
                      if (extLink) {
                        resultUrl = extLink.href;
                      } else {
                        const citeEl = c.querySelector("cite");
                        const citeText = (
                          citeEl?.innerText ||
                          citeEl?.textContent ||
                          ""
                        ).trim();
                        if (citeText) {
                          const base = citeText.split(/\s|›/)[0].trim();
                          if (base.includes(".")) {
                            resultUrl = base.startsWith("http")
                              ? base
                              : `https://${base}`;
                          }
                        }
                      }
                    }
                  }
                  const txt = c.innerText || "";
                  if (!s && txt.length > title.length + 50) {
                    s = (
                      txt
                        .split("\n")
                        .find(
                          (l) =>
                            l.length > 30 &&
                            !l.includes(title.substring(0, 20)),
                        ) || ""
                    )
                      .trim()
                      .substring(0, 300);
                  }
                  if (resultUrl && s) break;
                }

                if (!resultUrl) return null;
                let domain = "";
                try {
                  domain = new URL(resultUrl).hostname.replace("www.", "");
                } catch {
                  return null;
                }
                if (!domain || domain.includes("google.")) return null;

                return {
                  url: resultUrl,
                  domain,
                  title,
                  snippet: s,
                };
              })
              .filter(Boolean);
          });
          console.log(
            `[RANK] Page ${gPage + 1}: extracted ${pageResults.length} results`,
          );
          if (pageResults.length > 0) {
            break;
          }
          await page.reload({ waitUntil: "domcontentloaded" });
        } catch (error) {
          console.log(
            `[RANK] Page ${gPage + 1} (retry ${retry + 1}) error:`,
            error.message,
          );
          if (retry === 2) {
            break;
          }
          await page.reload({ waitUntil: "domcontentloaded" });
        }
      }
      if (!pageResults.length) {
        break;
      }

      // 5. RESULT SYNTHESIS: UPDATE GLOBAL RESULTS AND CHECK FOR TARGET MATCH
      for (const r of pageResults) {
        r.position = allResults.length + 1;
        allResults.push(r);

        if (
          !found &&
          (r.domain.toLowerCase().includes(cleanTarget) ||
            cleanTarget.includes(r.domain.toLowerCase()))
        ) {
          found = { ...r, page: gPage + 1 };
        }
      }
      if (found) {
        break;
      }
      await page.waitForTimeout(2000 + Math.random() * 2000);
    }

    // 6. FINALIZATION: CLOSE BROWSER AND EXTRACT COMPETITORS
    await browser.close();
    const competitors = allResults
      .filter(
        (r) =>
          !r.domain.toLowerCase().includes(cleanTarget) &&
          !cleanTarget.includes(r.domain.toLowerCase()),
      )
      .slice(0, 10);
    return {
      success: true,
      data: {
        keyword,
        targetDomain,
        position: found?.position || null,
        page: found?.page || null,
        title: found?.title || "",
        snippet: found?.snippet || "",
        competitors,
        totalResultsScanned: allResults.length,
      },
    };
  } catch (error) {
    console.error("Rank check error:", error.message);
    if (browser) {
      await browser.close().catch(() => {});
    }
    return {
      success: false,
      error: error.message,
    };
  }
}
