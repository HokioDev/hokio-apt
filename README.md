# Hokio APT Repository

Official signed Debian repository for Hokio Agent on Ubuntu and Debian.
The repository contains release packages and public signing metadata only; the
Hokio application source remains private.

## Install

```bash
sudo install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://m-nader90.github.io/hokio-apt/hokio-archive-keyring.gpg \
  | sudo tee /etc/apt/keyrings/hokio-archive-keyring.gpg >/dev/null
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/hokio-archive-keyring.gpg] https://m-nader90.github.io/hokio-apt stable main" \
  | sudo tee /etc/apt/sources.list.d/hokio.list >/dev/null
sudo apt update
sudo apt install hokio
```

Run `hokio --version` and `hokio setup` to connect a local app. Use `hokio run` to start the connection.

The native package installs `/usr/bin/hokio`. The existing `hokio-agent` package, executable, device credentials and running services are managed separately. Installing the native package does not start a service. Upgrade an installed native package with `sudo apt install --only-upgrade hokio`.

## Supported architectures

- `amd64`
- `arm64`

Packages are generated from the verified release binaries published in
[`HokioDev/hokio-releases`](https://github.com/HokioDev/hokio-releases).

