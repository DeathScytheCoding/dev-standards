"""Validate container version tags, isolation of channels, and invalid inputs."""

import importlib.util
from pathlib import Path
import unittest

SPEC = importlib.util.spec_from_file_location(
    "container_tags", Path(__file__).resolve().parents[1] / "docker" / "compute-tags.py"
)
TAGS = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(TAGS)


class TagTests(unittest.TestCase):
    """Exercise deterministic tag derivation and rejection of unsafe releases."""

    def test_stable(self):
        self.assertEqual(
            TAGS.compute_tags("1.4.0", "1.3.0", "main"),
            {"publish": True, "version": "1.4.0", "version_tag": "v1.4.0", "alias": "latest"},
        )

    def test_unchanged_stable_skips_publication(self):
        self.assertEqual(
            TAGS.compute_tags("1.3.0", "1.3.0", "main"),
            {"publish": False, "version": "1.3.0", "version_tag": None, "alias": None},
        )

    def test_unchanged_development_still_publishes_nightly(self):
        tags = TAGS.compute_tags("1.3.0", "1.3.0", "development", "edge", "123")
        self.assertTrue(tags["publish"])
        self.assertEqual(tags["version_tag"], "v1.3.1-edge.123")
        self.assertEqual(tags["alias"], "edge")

    def test_numeric_version_comparison(self):
        self.assertTrue(TAGS.compute_tags("1.10.0", "1.9.0", "main")["publish"])
        with self.assertRaises(ValueError):
            TAGS.compute_tags("1.9.0", "1.10.0", "development", run_id="1")

    def test_nightly(self):
        self.assertEqual(
            TAGS.compute_tags("1.4.0", "1.3.0", "development", run_id="12345"),
            {"publish": True, "version": "1.4.0-nightly.12345",
             "version_tag": "v1.4.0-nightly.12345", "alias": "nightly"},
        )

    def test_custom_channel(self):
        tags = TAGS.compute_tags("0.2.0", "0.1.0", "development", "edge", "1")
        self.assertEqual(tags["version_tag"], "v0.2.0-edge.1")
        self.assertEqual(tags["alias"], "edge")

    def test_unique_and_retry(self):
        first = TAGS.compute_tags("1.4.0", "1.3.0", "development", run_id="123")
        self.assertEqual(first, TAGS.compute_tags("1.4.0", "1.3.0", "development", run_id="123"))
        self.assertNotEqual(first["version_tag"], TAGS.compute_tags(
            "1.4.0", "1.3.0", "development", run_id="124"
        )["version_tag"])

    def test_bad_version(self):
        for candidate in ("1.2.9", "01.4.0", "v1.4.0", "1.4.0-beta.1", "1.4"):
            with self.subTest(candidate=candidate), self.assertRaises(ValueError):
                TAGS.compute_tags(candidate, "1.3.0", "main")

    def test_bad_channel(self):
        for channel in ("latest", "Nightly", "nightly.1", "", "1", "x" * 129):
            with self.subTest(channel=channel), self.assertRaises(ValueError):
                TAGS.compute_tags("1.4.0", "1.3.0", "development", channel, "123")

    def test_bad_run(self):
        for run in (None, "0", "01", "-2", "two"):
            with self.subTest(run=run), self.assertRaises(ValueError):
                TAGS.compute_tags("1.4.0", "1.3.0", "development", run_id=run)

    def test_reject_other_branches(self):
        with self.assertRaises(ValueError):
            TAGS.compute_tags("1.4.0", "1.3.0", "feat/test")


if __name__ == "__main__":
    unittest.main()
