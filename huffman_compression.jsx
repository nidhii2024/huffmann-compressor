import { useState, useCallback } from "react";

// ─── Huffman Core ────────────────────────────────────────────────────────────

class HuffNode {
  constructor(char, freq, left = null, right = null) {
    this.char = char;
    this.freq = freq;
    this.left = left;
    this.right = right;
  }
}

function buildFreqMap(text) {
  const map = {};
  for (const ch of text) map[ch] = (map[ch] || 0) + 1;
  return map;
}

function buildTree(freqMap) {
  let heap = Object.entries(freqMap).map(([char, freq]) => new HuffNode(char, freq));
  heap.sort((a, b) => a.freq - b.freq);

  while (heap.length > 1) {
    const left = heap.shift();
    const right = heap.shift();
    const parent = new HuffNode(null, left.freq + right.freq, left, right);
    let i = 0;
    while (i < heap.length && heap[i].freq <= parent.freq) i++;
    heap.splice(i, 0, parent);
  }
  return heap[0];
}

function buildCodes(node, prefix = "", codes = {}) {
  if (!node) return codes;
  if (node.char !== null) { codes[node.char] = prefix || "0"; return codes; }
  buildCodes(node.left, prefix + "0", codes);
  buildCodes(node.right, prefix + "1", codes);
  return codes;
}

function compress(text) {
  if (!text) return { encoded: "", codes: {}, originalBits: 0, compressedBits: 0, ratio: 0, tree: null };
  const freqMap = buildFreqMap(text);
  const tree = buildTree(freqMap);
  const codes = buildCodes(tree);
  const encoded = text.split("").map(ch => codes[ch]).join("");
  const originalBits = text.length * 8;
  const compressedBits = encoded.length;
  const ratio = ((1 - compressedBits / originalBits) * 100).toFixed(1);
  return { encoded, codes, originalBits, compressedBits, ratio, tree, freqMap };
}

function decompress(encoded, tree) {
  if (!encoded || !tree) return "";
  let node = tree, result = "";
  for (const bit of encoded) {
    node = bit === "0" ? node.left : node.right;
    if (node.char !== null) { result += node.char; node = tree; }
  }
  return result;
}

// ─── Tree Visualizer ─────────────────────────────────────────────────────────

function TreeNode({ node, depth = 0 }) {
  if (!node) return null;
  const isLeaf = node.char !== null;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
      <div style={{
        padding: "4px 10px",
        borderRadius: isLeaf ? "6px" : "50%",
        background: isLeaf ? "var(--accent)" : "var(--node-bg)",
        color: isLeaf ? "#000" : "var(--fg)",
        fontSize: depth > 3 ? "9px" : "11px",
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 600,
        border: "1px solid var(--border)",
        whiteSpace: "nowrap",
        minWidth: isLeaf ? 36 : 30,
        textAlign: "center",
        boxShadow: isLeaf ? "0 0 8px var(--accent-glow)" : "none",
        transition: "all 0.2s",
      }}>
        {isLeaf ? `'${node.char === " " ? "⎵" : node.char}'` : node.freq}
      </div>
      {(node.left || node.right) && (
        <div style={{ display: "flex", gap: depth < 2 ? 24 : 12, marginTop: 2 }}>
          {node.left && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 1, height: 16, background: "var(--border)" }} />
              <TreeNode node={node.left} depth={depth + 1} />
            </div>
          )}
          {node.right && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 1, height: 16, background: "var(--border)" }} />
              <TreeNode node={node.right} depth={depth + 1} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

const SAMPLES = [
  { label: "abracadabra", value: "abracadabra" },
  { label: "hello world", value: "hello world" },
  { label: "mississippi", value: "mississippi" },
  { label: "banana", value: "banana" },
];

export default function HuffmanApp() {
  const [input, setInput] = useState("abracadabra");
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("codes");
  const [decoded, setDecoded] = useState("");
  const [decodeInput, setDecodeInput] = useState("");

  const run = useCallback(() => {
    const r = compress(input);
    setResult(r);
    setDecoded("");
    setDecodeInput(r.encoded);
    setTab("codes");
  }, [input]);

  const runDecode = useCallback(() => {
    if (!result) return;
    const d = decompress(decodeInput, result.tree);
    setDecoded(d);
  }, [decodeInput, result]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      color: "var(--fg)",
      fontFamily: "'IBM Plex Mono', monospace",
      padding: "32px 24px",
      maxWidth: 860,
      margin: "0 auto",
      "--bg": "#0a0e17",
      "--fg": "#c9d1e0",
      "--accent": "#00e5a0",
      "--accent-glow": "rgba(0,229,160,0.35)",
      "--accent2": "#ff6b6b",
      "--card": "#111827",
      "--border": "#1e2d40",
      "--node-bg": "#1a2535",
      "--muted": "#4a5568",
    }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: "var(--accent)", letterSpacing: -1 }}>
            HUFFMAN
          </span>
          <span style={{ fontSize: 13, color: "var(--muted)", letterSpacing: 4, textTransform: "uppercase" }}>
            Compression Engine
          </span>
        </div>
        <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 6, lineHeight: 1.6 }}>
          Lossless data compression using variable-length prefix codes.
        </p>
      </div>

      {/* Input Panel */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, padding: 20, marginBottom: 20 }}>
        <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 3, marginBottom: 10, textTransform: "uppercase" }}>
          Input Text
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          rows={3}
          style={{
            width: "100%", boxSizing: "border-box",
            background: "#070b12", border: "1px solid var(--border)", borderRadius: 6,
            color: "var(--fg)", fontFamily: "inherit", fontSize: 14, padding: "10px 12px",
            resize: "vertical", outline: "none",
          }}
          placeholder="Type something to compress…"
        />
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {SAMPLES.map(s => (
            <button key={s.label} onClick={() => setInput(s.value)} style={{
              background: "transparent", border: "1px solid var(--border)", borderRadius: 4,
              color: "var(--muted)", fontSize: 11, padding: "4px 10px", cursor: "pointer",
              fontFamily: "inherit",
            }}>
              {s.label}
            </button>
          ))}
          <button onClick={run} style={{
            marginLeft: "auto",
            background: "var(--accent)", border: "none", borderRadius: 6,
            color: "#000", fontSize: 12, fontWeight: 700, padding: "6px 20px", cursor: "pointer",
            fontFamily: "inherit", letterSpacing: 1,
            boxShadow: "0 0 16px var(--accent-glow)",
          }}>
            COMPRESS →
          </button>
        </div>
      </div>

      {result && (
        <>
          {/* Stats Row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
            {[
              { label: "Original", value: `${result.originalBits} bits`, sub: `${(result.originalBits / 8).toFixed(0)} bytes` },
              { label: "Compressed", value: `${result.compressedBits} bits`, sub: `${(result.compressedBits / 8).toFixed(1)} bytes` },
              { label: "Saved", value: `${result.ratio}%`, sub: "space reduction", accent: true },
              { label: "Unique chars", value: Object.keys(result.codes).length, sub: "symbols" },
            ].map(stat => (
              <div key={stat.label} style={{
                background: "var(--card)", border: `1px solid ${stat.accent ? "var(--accent)" : "var(--border)"}`,
                borderRadius: 8, padding: "14px 16px",
                boxShadow: stat.accent ? "0 0 20px var(--accent-glow)" : "none",
              }}>
                <div style={{ fontSize: 9, color: "var(--muted)", letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: stat.accent ? "var(--accent)" : "var(--fg)" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{stat.sub}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, marginBottom: 0, borderBottom: "1px solid var(--border)" }}>
            {[["codes", "Code Table"], ["encoded", "Encoded Bits"], ["tree", "Huffman Tree"], ["decode", "Decoder"]].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                background: "transparent", border: "none", borderBottom: tab === id ? "2px solid var(--accent)" : "2px solid transparent",
                color: tab === id ? "var(--accent)" : "var(--muted)", fontFamily: "inherit",
                fontSize: 11, padding: "8px 16px", cursor: "pointer", letterSpacing: 1, textTransform: "uppercase",
                marginBottom: -1,
              }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderTop: "none", borderRadius: "0 0 10px 10px", padding: 20 }}>

            {/* Code Table */}
            {tab === "codes" && (
              <div>
                <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 14, textTransform: "uppercase" }}>
                  Character → Huffman Code Mapping
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }}>
                  {Object.entries(result.codes)
                    .sort((a, b) => (result.freqMap[b[0]] || 0) - (result.freqMap[a[0]] || 0))
                    .map(([char, code]) => (
                      <div key={char} style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        background: "#070b12", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 12px",
                      }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ fontSize: 16, color: "var(--accent)", fontWeight: 700 }}>
                            {char === " " ? "⎵" : char}
                          </span>
                          <span style={{ fontSize: 9, color: "var(--muted)" }}>freq: {result.freqMap[char]}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                          <span style={{ fontSize: 12, letterSpacing: 2, color: "#7dd3fc" }}>{code}</span>
                          <span style={{ fontSize: 9, color: "var(--muted)" }}>{code.length} bit{code.length > 1 ? "s" : ""}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Encoded bits */}
            {tab === "encoded" && (
              <div>
                <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 14, textTransform: "uppercase" }}>
                  Binary Output
                </div>
                <div style={{
                  background: "#070b12", border: "1px solid var(--border)", borderRadius: 6,
                  padding: 14, fontSize: 12, lineHeight: 2, letterSpacing: 2,
                  wordBreak: "break-all", maxHeight: 200, overflowY: "auto",
                }}>
                  {result.encoded.split("").map((bit, i) => (
                    <span key={i} style={{ color: bit === "1" ? "var(--accent)" : "#4a5568" }}>{bit}</span>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 10 }}>
                  {result.encoded.length} bits total · {Math.ceil(result.encoded.length / 8)} bytes
                </div>
              </div>
            )}

            {/* Tree */}
            {tab === "tree" && (
              <div>
                <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 16, textTransform: "uppercase" }}>
                  Huffman Tree (leaf nodes show character)
                </div>
                <div style={{ overflowX: "auto", paddingBottom: 10 }}>
                  <TreeNode node={result.tree} />
                </div>
              </div>
            )}

            {/* Decoder */}
            {tab === "decode" && (
              <div>
                <div style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, marginBottom: 14, textTransform: "uppercase" }}>
                  Decode Binary String
                </div>
                <textarea
                  value={decodeInput}
                  onChange={e => setDecodeInput(e.target.value)}
                  rows={3}
                  style={{
                    width: "100%", boxSizing: "border-box",
                    background: "#070b12", border: "1px solid var(--border)", borderRadius: 6,
                    color: "#7dd3fc", fontFamily: "inherit", fontSize: 12, letterSpacing: 2,
                    padding: "10px 12px", resize: "vertical", outline: "none",
                  }}
                  placeholder="Paste binary string…"
                />
                <button onClick={runDecode} style={{
                  marginTop: 10, background: "transparent", border: "1px solid var(--accent)",
                  borderRadius: 6, color: "var(--accent)", fontFamily: "inherit",
                  fontSize: 11, padding: "6px 16px", cursor: "pointer", letterSpacing: 1,
                }}>
                  DECODE →
                </button>
                {decoded && (
                  <div style={{ marginTop: 16, background: "#070b12", border: "1px solid var(--border)", borderRadius: 6, padding: 14 }}>
                    <div style={{ fontSize: 9, color: "var(--muted)", letterSpacing: 3, marginBottom: 6, textTransform: "uppercase" }}>Decoded Output</div>
                    <div style={{ fontSize: 18, color: "var(--accent)", fontWeight: 600 }}>{decoded}</div>
                    <div style={{ fontSize: 11, color: decoded === input ? "#4ade80" : "var(--accent2)", marginTop: 8 }}>
                      {decoded === input ? "✓ Matches original input" : "⚠ Does not match original input"}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
