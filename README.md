# Xe homelab

Use the following Hydaelyn user data for your node's architecture. Install only one bootstrap.

## AMD64

```yaml
version: 1
confexts:
  - url: https://files.xeiaso.net/hydaelyn/fleet/homelab/bootstrap/fleet-xe/amd64/fleet-xe-updates.raw
    sha256: "4e3ec0c8bf9b66b3fb78533613c8fa5fe3e4ac4e91a6765ae1b8355c6fb4c794"
```

## ARM64

```yaml
version: 1
confexts:
  - url: https://files.xeiaso.net/hydaelyn/fleet/homelab/bootstrap/fleet-xe/arm64/fleet-xe-updates.raw
    sha256: "35e64163fa9c191195d41c624341a186e20edb89b42d965f14335d7d688e5cd2"
```

## Publish a change

Edit `fleet.json` and push to `main`. The fleet grants Xe administrator access and enables automatic reboots.
The images are public. Keep passwords and private keys out of the configuration.

GitHub Actions uses Yeet v0.16.0 to build both images, check the bootstrap hashes and sign the update manifests.
It publishes to `s3://xedn/hydaelyn/fleet/homelab`. Nodes use the key in the bootstrap to verify updates.

Set the Actions secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` for this Tigris prefix.
Store the dedicated ASCII-armored GPG signing key in `FLEET_SIGNING_KEY`.
If you rotate this key, update the fingerprint in `yeetfile.js`, regenerate both hashes and enroll nodes again.
