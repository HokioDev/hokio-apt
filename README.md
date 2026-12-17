# Hokio APT Repository

Official signed Debian repository for Hokio Agent on Ubuntu and Debian.
The repository contains release packages and public signing metadata only; the
Hokio application source remains private.

## Install

For a new installation on amd64 or arm64, run the commands below. If you already installed Hokio through APT, keep your existing source and key.

```bash
(
  set -eu
  repo=https://apt.hokio.dev
  key=/etc/apt/keyrings/hokio-archive-keyring.gpg
  tmp=$(mktemp)
  trap 'rm -f "$tmp"' EXIT
  curl -fsSL "$repo/hokio-archive-keyring.gpg" -o "$tmp"
  echo "8fcdd2cc57e9967aa1e9e79e8213ce54cf1b54ade6c32f74888e55febe21f39c  $tmp" | sha256sum -c -
  sudo install -d -m 0755 /etc/apt/keyrings
  sudo install -m 0644 "$tmp" "$key"
  echo "deb [arch=$(dpkg --print-architecture) signed-by=$key] $repo stable main" \
    | sudo tee /etc/apt/sources.list.d/hokio.list >/dev/null
  sudo apt update
  sudo apt install hokio
  /usr/bin/hokio --version
)
```

Run `hokio --version` and `hokio setup` to connect a local app. Use `hokio run` to start the connection.

The native package installs `/usr/bin/hokio`. The existing `hokio-agent` package, executable, device credentials and running services are managed separately. Installing the native package does not start a service. Upgrade an installed native package with `sudo apt install --only-upgrade hokio`.

## Supported architectures

- `amd64`
- `arm64`

Packages are generated from the verified release binaries published in
[`HokioDev/hokio-releases`](https://github.com/HokioDev/hokio-releases).

