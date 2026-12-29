# Container publishing profile

Use only when the user explicitly wants a Docker/OCI image published to a registry. Local Docker
development alone does not enable this profile. The profile works with Markdown or Jira planning
and Scrum or Kanban; it overrides their base branch, merge targets and release timing, not their
scope approval, tests, coding, commit or security rules.

## 1. Setup and opt-in

Ask the user for their preferred registry (GHCR, Docker Hub, or another OCI-compatible registry),
full image repository and public/private visibility, prerelease channel name (default `nightly`,
alternatives `edge`, `beta`, `rc`), build context/Dockerfile, platforms, version source and CI
provider if not GitHub Actions. Confirm package access, authentication and expected registry costs
before publishing. The channel is both the mutable development image tag and the SemVer prerelease
identifier unless the user specifies a different valid mapping. Use one lowercase identifier
matching `[a-z][a-z0-9-]*`, not the reserved stable alias `latest` or a version/SHA tag.
Do not publish a public image unless the user approved that visibility.

Copy this workflow, CONFIG.template.yml (filled as CONFIG.yml), CI.template.yml (as the
project's actual adapted workflow) and compute-tags.py (as `scripts/container-tags.py` or an
equivalent path) into the project. Configure the actual Dockerfile, .dockerignore, image namespace,
version extractor, platforms and existing tests. The CI template intentionally requires project
scripts (including a read-version.sh <git-ref> adapter that reads a plain SemVer from the exact Git ref);
implement and test them for the actual registry, version source and application before
enabling publishing. No placeholder or fake success is allowed.

Create/protect two long-lived branches: `main` (stable) and `development` (integration).
For an existing project, audit existing branches, tags, versions, releases and registry digests.
Create development from the agreed stable base if absent; if one already exists, preserve and
reconcile its work, never overwrite/reset it. Require PRs, merge commits, review and successful
checks on both branches. Only `development` in the same repository may be promoted to main.
Use a required PR check for that source restriction if native branch protection cannot express it.
Prevent force pushes, direct pushes and branch deletion; agents open PRs and the user merges.
Apply the shared merged-branch cleanup policy: integration PR heads (sprint/delivery) are disposable,
but `development` must never be deleted after promotion to `main`. Verify that cleanup cannot remove
either persistent branch before enabling it; for the scoped fallback allow `development` as the
integration target, not main. Record the verified mechanism in project decisions.
On initial setup the bootstrap commit/creation of branches is not a release. Keep publishing off
until approval, protections, version/history and registry credentials are verified. Existing
automation must not publish an accidental image during migration or branch creation.

In CI, grant least privilege and use protected secrets. GHCR normally uses the ephemeral
GITHUB_TOKEN with contents: read and packages: write only in the publishing job; other registries
use a scoped publisher credential or workload identity stored in the CI secret store. Grant no
broader access just to work around a denied operation. No credentials in repository files, Docker
build arguments, layers, logs or artifacts. Pin third-party Actions to reviewed commit SHAs;
use trusted build runners and do not give PR builds publisher credentials or run untrusted code
with pull_request_target. Document any required manual package linking/permissions.
Use repository variables and/or protected environments to gate publishing until user approval.

References:
- https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency
- https://docs.docker.com/build/ci/github-actions/manage-tags-labels/

Apply the shared CI efficiency policy (`docs/CI.md` in the project): use the same local and
CI checks before pushing, PR validation only on integration/promotion PRs, cancel outdated
PR validation (never the separate publication queue), configure project-specific dependency/
BuildKit caches and keep required platform checks. Consider skipping heavy PR checks only for
verified non-runtime docs changes; always validate promotion source, version and dev-head
evidence where required. Never skip the approved development prerelease publication or main
version gate based on path filters. Reuse verified artifacts within the publication run where
feasible rather than rebuilding the same image twice.

## 2. Branching and delivery

| Branch | From | Merge destination | Merge owner |
| --- | --- | --- | --- |
| main | — | — | user via promotion PR only (except initial bootstrap) |
| development | agreed stable base | main via promotion PR | user |
| sprint/NN-summary or delivery/NN-summary | development | development via integration PR | user |
| type/title (or type/JIRA-KEY-title) | sprint/delivery branch | sprint/delivery branch, local squash merge | agent |

Start a sprint/batch from latest development, not main. Follow the existing approval, issue
tracking, test and evidence workflow. Compare the branch against development for review and
version history, not main. Before opening an integration PR, validate the candidate version,
Docker build, project test suite, security/format/lint rules and a container smoke test. Record
platforms tested and any limitations. For a passed review, open a nightly integration PR into
development, with the desired channel wording and candidate version. The user approves/merges it;
do not push directly to development or main. Every subsequent merge to development triggers an
automatic prerelease build and publication; no manual release command is required in the happy path.

Multiple reviewed integration deliveries may accumulate on development before promotion. Keep
main stable. Fixes/hotfixes follow the same development-first route; no direct stable edits.
Before promotion inspect the complete main...development diff and confirm no unapproved or
unverified work is included. If dev is ahead with unwanted work, defer promotion or resolve scope
with the user in a new development PR; do not bypass development with a task branch to main.
Use a merge commit for development -> main so its tested source commit is preserved in history.
When main contains only promotion merge commits and no unique file changes, development need not
be merged back merely to copy the stable merge commit. If there are genuine differences, reconcile
them through an approved development delivery; never reset or force-push. Any such integration
merge also follows the prerelease build rules.

## 3. Versions and tags

The project stores a plain SemVer candidate (MAJOR.MINOR.PATCH) in its existing version source.
The last stable version is the version on main; audit existing published Git/registry history
before enabling the workflow. When preparing the first development integration after a stable
release, bump the candidate for release-worthy work using the shared SemVer rules,
including pre-1.0 conventions. Compute from the complete set of intended changes since the last
stable release, not from each night's tag. For development deliveries with no user-facing change,
keep the candidate unchanged (including when it equals the stable version). Never bump for
docs-only or other internal-only work just to build a nightly.
Raise the candidate if accumulated feature/breaking work requires a higher bump; require approval
for breaking scope or an altered stable target.

Advance the candidate in the reviewed development delivery, not by a CI bot committing to main.
During ordinary nightly delivery prep update the candidate and accumulate user-facing changes in
an Unreleased changelog section; do not apply the default sprint stable-release step. No release
is created yet. Use the CI run ID (unique numeric ID per publishing repository) for
the prerelease version, not the date alone. The provided stateless compute-tags.py validates the
candidate is a valid plain SemVer not lower than the last stable. Equal on main returns
publish=false and no tags. Equal on development derives the next patch base for its prerelease
image only (for example 1.3.0 -> v1.3.1-nightly.12345); the repository version remains 1.3.0.
A higher candidate derives its usual prerelease or stable tags; a lower or invalid version fails.
If adapting to another CI system, use its unique monotonically allocated build ID.

Example: last stable `1.3.0`, candidate `1.4.0`, default channel and CI run ID 12345.

| Merge destination | Immutable version tag | Moving alias | GitHub/Jira stable release |
| --- | --- | --- | --- |
| development | v1.4.0-nightly.12345 | nightly | no |
| main, version increased | v1.4.0 | latest | yes, after verified publication |
| main, version unchanged | none | untouched | no |

For a custom `edge` channel: `v1.4.0-edge.12345` and `edge`; stable stays `v1.4.0` and `latest`.
Never point latest at a prerelease. A later change to channel wording requires user agreement;
do not remove the old tag automatically. Label images with actual OCI source/revision/version
metadata; if the app exposes its version, propagate the computed prerelease version at build time
where supported instead of pretending the candidate is a published stable version.

A merge to main publishes a stable image only when the version strictly increases according to
SemVer. For an unchanged version, skip image build, registry authentication, push, alias movement
and release creation. Documentation and other internal-only changes do not force a version bump.
Reject invalid/decreasing versions and require an appropriate bump for release-worthy changes.
A nightly merge can reuse the same candidate base, but a new CI run receives a new prerelease ID.
A retry of the same CI run uses the same immutable tag; reconcile its digest and recorded revision,
do not overwrite it. The stable version tag must be unique even across retries; fail if a tag
belongs to different source. The Git stable tag and registry stable version tag use the same v-prefixed
version. Do not create a stable Git tag or GitHub release on development.

## 4. CI contract

Install real CI at setup, and verify it with a read-only/isolated build before enabling registry
writes. The CI template is a starting point, not a universal project build pipeline. Adapt and test
its project-specific check/publish scripts and version extraction. No direct release commits from CI.

- PRs to development and main: check source branch rules, candidate version, tests, Docker build
  and container smoke tests; never push images. A main promotion PR must originate from the
  same repository's development branch, have a verified successful prerelease artifact for the
  exact approved development head, and show the stable changelog/target version for release-worthy work; unchanged versions are
valid for internal-only promotions, with no stable release. Fail closed on missing evidence.
- Push/merge to development: build the actual merged SHA, check the version against the stable
  baseline observed for this build, then publish the unique prerelease version tag and configured
  moving channel tag. Do not publish latest. Verify both resolve to the successful digest.
- Push/merge to main: take the reviewed candidate version from the merged tree, compare to the
  prior main commit's version using the tag helper before any build or registry step. Equal: record
  a successful no-release skip, do not build or publish and leave latest intact. Lower/invalid:
  fail. Greater: build the actual stable merge SHA, publish its immutable tag and latest, and
  verify registry contents/digests. General CI checks can still run on unchanged merges.
- Use a branch-specific serialized publication queue that does not cancel valid builds or silently
  drop pending publications. GitHub Actions queue: max with cancel-in-progress: false is one option.
  CI run scheduling order is not guaranteed; before moving aliases, check the remote protected
  branch still points to the build SHA on development. On main, verify the source merge SHA is
  an ancestor of current main and its version equals the current main version; a later docs-only
  merge with the same version must not suppress the pending release. Older runs may publish
  their immutable version but never overwrite a newer version/channel alias. Reconcile a skipped or failed alias from the most recent
  approved successful build; never move it to unverified content. Report queue overflow or
  interrupted publications for retry, do not silently lose a stable build.
- Push the immutable version tag first, verify the returned registry digest and metadata, then
  update the moving alias to that exact digest, without rebuilding. Verify the alias points to it.
  Use the registry's supported tag-existence/revision lookup; distinguish not-found from access or
  network errors. If a version tag already exists with the expected source/digest, reuse it;
  if mismatched or unverifiable, stop (never overwrite). Use the registry's immutable-tag
  protection where available for version tags, allowing only the approved moving aliases to change.
- Keep source SHA, image name, version tag, alias, digest, run ID, platforms, check output and
  registry verification as CI evidence. On build failure, do not move the alias or mark released.
  On partial push/verification failure, record the precise state and retry only the missing
  operation; never invent a digest or silently overwrite or delete versions. No secret output.

## 5. Stable promotion and release management

When the user wants a stable/latest release, propose the exact set of integrated changes and
stable version; verify the latest approved development SHA has passed its prerelease publication
and all release gates. On a normal delivery PR to development, prepare the stable version file
(if it must change), final CHANGELOG.md section and pending release evidence. That merge also gets a
prerelease build. Keep the changelog's stable section pending until promotion; do not claim a
release date or publish release notes before it actually ships. Freeze development at the approved
head while reviewing the promotion; if a new merge changes that head, require re-review/reapproval.

Open a promotion PR development -> main with the candidate version, nightly digest/CI run,
complete scope, changelog and checks. The user personally merges. A version increase triggers the stable image build, version
tag and latest; the unchanged version path has no stable build or release. It is not released
just because the PR merged. Record internal-only promotions as no release; do not create a
changelog release section, Git tag, GitHub release or Jira version for such a merge. Reconcile
previous incomplete stable releases separately using their original version-increasing merge SHA.
After successful registry verification, find the exact main promotion merge SHA and reconcile
the matching annotated stable Git tag and GitHub release as in the shared post-merge rules.
Publish neither until the required stable container tag/alias and digest are confirmed (or a
documented older release whose immutable tag was verified and whose alias was safely superseded).
Never tag a development commit as stable, and never move an existing Git tag.
If release operations fail, leave status pending and record the exact missing step in HANDOFF.md.
For Jira projects, assign the intended stable Fix Version and mark it Released only after the stable
registry image and matching GitHub release are confirmed. Nightly builds are evidence, not Jira
stable releases. For Markdown projects maintain dated evidence, not a false stable changelog/tag.
At the next session start read CI and registry evidence and reconcile incomplete operations,
even if a matching Git tag already exists. No agent should manually publish from a task branch
or create a duplicate release as a workaround for failed CI.

## 6. Planning integration and verification

For this profile, Done means an approved issue is merged into development, verified, and its
prerelease image CI passes; this allows multiple sprint deliveries before a stable release.
Do not confuse this with a released production feature. Keep unresolved checks in Verify and failed
container publication unresolved until verified. Record approved scope, PR, nightly version/digest
and planned stable version in the selected planning backend/evidence. Retrospectives, issue tracker
transition rules, release scope and approval gates remain intact. In Markdown mode, leave the
pre-merge review in Verify/Ready to merge, reconcile CI and merge evidence at next session start,
then record Done and completed points in the next approved development delivery branch's planning
commit. Do not commit directly to development to update the board. Use only verified completed
points for container-profile sprint capacity. Jira version status is independent
of issue Done and follows section 5. For stable promotion, add the PR, merge SHA, stable image digest,
registry/GitHub release URLs and Jira version ID (if enabled) to dated evidence.

Before declaring the profile configured, validate build commands, tag helper, workflow syntax,
permissions, PR source restriction, version checks and no-publish PR path. Use an authorized isolated
registry/pilot to validate a development merge produces only its unique channel image and alias,
a version-increasing main promotion produces only its bumped stable tag and latest, an unchanged
main merge skips all image steps, a decreasing version fails, retries cannot overwrite versions,
and a failed/test-only run does not move an alias. Where live registry credentials or CI are missing,
report the profile as not live-tested and keep publishing disabled. Never imply a publish succeeded
unless the registry confirms the expected digest.
