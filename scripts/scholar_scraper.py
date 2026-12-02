"""Google Scholar profile parser and label-based candidate discovery worker."""

from __future__ import annotations

import argparse
import json
import random
import re
import sys
import time
from typing import Any
from urllib.parse import parse_qs, quote_plus, urlparse

import requests
from bs4 import BeautifulSoup

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
SCHOLAR_BASE = "https://scholar.google.com"
USER_ID_RE = re.compile(r"^[A-Za-z0-9_-]{6,32}$")
VERIFIED_DOMAIN_RE = re.compile(r"Verified email at\s+([A-Za-z0-9.-]+\.[A-Za-z]{2,})", re.IGNORECASE)
AFTER_AUTHOR_RE = re.compile(r"after_author=([^&'\"\\]+)")
DIGITS_RE = re.compile(r"(\d+)")


class ScholarBlockedError(RuntimeError):
    """Raised when Google Scholar rate-limits or presents an anti-bot challenge."""


def validate_scholar_profile_url(raw_url: str) -> str:
    """Validate and normalize a Google Scholar author profile URL."""
    parsed = urlparse(raw_url.strip())
    if parsed.scheme != "https" or parsed.netloc.lower() != "scholar.google.com":
        raise ValueError("URL must be an https://scholar.google.com/citations profile link.")
    if parsed.path.rstrip("/") != "/citations":
        raise ValueError("URL path must point to /citations.")
    user_ids = parse_qs(parsed.query).get("user", [])
    if not user_ids or not USER_ID_RE.match(user_ids[0]):
        raise ValueError("URL must contain a valid Google Scholar user ID.")
    return f"{SCHOLAR_BASE}/citations?user={user_ids[0]}&hl=en"


def normalize_label_slug(tag: str) -> str:
    """Convert an interest tag into Google Scholar's label query slug."""
    cleaned = re.sub(r"[^a-z0-9\s_-]", " ", tag.strip().lower())
    return re.sub(r"[\s-]+", "_", cleaned).strip("_")


def extract_verified_domain(text: str) -> str | None:
    """Extract the verified email domain from a Google Scholar verification line."""
    match = VERIFIED_DOMAIN_RE.search(text or "")
    return match.group(1).lower() if match else None


def is_blocked_response(status_code: int, html: str) -> bool:
    """Detect HTTP rate limits or anti-bot verification pages without bypassing them."""
    if status_code in (403, 429):
        return True
    lower = html.lower()
    markers = ("sorry/index", "g-recaptcha", "not a robot", "unusual traffic", "enablejs")
    return any(marker in lower for marker in markers)


def fetch_html(session: requests.Session, url: str, timeout: int = 15) -> str:
    """Fetch a Google Scholar HTML page and raise immediately on anti-bot gates."""
    response = session.get(
        url,
        headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9"},
        timeout=timeout,
    )
    if is_blocked_response(response.status_code, response.text):
        raise ScholarBlockedError(
            "Google Scholar rate-limited or presented a human verification check. "
            "Try again later or enter research interests manually."
        )
    response.raise_for_status()
    return response.text


def _parse_int(value: str) -> int | None:
    digits = value.replace(",", "").strip()
    match = DIGITS_RE.search(digits)
    return int(match.group(1)) if match else None


def parse_profile_html(html: str, url: str) -> dict[str, Any]:
    """Extract name, affiliation, h-index, verified domain, and 3-5 interest tags."""
    soup = BeautifulSoup(html, "html.parser")
    name_el = soup.select_one("#gsc_prf_in") or soup.select_one(".gsc_prf_in")
    name = name_el.get_text(" ", strip=True) if name_el else ""
    if not name:
        raise ValueError("Could not find a Google Scholar author profile at that URL.")

    aff_el = soup.select_one(".gsc_prf_il")
    affiliation = aff_el.get_text(" ", strip=True) if aff_el else ""

    verify_el = soup.select_one("#gsc_prf_ivh")
    verify_text = verify_el.get_text(" ", strip=True) if verify_el else ""
    verified_domain = extract_verified_domain(verify_text)

    homepage_url = None
    if verify_el:
        for link in verify_el.select("a[href]"):
            href = str(link.get("href", "")).strip()
            if href.startswith("https://") or href.startswith("http://"):
                if "scholar.google." not in href:
                    homepage_url = href
                    break

    interests = [
        el.get_text(" ", strip=True)
        for el in soup.select("#gsc_prf_int a")
        if el.get_text(strip=True)
    ][:5]

    h_index: int | None = None
    cited_by: int | None = None
    for row in soup.select("#gsc_rsb_st tbody tr"):
        cells = [td.get_text(" ", strip=True) for td in row.select("td")]
        if len(cells) >= 2:
            label = cells[0].lower()
            if "h-index" in label and h_index is None:
                h_index = _parse_int(cells[1])
            elif "citations" in label and cited_by is None:
                cited_by = _parse_int(cells[1])

    first_paper_el = soup.select_one("#gsc_a_b .gsc_a_tr .gsc_a_at")
    recent_paper = first_paper_el.get_text(" ", strip=True) if first_paper_el else ""

    return {
        "name": name,
        "affiliation": affiliation,
        "hIndex": h_index,
        "citedBy": cited_by,
        "interests": interests,
        "verifiedDomain": verified_domain,
        "homepageUrl": homepage_url,
        "recentPaper": recent_paper,
        "scholarUrl": url,
    }


def parse_label_search_html(html: str) -> tuple[list[dict[str, Any]], str | None]:
    """Parse researcher cards and optional pagination cursor from label search HTML."""
    soup = BeautifulSoup(html, "html.parser")
    candidates: list[dict[str, Any]] = []

    for card in soup.select(".gs_ai, .gsc_1usr"):
        link_el = card.select_one(".gs_ai_name a[href]")
        if not link_el:
            continue
        name = link_el.get_text(" ", strip=True)
        href = str(link_el.get("href", "")).strip()
        profile_url = href if href.startswith("http") else f"{SCHOLAR_BASE}{href}"
        user_ids = parse_qs(urlparse(profile_url).query).get("user", [])
        scholar_id = user_ids[0] if user_ids else ""
        if not name or not scholar_id:
            continue

        aff_el = card.select_one(".gs_ai_aff")
        eml_el = card.select_one(".gs_ai_eml")
        cby_el = card.select_one(".gs_ai_cby")

        verified_text = eml_el.get_text(" ", strip=True) if eml_el else ""
        tags = [
            el.get_text(" ", strip=True)
            for el in card.select(".gs_ai_one_int")
            if el.get_text(strip=True)
        ]

        candidates.append(
            {
                "scholarId": scholar_id,
                "name": name,
                "affiliation": aff_el.get_text(" ", strip=True) if aff_el else "",
                "profileUrl": f"{SCHOLAR_BASE}/citations?user={scholar_id}&hl=en",
                "tags": tags,
                "verifiedEmailText": verified_text,
                "verifiedDomain": extract_verified_domain(verified_text),
                "citedBy": _parse_int(cby_el.get_text(" ", strip=True)) if cby_el else None,
                "hIndex": None,
                "homepageUrl": None,
                "recentPaper": "",
            }
        )

    next_cursor = None
    next_btn = soup.select_one("button.gs_btnPR[onclick]")
    if next_btn:
        match = AFTER_AUTHOR_RE.search(str(next_btn.get("onclick", "")))
        if match:
            next_cursor = match.group(1)

    return candidates, next_cursor


def _throttle(min_delay: float, max_delay: float, sleep_fn: Any = time.sleep) -> None:
    if max_delay > 0:
        sleep_fn(random.uniform(min_delay, max_delay))


def discover_candidates(
    tags: list[str],
    per_tag: int = 20,
    min_delay: float = 5.0,
    max_delay: float = 10.0,
    enrich_top: int = 0,
    session: requests.Session | None = None,
    sleep_fn: Any = time.sleep,
) -> dict[str, Any]:
    """Discover researchers across Google Scholar label queries with rate-limit throttling."""
    http = session or requests.Session()
    by_id: dict[str, dict[str, Any]] = {}
    queried_labels: list[str] = []
    request_count = 0

    for raw_tag in tags[:5]:
        slug = normalize_label_slug(raw_tag)
        if not slug:
            continue
        queried_labels.append(slug)
        cursor: str | None = None
        collected_for_tag = 0
        pages_for_tag = max(1, (per_tag + 9) // 10)

        for page_index in range(pages_for_tag):
            if request_count > 0:
                _throttle(min_delay, max_delay, sleep_fn)
            url = f"{SCHOLAR_BASE}/citations?view_op=search_authors&hl=en&mauthors=label:{quote_plus(slug)}"
            if cursor and page_index > 0:
                url += f"&after_author={cursor}&astart={page_index * 10}"

            html = fetch_html(http, url)
            request_count += 1
            cards, cursor = parse_label_search_html(html)
            if not cards:
                break

            for card in cards:
                sid = card["scholarId"]
                if sid in by_id:
                    existing_tags = set(t.lower() for t in by_id[sid]["tags"])
                    for tag_item in card["tags"]:
                        if tag_item.lower() not in existing_tags:
                            by_id[sid]["tags"].append(tag_item)
                            existing_tags.add(tag_item.lower())
                else:
                    by_id[sid] = card
                collected_for_tag += 1
                if collected_for_tag >= per_tag:
                    break

            if collected_for_tag >= per_tag or not cursor:
                break

    candidates = list(by_id.values())

    if enrich_top > 0 and candidates:
        verified_candidates = [c for c in candidates if c.get("verifiedDomain")]
        for candidate in verified_candidates[:enrich_top]:
            _throttle(min_delay, max_delay, sleep_fn)
            profile_html = fetch_html(http, candidate["profileUrl"])
            parsed = parse_profile_html(profile_html, candidate["profileUrl"])
            candidate["hIndex"] = parsed["hIndex"]
            candidate["homepageUrl"] = parsed["homepageUrl"]
            candidate["recentPaper"] = parsed["recentPaper"]
            if parsed["citedBy"] is not None:
                candidate["citedBy"] = parsed["citedBy"]

    return {"candidates": candidates, "queriedLabels": queried_labels}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Google Scholar profile and label discovery CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    profile_cmd = sub.add_parser("profile")
    profile_cmd.add_argument("--url", required=True)

    discover_cmd = sub.add_parser("discover")
    discover_cmd.add_argument("--tags", nargs="+", required=True)
    discover_cmd.add_argument("--per-tag", type=int, default=20)
    discover_cmd.add_argument("--enrich-top", type=int, default=0)
    discover_cmd.add_argument("--min-delay", type=float, default=5.0)
    discover_cmd.add_argument("--max-delay", type=float, default=10.0)

    args = parser.parse_args(argv)
    try:
        if args.command == "profile":
            normalized_url = validate_scholar_profile_url(args.url)
            with requests.Session() as session:
                html = fetch_html(session, normalized_url)
            result = {"profile": parse_profile_html(html, normalized_url)}
            print(json.dumps(result, ensure_ascii=False))
            return 0

        per_tag = max(10, min(30, args.per_tag))
        enrich_top = max(0, min(15, args.enrich_top))
        result = discover_candidates(
            tags=args.tags,
            per_tag=per_tag,
            min_delay=max(0.0, args.min_delay),
            max_delay=max(0.0, args.max_delay),
            enrich_top=enrich_top,
        )
        print(json.dumps(result, ensure_ascii=False))
        return 0
    except ScholarBlockedError as exc:
        print(json.dumps({"blocked": True, "error": str(exc)}, ensure_ascii=False))
        return 0
    except Exception as exc:
        print(json.dumps({"blocked": False, "error": str(exc)}, ensure_ascii=False))
        return 0


if __name__ == "__main__":
    sys.exit(main())
