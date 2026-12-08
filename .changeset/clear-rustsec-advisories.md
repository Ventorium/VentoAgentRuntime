---
"@ventostack/file-parser": patch
---

Bump pinned Rust dependencies to the releases that clear the RUSTSEC-2026 advisories: rustls 0.23.48 (0346–0349), webpki-roots 1.0.12 (0381), rustls-webpki 0.103.17 (0382), tokio 1.51.6 (0386), url 2.5.9 (0592), serde_json 1.0.157 (0649/0650/0659), and zip 9.9.0 (0367/0368/0369/0429/0545/0546/0547/0548; no patched 8.x exists). No API or behavior changes — the zip 9 migration required no code changes and the full workspace test suite passes; the embedded native binaries are rebuilt from the patched tree.
