# Xe homelab

Use the following Hydaelyn user data for your node's architecture. Install only one bootstrap.

## AMD64

```yaml
version: 1
confexts:
  - url: https://files.xeiaso.net/hydaelyn/fleet/homelab/bootstrap/fleet-xe/amd64/fleet-xe-updates.raw
    sha256: "6b9c657f51cf386b99bae1cc7cb3a438bafe39c9562a4ce16c74dc6e19dae514"
```

## ARM64

```yaml
version: 1
confexts:
  - url: https://files.xeiaso.net/hydaelyn/fleet/homelab/bootstrap/fleet-xe/arm64/fleet-xe-updates.raw
    sha256: "7d9448753def3e17a650a9a53556c93421d5e1f5de1ee5c66f52464804b9a83e"
```

## Publish a change

Edit `fleet.json` and push to `main`. The fleet grants Xe administrator access and enables automatic reboots.
The images are public. Keep passwords and private keys out of the configuration.

GitHub Actions uses Yeet v0.16.0 to build both images, check the bootstrap hashes and sign the update manifests.
It publishes to `s3://xedn/hydaelyn/fleet/homelab`. Nodes use the key in the bootstrap to verify updates.

Set the Actions secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` for this Tigris prefix.
Store the dedicated ASCII-armored GPG signing key in `FLEET_SIGNING_KEY`.
If you rotate this key, update the fingerprint in `yeetfile.js`, regenerate both hashes and enroll nodes again.
