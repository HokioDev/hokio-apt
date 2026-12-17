// Public APT files only. No client headers, credentials or query strings go upstream.
const paths = [
  /^\/(?:index\.html|hokio-archive-keyring\.(?:gpg|asc))?$/,
  /^\/dists\/stable\/(?:InRelease|Release(?:\.gpg)?)$/,
  /^\/dists\/stable\/main\/binary-(?:amd64|arm64)\/(?:Packages(?:\.gz)?|by-hash\/SHA(?:256|512)\/[a-f0-9]{64,128})$/,
  /^\/pool\/main\/h\/(hokio(?:-agent)?)\/\1_[a-zA-Z0-9.+~_-]+_(?:amd64|arm64)\.deb(?:\.sha256)?$/,
];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.pathname = url.pathname.replace(/%7e/ig, "~").replace(/%2b/ig, "+");
    if (url.hostname !== "apt.hokio.dev" || !paths.some(p => p.test(url.pathname))) {
      return new Response(null, {status: 404});
    }
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, {status: 405, headers: {Allow: "GET, HEAD"}});
    }
    if (url.protocol !== "https:") return Response.redirect("https://apt.hokio.dev" + url.pathname, 301);
    const file = url.pathname === "/" ? "/index.html" : url.pathname;
    const headers = new Headers();
    const range = request.headers.get("Range");
    if (range && /^bytes=\d+-\d*$/.test(range)) headers.set("Range", range);
    const upstream = await fetch("https://raw.githubusercontent.com/HokioDev/hokio-apt/main" + file, {
      method: request.method, redirect: "manual", headers
    });
    if (!upstream.ok) {
      return new Response(null, {
        status: [404, 416].includes(upstream.status) ? upstream.status : 502,
        headers: {"Cache-Control": "no-store"}
      });
    }
    const out = new Headers();
    for (const key of ["Content-Length", "Content-Range", "Accept-Ranges", "Content-Encoding", "Last-Modified", "ETag"]) {
      if (upstream.headers.has(key)) out.set(key, upstream.headers.get(key));
    }
    out.set("Content-Type", file === "/index.html" ? "text/html; charset=utf-8" : "application/octet-stream");
    out.set("Cache-Control", file.startsWith("/pool/") ? "public, max-age=86400, no-transform" : "no-cache, no-transform");
    out.set("X-Content-Type-Options", "nosniff");
    out.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
    return new Response(upstream.body, {status: upstream.status, headers: out});
  }
};
