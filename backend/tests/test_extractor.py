"""Run from backend/:  python -m unittest discover tests"""

import json
import sys
import unittest
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

import extractor as ex  # noqa: E402


def default_date() -> str:
    return (ex.today_ist() + timedelta(days=2)).isoformat()


class RuleBasedTests(unittest.TestCase):
    def test_samples_keep_their_shop_names(self):
        for path in (BACKEND / "sample_visits").glob("*.json"):
            sample = json.loads(path.read_text(encoding="utf-8"))
            result = ex.rule_based_extract(sample["transcript"])
            for key in ("shop_name", "products_discussed", "order_summary", "promises", "next_steps"):
                self.assertEqual(result[key], sample[key])

    def test_pronoun_is_not_a_shop_name(self):
        result = ex.rule_based_extract("Gupta ji se mila, unki dukaan badi hai.")
        self.assertEqual(result["shop_name"], "Gupta General Store")

    def test_petiyan(self):
        result = ex.rule_based_extract("10 petiyan classic SKU chahiye.")
        self.assertEqual(result["products_discussed"], ["10 petiyan classic SKU"])

    def test_keywords_match_whole_words(self):
        self.assertEqual(ex.rule_based_extract("Gupta ji basically khush the.")["next_steps"], [])

    def test_aaj_is_only_due_today_when_it_is_a_deadline(self):
        today = ex.today_ist().isoformat()
        for text, expected in {
            "Aaj Gupta ji se mila, sab theek hai.": default_date(),
            "Aaj shaam tak clear kar denge.": today,
            "Aaj payment karenge.": today,
        }.items():
            self.assertEqual(ex.rule_based_extract(text)["follow_up_date"], expected, text)

    def test_visit_today_payment_tomorrow(self):
        result = ex.rule_based_extract("Aaj Gupta ji se mila, payment kal karenge.")
        self.assertEqual(result["promises"], ["Payment to be cleared tomorrow"])


class LiveModeTests(unittest.TestCase):
    def setUp(self):
        for name, value in {"OPENAI_API_KEY": "stub", "SARVAM_API_KEY": "stub", "STT_PROVIDER": ""}.items():
            p = patch.object(ex, name, value)
            p.start()
            self.addCleanup(p.stop)

    def stt(self, sarvam, whisper):
        with patch.object(ex, "_try_sarvam", return_value=sarvam), patch.object(
            ex, "_try_whisper", return_value=whisper
        ):
            return ex.transcribe(b"audio", "a.webm")

    def test_failure_raises_instead_of_inventing_a_visit(self):
        with self.assertRaises(ex.TranscriptionError):
            self.stt(None, None)

    def test_fallback_silence_and_order(self):
        self.assertEqual(self.stt(None, "whisper"), "whisper")
        self.assertEqual(self.stt("", None), "")
        self.assertEqual(self.stt("sarvam", "whisper"), "sarvam")
        with patch.object(ex, "STT_PROVIDER", "openai"):
            self.assertEqual(self.stt("sarvam", "whisper"), "whisper")
        with patch.object(ex, "STT_PROVIDER", "mock"):
            self.assertEqual(self.stt(None, None), ex.MOCK_TRANSCRIPT)

    def test_impossible_llm_date_is_replaced(self):
        result = ex._coerce({"follow_up_date": "2026-02-31"}, "Gupta ji")
        self.assertEqual(result["follow_up_date"], default_date())


if __name__ == "__main__":
    unittest.main()
