# Releasing @paulweezydesign/add-auth

Run these checks from a clean checkout of the exact commit under review. Use a disposable test environment with JWT_SECRET and SESSION_SECRET set; never use production credentials.

1. Install the locked dependencies with `npm ci` and run `npm test -- --runInBand`. All suites must pass.
2. Run `npm audit --omit=dev` separately from the install audit. Stop on unresolved runtime findings; do not apply unrelated upgrades as part of release preparation.
3. Run `npm run build:clean`. Do not use files emitted by a failed TypeScript build.
4. Run `npm pack --dry-run`. Check the scoped name and version, main entry and declarations, compiled migration SQL, README, and MIT license. Source, tests, credentials, and development files must not be present.
5. Run `npm pack` locally, install the resulting tarball in a temporary consumer project, and verify the configured package entry loads with the documented environment. Local packing does not publish anything.
6. Stop if any check fails or any risk remains. Obtain explicit maintainer confirmation for the exact version and reviewed commit before publishing publicly. Only then may an authorized maintainer run `npm publish --access public` from that checkout.
