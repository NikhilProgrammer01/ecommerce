#!/usr/bin/env bash
# Create the GitHub labels PhoneShip uses. Needs the GitHub CLI (gh), signed in.
# Usage: bash scripts/phoneship/setup-labels.sh
set -euo pipefail
mk() { gh label create "$1" --color "$2" --description "$3" --force >/dev/null && echo "label: $1"; }
mk journey-change-approved 0E8A16 "Human approved a change to a locked journey, test or decision"
mk ready-for-proof         1D76DB "Run the Android emulator proof on this PR"
mk feature                 A2EEEF "New feature or screens"
mk bug                     D73A4A "Something is broken"
mk decision-change         FBCA04 "A past decision changes"
mk phoneship-nightly       B60205 "Nightly journey failure"
