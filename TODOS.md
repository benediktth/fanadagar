# TODOS

## Refresh 2027 flag day data
**Due:** December 2026  
**Priority:** High (blocks Jan 1, 2027 functionality)

**What:** Pre-seed 2027 flag days before New Year's Day 2027. Run seed script with 2027 data.

**Why:** Design only seeds 2026 data. When 2027 arrives, app will have no flag days to show. Users will think it's broken.

**How:** Use existing seed script with year=2027 parameter. Use `suncalc` to calculate sunrise/sunset times for Reykjavík. Use `date-easter` to calculate variable flag days (Good Friday, Easter, Whit Sunday). Takes ~30 min once per year.

**Depends on:** Seed script implementation (Next Step #3 from design doc)

---

## Research Iceland flag day data sources
**Priority:** Medium (needed before seed script implementation)

**What:** Find authoritative source for Iceland flag days. Decide: scrape government site or maintain manually.

**Why:** Design says "can scrape from government sources or maintain manually" but doesn't pick one. Need to decide before implementing seed script.

**Research tasks:**
1. Find official government URL for flag day list
2. Check if scrapable (HTML table? PDF? API?)
3. Verify it includes variable days (Easter, etc.) or just fixed days
4. Decide: scrape (automatic) vs manual (reliable)

**Context:** Iceland has ~15-20 flag days/year:
- Fixed: New Year (1 Jan), May Day (1 May), National Day (17 June), Sovereignty Day (1 Dec), Christmas (24-25 Dec)
- Variable: Good Friday, Easter, Whit Sunday, others (calculate via `date-easter`)

**Tradeoffs:**
- Scraping = automatic updates, but fragile (site changes break app)
- Manual = full control, but need to remember to update yearly

**Depends on:** None  
**Blocks:** Seed script implementation (Next Step #3)
