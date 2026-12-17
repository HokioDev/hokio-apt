#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "usage: $0 REPOSITORY_ROOT GPG_SIGNING_IDENTITY" >&2
  exit 2
fi

root=$(realpath "$1")
signing_identity=$2
dist="$root/dists/stable"

command -v apt-ftparchive >/dev/null
command -v dpkg-scanpackages >/dev/null
command -v gpg >/dev/null

for architecture in amd64 arm64; do
  binary_dir="$dist/main/binary-$architecture"
  install -d -m 0755 "$binary_dir"
  (
    cd "$root"
    dpkg-scanpackages --arch "$architecture" pool /dev/null
  ) >"$binary_dir/Packages"
  gzip -9n -c "$binary_dir/Packages" >"$binary_dir/Packages.gz"
  # Clients with a cached InRelease must be able to fetch the matching index.
  for bits in 256 512; do
    store="$binary_dir/by-hash/SHA$bits"
    install -d -m 0755 "$store"
    for index in "$binary_dir/Packages" "$binary_dir/Packages.gz"; do
      digest=$("sha${bits}sum" "$index" | cut -d' ' -f1)
      install -m 0644 "$index" "$store/$digest"
    done
  done
done

cat >"$root/.work-release.conf" <<'EOF'
APT::FTPArchive::Release::Origin "Hokio";
APT::FTPArchive::Release::Label "Hokio";
APT::FTPArchive::Release::Suite "stable";
APT::FTPArchive::Release::Codename "stable";
APT::FTPArchive::Release::Architectures "amd64 arm64";
APT::FTPArchive::Release::Components "main";
APT::FTPArchive::Release::Description "Official signed APT repository for Hokio Agent";
APT::FTPArchive::Release::Acquire-By-Hash "yes";
EOF

(
  cd "$root"
  apt-ftparchive -c .work-release.conf release dists/stable >dists/stable/Release
)
rm -f "$root/.work-release.conf"

gpg --batch --yes --local-user "$signing_identity" \
  --armor --detach-sign --output "$dist/Release.gpg" "$dist/Release"
gpg --batch --yes --local-user "$signing_identity" \
  --clearsign --output "$dist/InRelease" "$dist/Release"
gpg --batch --yes --export "$signing_identity" >"$root/hokio-archive-keyring.gpg"
gpg --batch --yes --armor --export "$signing_identity" >"$root/hokio-archive-keyring.asc"

gpgv --keyring "$root/hokio-archive-keyring.gpg" "$dist/Release.gpg" "$dist/Release"
echo "APT metadata generated and verified."

