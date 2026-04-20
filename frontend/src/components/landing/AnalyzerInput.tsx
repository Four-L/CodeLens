// components/landing/AnalyzerInput.tsx
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Upload, Code2, ArrowRight, FileCode2, Loader2 } from "lucide-react";

const SAMPLE_CODE = `function calculateTotal(items) {
  let total = 0;
  for (var i = 0; i < items.length; i++) {
    if (items[i].price != null) {
      total = total + items[i].price * items[i].qty;
    }
  }
  return total;
}

// TODO: handle discounts
class CartManager {
  constructor() { this.items = []; }
  addItem(item) { this.items.push(item); }
  removeItem(id) {
    this.items = this.items.filter(i => i.id != id);
  }
}`;

type Tab = "github" | "upload" | "paste";

interface AnalyzePayload {
  code?: string;
  filename?: string;
  file?: File;
}

interface Props {
  onAnalyze: (source: "paste" | "upload", payload: AnalyzePayload) => void;
  error: string | null;
}

export function AnalyzerInput({ onAnalyze, error }: Props) {
  const [tab, setTab]           = useState<Tab>("paste");
  const [repo, setRepo]         = useState("");
  const [code, setCode]         = useState(SAMPLE_CODE);
  const [file, setFile]         = useState<File | null>(null);
  const [dragActive, setDrag]   = useState(false);
  const fileRef                 = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: "github" as Tab, label: "GitHub Repo", icon: Github },
    { id: "upload" as Tab, label: "Upload File", icon: Upload },
    { id: "paste"  as Tab, label: "Paste Code",  icon: Code2 },
  ];

  return (
    <section id="analyzer" className="relative px-6 pb-24">
      <div className="relative mx-auto max-w-5xl">
        <div className="absolute inset-x-12 -top-8 h-40 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.3), transparent 70%)" }} />

        <motion.div
          initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }}
          className="relative glass rounded-2xl overflow-hidden"
        >
          {/* Window chrome */}
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3 bg-white/[0.02]">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-400/70" />
              <span className="h-3 w-3 rounded-full bg-amber-400/70" />
              <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
            </div>
            <div className="ml-3 flex items-center gap-2 text-xs text-muted font-mono">
              <FileCode2 className="h-3.5 w-3.5" /> codelens.app/analyze
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 px-4 pt-4 border-b border-white/[0.05]">
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button key={id} onClick={() => setTab(id)}
                  className={`relative flex items-center gap-2 px-4 py-2.5 text-sm rounded-t-lg transition-colors ${active ? "text-white" : "text-muted hover:text-white"}`}>
                  <Icon className="h-4 w-4" /> {label}
                  {active && (
                    <motion.div layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-cyan-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-6 min-h-[340px]">
            <AnimatePresence mode="wait">
              {tab === "github" && (
                <motion.div key="github"
                  initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.2}}
                  className="space-y-4">
                  <label className="text-sm text-muted">Repository URL</label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 flex-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 focus-within:border-violet-500/50 transition-colors">
                      <Github className="h-4 w-4 text-muted shrink-0" />
                      <input value={repo} onChange={e=>setRepo(e.target.value)}
                        placeholder="https://github.com/your-org/your-repo"
                        className="flex-1 bg-transparent outline-none text-sm font-mono h-11 placeholder:text-muted" />
                    </div>
                    <button onClick={() => onAnalyze("paste", { code: `# repo: ${repo}`, filename: "repo.py" })}
                      className="flex items-center gap-2 px-4 h-11 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap">
                      Analyze <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {["react/react","vercel/next.js","vuejs/core"].map(r => (
                      <button key={r} onClick={() => setRepo(`https://github.com/${r}`)}
                        className="text-xs text-muted hover:text-white border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] rounded-lg px-3 py-2 font-mono text-left transition-colors">
                        {r}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {tab === "upload" && (
                <motion.div key="upload"
                  initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.2}}
                  className="space-y-4">
                  <div
                    onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)}
                    onDrop={e=>{e.preventDefault();setDrag(false);const f=e.dataTransfer.files[0];if(f)setFile(f);}}
                    onClick={()=>fileRef.current?.click()}
                    className={`cursor-pointer rounded-xl border-2 border-dashed transition-all p-12 text-center ${dragActive?"border-violet-500 bg-violet-500/5":"border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04] hover:border-violet-500/30"}`}>
                    <input ref={fileRef} type="file" className="hidden"
                      accept=".py,.js,.ts,.tsx,.jsx,.java,.go,.rs,.rb,.cpp,.c"
                      onChange={e=>e.target.files?.[0]&&setFile(e.target.files[0])} />
                    <div className="mx-auto h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center mb-4">
                      <Upload className="h-5 w-5 text-white" />
                    </div>
                    <div className="text-white font-medium">{file?file.name:"Drop file or click to upload"}</div>
                    <div className="text-xs text-muted mt-1">.py .js .ts .tsx .jsx .go .rs .java</div>
                  </div>
                  <button onClick={() => file && onAnalyze("upload", { file })}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white font-medium hover:opacity-90 transition-opacity">
                    Upload & Analyze <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}

              {tab === "paste" && (
                <motion.div key="paste"
                  initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.2}}
                  className="space-y-4">
                  <div className="rounded-xl border border-white/[0.08] bg-[oklch(0.1_0.02_270)] overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 text-xs text-muted bg-white/[0.02]">
                      <span className="font-mono">snippet.py</span>
                      <span>{code.split("\n").length} lines</span>
                    </div>
                    <div className="flex max-h-[260px] overflow-auto">
                      <div className="select-none py-3 pl-3 pr-3 text-right text-xs text-muted/50 font-mono leading-6 border-r border-white/[0.05] shrink-0">
                        {code.split("\n").map((_,i)=><div key={i}>{i+1}</div>)}
                      </div>
                      <textarea value={code} onChange={e=>setCode(e.target.value)}
                        spellCheck={false}
                        className="flex-1 bg-transparent text-sm font-mono leading-6 py-3 px-3 outline-none resize-none text-white/85 min-h-[240px]" />
                    </div>
                  </div>
                  <button onClick={() => onAnalyze("paste", { code, filename: "snippet.py" })}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white font-medium hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(139,92,246,0.35)]">
                    Analyze Code <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <motion.p initial={{opacity:0}} animate={{opacity:1}}
                className="mt-3 text-xs text-red-400 text-center">
                {error}
              </motion.p>
            )}
          </div>
        </motion.div>

        {/* Trust badges */}
        <div className="mt-10 text-center">
          <p className="text-xs uppercase tracking-widest text-muted/60 mb-4">Trusted by engineering teams at</p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-50">
            {["Vercel","Linear","Stripe","Figma","Notion","Datadog"].map(b=>(
              <span key={b} className="font-display text-lg font-semibold text-muted">{b}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LoadingOverlay({ step }: { step: string }) {
  const steps = [
    "Parsing AST tree…",
    "Computing cyclomatic complexity…",
    "Calculating maintainability index…",
    "Detecting code duplication…",
    "Scanning for code smells…",
    "Running AI analysis…",
    "Generating report…",
  ];
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md">
      <div className="text-center">
        <div className="relative mx-auto h-20 w-20 mb-6">
          <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
          <div className="absolute inset-3 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.5)]">
            <Loader2 className="h-6 w-6 text-white animate-pulse" />
          </div>
        </div>
        <h3 className="font-display text-2xl font-semibold">Analyzing your code…</h3>
        <p className="mt-2 text-sm text-muted">Running checks across complexity, duplication, and security.</p>
        <div className="mt-6 flex flex-col gap-2 max-w-sm mx-auto text-xs text-muted text-left">
          {steps.map((s, i) => (
            <motion.div key={s} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:0.3+i*0.4}}
              className="flex items-center gap-2">
              <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${step===s?"bg-violet-400 animate-pulse":"bg-emerald-400"}`} />
              <span className={step===s?"text-white":undefined}>{s}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
