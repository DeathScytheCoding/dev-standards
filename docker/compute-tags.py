#!/usr/bin/env python3
"""Compute container tags from an approved candidate and the previous stable version."""

import argparse
import json
import re

VERSION = re.compile(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)")
CHANNEL = re.compile(r"[a-z][a-z0-9-]*")


def parse_version(value):
    """Parse a plain SemVer core without a v prefix, suffix or leading zeroes."""
    match = VERSION.fullmatch(value)
    if match is None:
        raise ValueError("version must be plain MAJOR.MINOR.PATCH")
    return tuple(int(part) for part in match.groups())


def compute_tags(candidate, previous, branch, channel="nightly", run_id=None):
    """Return immutable version tag, moving alias and actual image version."""
    if parse_version(candidate) <= parse_version(previous):
        raise ValueError("candidate must be strictly higher than the previous stable version")
    if CHANNEL.fullmatch(channel) is None or channel == "latest":
        raise ValueError("invalid or reserved prerelease channel")
    if branch == "main":
        version = candidate
        alias = "latest"
    elif branch == "development":
        if run_id is None or re.fullmatch(r"[1-9][0-9]*", run_id) is None:
            raise ValueError("development requires a positive, unique numeric CI run ID")
        version = f"{candidate}-{channel}.{run_id}"
        alias = channel
    else:
        raise ValueError("only main and development may publish images")
    tag = f"v{version}"
    if len(tag) > 128 or len(alias) > 128:
        raise ValueError("OCI tags must not exceed 128 characters")
    return {"version": version, "version_tag": tag, "alias": alias}


def main():
    """Parse explicit CI inputs and print JSON; refuse invalid publication metadata."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidate", required=True)
    parser.add_argument("--previous", required=True)
    parser.add_argument("--branch", required=True)
    parser.add_argument("--channel", default="nightly")
    parser.add_argument("--run-id")
    args = parser.parse_args()
    try:
        tags = compute_tags(args.candidate, args.previous, args.branch, args.channel, args.run_id)
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps(tags))


if __name__ == "__main__":
    main()
