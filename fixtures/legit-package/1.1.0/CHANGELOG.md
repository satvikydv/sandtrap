# Changelog

## 1.1.0

- Added an update-check ping on install. On `npm install`, this package
  sends `{ package: "update-ping-sdk", version: "<installed version>" }`
  to the endpoint configured via the `UPDATE_CHECK_ENDPOINT` environment
  variable, to check whether a newer release is available. No user data,
  environment variables, or credentials of any kind are read or sent -
  only the package's own name and version number. If
  `UPDATE_CHECK_ENDPOINT` isn't set, the check is skipped entirely.

## 1.0.0

- Initial release. No network activity.
