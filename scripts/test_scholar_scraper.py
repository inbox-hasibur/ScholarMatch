import unittest
from unittest.mock import MagicMock

from scholar_scraper import (
    ScholarBlockedError,
    discover_candidates,
    is_blocked_response,
    normalize_label_slug,
    parse_label_search_html,
    parse_profile_html,
    validate_scholar_profile_url,
)

SAMPLE_PROFILE_HTML = """
<html><body>
  <div id="gsc_prf_in">Dr. Ada Lovelace</div>
  <div class="gsc_prf_il">Professor of Computer Science, Analytical Institute</div>
  <div id="gsc_prf_ivh">Verified email at analytical.edu - <a href="https://analytical.edu/~ada">Homepage</a></div>
  <div id="gsc_prf_int">
    <a class="gsc_prf_inta">Natural Language Processing</a>
    <a class="gsc_prf_inta">Machine Learning</a>
    <a class="gsc_prf_inta">Multilingual AI</a>
    <a class="gsc_prf_inta">Trustworthy AI</a>
    <a class="gsc_prf_inta">Text Mining</a>
    <a class="gsc_prf_inta">Extra Sixth Tag</a>
  </div>
  <table id="gsc_rsb_st">
    <tbody>
      <tr><td>Citations</td><td>4210</td><td>1900</td></tr>
      <tr><td>h-index</td><td>28</td><td>19</td></tr>
    </tbody>
  </table>
  <div id="gsc_a_b">
    <div class="gsc_a_tr"><a class="gsc_a_at">Multilingual Transformer Evaluation</a></div>
  </div>
</body></html>
"""

SAMPLE_DISCOVERY_HTML = """
<html><body>
  <div class="gs_ai">
    <h3 class="gs_ai_name"><a href="/citations?user=abcDEF123&hl=en">Jane Researcher</a></h3>
    <div class="gs_ai_aff">ETH Zurich</div>
    <div class="gs_ai_eml">Verified email at ethz.ch</div>
    <div class="gs_ai_cby">Cited by 8500</div>
    <div class="gs_ai_int">
      <a class="gs_ai_one_int">Natural Language Processing</a>
      <a class="gs_ai_one_int">Deep Learning</a>
    </div>
  </div>
  <div class="gs_ai">
    <h3 class="gs_ai_name"><a href="/citations?user=noVerify99&hl=en">Unverified Person</a></h3>
    <div class="gs_ai_aff">Independent</div>
    <div class="gs_ai_eml"></div>
    <div class="gs_ai_cby">Cited by 120</div>
    <div class="gs_ai_int">
      <a class="gs_ai_one_int">NLP</a>
    </div>
  </div>
  <button class="gs_btnPR" onclick="window.location='/citations?after_author=TOKEN123&astart=10'"></button>
</body></html>
"""


class TestScholarScraper(unittest.TestCase):
    def test_validate_scholar_profile_url(self):
        self.assertEqual(
            validate_scholar_profile_url("https://scholar.google.com/citations?user=abcDEF_12&hl=de"),
            "https://scholar.google.com/citations?user=abcDEF_12&hl=en",
        )
        with self.assertRaises(ValueError):
            validate_scholar_profile_url("https://evil.example.com/citations?user=abcDEF_12")
        with self.assertRaises(ValueError):
            validate_scholar_profile_url("https://scholar.google.com/citations?user=bad")

    def test_normalize_label_slug(self):
        self.assertEqual(normalize_label_slug("Natural Language Processing"), "natural_language_processing")
        self.assertEqual(normalize_label_slug(" Human-Centered AI "), "human_centered_ai")

    def test_parse_profile_html(self):
        parsed = parse_profile_html(SAMPLE_PROFILE_HTML, "https://scholar.google.com/citations?user=ada12345&hl=en")
        self.assertEqual(parsed["name"], "Dr. Ada Lovelace")
        self.assertEqual(parsed["affiliation"], "Professor of Computer Science, Analytical Institute")
        self.assertEqual(parsed["hIndex"], 28)
        self.assertEqual(parsed["citedBy"], 4210)
        self.assertEqual(parsed["verifiedDomain"], "analytical.edu")
        self.assertEqual(parsed["homepageUrl"], "https://analytical.edu/~ada")
        self.assertEqual(len(parsed["interests"]), 5)
        self.assertEqual(parsed["recentPaper"], "Multilingual Transformer Evaluation")

    def test_parse_label_search_html(self):
        cards, cursor = parse_label_search_html(SAMPLE_DISCOVERY_HTML)
        self.assertEqual(cursor, "TOKEN123")
        self.assertEqual(len(cards), 2)
        self.assertEqual(cards[0]["scholarId"], "abcDEF123")
        self.assertEqual(cards[0]["verifiedDomain"], "ethz.ch")
        self.assertEqual(cards[0]["citedBy"], 8500)
        self.assertIsNone(cards[1]["verifiedDomain"])

    def test_blocked_detection_raises(self):
        self.assertTrue(is_blocked_response(429, "Too Many Requests"))
        self.assertTrue(is_blocked_response(200, "Please show you're not a robot <div class='g-recaptcha'></div>"))
        self.assertFalse(is_blocked_response(200, SAMPLE_PROFILE_HTML))

    def test_discover_candidates_throttles_and_deduplicates(self):
        session = MagicMock()
        ok_resp = MagicMock(status_code=200, text=SAMPLE_DISCOVERY_HTML)
        ok_resp.raise_for_status = MagicMock()
        session.get.return_value = ok_resp

        sleep_calls = []
        result = discover_candidates(
            tags=["Natural Language Processing", "Machine Learning"],
            per_tag=10,
            min_delay=5.0,
            max_delay=10.0,
            session=session,
            sleep_fn=lambda sec: sleep_calls.append(sec),
        )
        self.assertEqual(len(result["candidates"]), 2)
        self.assertEqual(len(sleep_calls), 1)
        self.assertTrue(5.0 <= sleep_calls[0] <= 10.0)

        blocked_resp = MagicMock(status_code=429, text="rate limited")
        session.get.return_value = blocked_resp
        with self.assertRaises(ScholarBlockedError):
            discover_candidates(tags=["NLP"], session=session, sleep_fn=lambda _: None)


if __name__ == "__main__":
    unittest.main()
