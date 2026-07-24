"use client";

import { FormEvent, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { confidenceHistory } from "@/lib/demo-data";
import type { Claim, ReplicationProject } from "@/lib/types";

type Tab = "overview" | "claims" | "pipeline" | "report";
type PortfolioItem = {
  id: string;
  title: string;
  field: string;
  score: number;
  claims: number;
  exceptions: number;
  status: string;
  updated: string;
};

const nav = [
  { id: "overview" as const, label: "Overview", icon: "grid" as const },
  { id: "claims" as const, label: "Claims", icon: "claim" as const },
  { id: "pipeline" as const, label: "Runs", icon: "flask" as const },
  { id: "report" as const, label: "Reports", icon: "report" as const }
];

const claimStatusLabel: Record<Claim["status"], string> = {
  reproduced: "Reproduced",
  partial: "Partial",
  sensitive: "Sensitive",
  contradicted: "Contradicted",
  pending: "Pending"
};

export function Workspace({
  initialProject,
  portfolio,
  userEmail
}: {
  initialProject: ReplicationProject;
  portfolio: readonly PortfolioItem[];
  userEmail: string;
}): React.ReactElement {
  const [tab, setTab] = useState<Tab>("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(initialProject.claims[0].id);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const initials = userEmail.split("@")[0].slice(0, 2).toUpperCase();

  const visiblePortfolio = useMemo(
    () =>
      portfolio.filter((item) =>
        item.title.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [portfolio, query]
  );

  function chooseTab(next: Tab): void {
    setTab(next);
    setNotice(null);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => chooseTab("overview")}>
          <span className="brand-mark"><Icon name="branch" /></span>
          <span>Replication Grid</span>
        </button>
        <button className="new-analysis" onClick={() => setModalOpen(true)}>
          <Icon name="plus" />
          New analysis
        </button>
        <nav className="main-nav" aria-label="Primary navigation">
          <p className="nav-kicker">Workspace</p>
          {nav.map((item) => (
            <button
              key={item.id}
              className={tab === item.id ? "active" : ""}
              onClick={() => chooseTab(item.id)}
            >
              <Icon name={item.icon} />
              {item.label}
              {item.id === "claims" && <span className="nav-count">18</span>}
            </button>
          ))}
        </nav>
        <div className="side-rule" />
        <div className="context-label">Active paper</div>
        <button className="active-paper" onClick={() => chooseTab("overview")}>
          <span className="paper-glyph"><Icon name="paper" /></span>
          <span>
            <strong>Clinical ViT</strong>
            <small>NeurIPS 2025</small>
          </span>
          <Icon name="chevron" />
        </button>
        <div className="sidebar-spacer" />
        <button className="settings"><Icon name="settings" /> Settings</button>
        <div className="profile">
          <span className="avatar">{initials}</span>
          <span><strong>{userEmail.split("@")[0]}</strong><small>{userEmail}</small></span>
          <Icon name="chevron" />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand"><Icon name="branch" /> Replication Grid</div>
          <label className="search">
            <Icon name="search" />
            <input
              aria-label="Search projects"
              placeholder="Search papers, claims, or artifacts..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Icon name="bell" /><span className="notification-dot" /></button>
            <span className="system-state"><i /> Systems operational</span>
          </div>
        </header>

        <div className="content">
          {notice && (
            <div className="notice"><Icon name="check" />{notice}<button onClick={() => setNotice(null)}><Icon name="close" /></button></div>
          )}
          {tab === "overview" && (
            <Overview
              project={initialProject}
              portfolio={visiblePortfolio}
              onOpenClaims={() => chooseTab("claims")}
              onOpenPipeline={() => chooseTab("pipeline")}
              onOpenReport={() => chooseTab("report")}
              onNew={() => setModalOpen(true)}
            />
          )}
          {tab === "claims" && (
            <Claims
              claims={initialProject.claims}
              selectedId={selectedClaim}
              onSelect={setSelectedClaim}
            />
          )}
          {tab === "pipeline" && (
            <Pipeline
              project={initialProject}
              onRun={() =>
                setNotice("Run request staged for an isolated, network-restricted worker.")
              }
            />
          )}
          {tab === "report" && (
            <Report
              project={initialProject}
              onVerify={() =>
                setNotice("Manifest signature verified against report version 1.3.")
              }
            />
          )}
        </div>
      </main>

      {modalOpen && (
        <IntakeModal
          onClose={() => setModalOpen(false)}
          onComplete={() => {
            setModalOpen(false);
            setNotice("Project intake validated. Connect DATABASE_URL to persist it.");
          }}
        />
      )}
    </div>
  );
}

function Overview({
  project,
  portfolio,
  onOpenClaims,
  onOpenPipeline,
  onOpenReport,
  onNew
}: {
  project: ReplicationProject;
  portfolio: readonly PortfolioItem[];
  onOpenClaims: () => void;
  onOpenPipeline: () => void;
  onOpenReport: () => void;
  onNew: () => void;
}): React.ReactElement {
  const reproduced = project.claims.filter((claim) => claim.status === "reproduced").length;
  const exceptions = project.claims.filter((claim) =>
    ["sensitive", "contradicted"].includes(claim.status)
  ).length;
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Scientific assurance workspace</p>
          <h1>Good morning, researcher.</h1>
          <p>Here’s the state of your replication portfolio.</p>
        </div>
        <button className="primary-button" onClick={onNew}><Icon name="plus" /> Analyze a paper</button>
      </section>

      <section className="metric-grid">
        <Metric icon="paper" label="Papers in grid" value="12" delta="+3 this month" tone="blue" />
        <Metric icon="claim" label="Claims mapped" value="286" delta="94% evidence-linked" tone="violet" />
        <Metric icon="check" label="Reproduced" value="74%" delta="↑ 6.2% from last cycle" tone="green" />
        <Metric icon="alert" label="Needs review" value="19" delta="5 high-priority" tone="amber" />
      </section>

      <section className="two-column">
        <article className="card confidence-card">
          <header className="card-header">
            <div><h2>Portfolio confidence</h2><p>Weighted reproducibility score</p></div>
            <select aria-label="Confidence period" defaultValue="8w"><option value="8w">Last 8 weeks</option></select>
          </header>
          <div className="chart-summary"><strong>78.4</strong><span><Icon name="arrow" /> 12.6%</span><small>vs. previous period</small></div>
          <ConfidenceChart />
        </article>

        <article className="card run-card">
          <header className="card-header">
            <div><h2>Active replication</h2><p>Latest pipeline activity</p></div>
            <button className="text-button" onClick={onOpenPipeline}>View run <Icon name="arrow" /></button>
          </header>
          <div className="active-run-title">
            <span className="paper-glyph large"><Icon name="paper" /></span>
            <div><h3>{project.title}</h3><p>{project.venue} · {project.authors}</p></div>
          </div>
          <div className="progress-label"><span>Pipeline progress</span><strong>7 of 7 stages</strong></div>
          <div className="segmented-progress">
            {project.pipeline.map((stage) => <i key={stage.id} className={stage.status} />)}
          </div>
          <div className="run-footer">
            <span className="status-chip verified"><Icon name="check" /> Report ready</span>
            <span>Completed 18m ago</span>
            <button onClick={onOpenReport}>Open report <Icon name="arrow" /></button>
          </div>
        </article>
      </section>

      <section className="card project-table-card">
        <header className="card-header">
          <div><h2>Replication portfolio</h2><p>Recent papers and confidence signals</p></div>
          <button className="text-button">View all <Icon name="arrow" /></button>
        </header>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Paper</th><th>Field</th><th>Confidence</th><th>Claims</th><th>Exceptions</th><th>Status</th><th>Updated</th></tr></thead>
            <tbody>
              {portfolio.map((item) => (
                <tr key={item.id}>
                  <td><button className="paper-link" onClick={item.id === project.id ? onOpenClaims : undefined}><span className="doc-dot"><Icon name="paper" /></span><span><strong>{item.title}</strong><small>{item.id}</small></span></button></td>
                  <td><span className="field-chip">{item.field}</span></td>
                  <td>{item.score ? <ScoreRing value={item.score} /> : <span className="muted">—</span>}</td>
                  <td>{item.claims}</td>
                  <td><span className={item.exceptions > 3 ? "exception high" : "exception"}>{item.exceptions}</span></td>
                  <td><span className={`status-chip ${item.status.toLowerCase()}`}>{item.status === "Running" && <i />}{item.status === "Verified" && <Icon name="check" />}{item.status}</span></td>
                  <td className="muted">{item.updated}</td>
                </tr>
              ))}
              {portfolio.length === 0 && <tr><td colSpan={7} className="empty-row">No matching papers.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="signal-grid">
        <button className="signal-card" onClick={onOpenClaims}><span className="signal-icon amber"><Icon name="alert" /></span><span><strong>{exceptions} claim exceptions</strong><small>Require scientific review</small></span><Icon name="chevron" /></button>
        <button className="signal-card" onClick={onOpenClaims}><span className="signal-icon green"><Icon name="check" /></span><span><strong>{reproduced} claims reproduced</strong><small>Within stated tolerance</small></span><Icon name="chevron" /></button>
        <button className="signal-card" onClick={onOpenPipeline}><span className="signal-icon blue"><Icon name="flask" /></span><span><strong>28 sensitivity runs</strong><small>Across 6 assumption families</small></span><Icon name="chevron" /></button>
      </section>
    </>
  );
}

function Metric({ icon, label, value, delta, tone }: { icon: "paper" | "claim" | "check" | "alert"; label: string; value: string; delta: string; tone: string }): React.ReactElement {
  return <article className="metric-card"><span className={`metric-icon ${tone}`}><Icon name={icon} /></span><div><p>{label}</p><strong>{value}</strong><small>{delta}</small></div></article>;
}

function ConfidenceChart(): React.ReactElement {
  const points = confidenceHistory.map((entry, index) => `${18 + index * 62},${150 - entry.value * 1.25}`).join(" ");
  return (
    <div className="chart" aria-label="Confidence increased from 52 to 82 over eight weeks">
      <svg viewBox="0 0 470 180" role="img">
        <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#635bff" stopOpacity=".22" /><stop offset="1" stopColor="#635bff" stopOpacity="0" /></linearGradient></defs>
        {[35, 75, 115, 155].map((y) => <line key={y} x1="10" y1={y} x2="460" y2={y} className="gridline" />)}
        <polygon points={`18,160 ${points} 452,160`} fill="url(#area)" />
        <polyline points={points} className="chart-line" />
        {confidenceHistory.map((entry, index) => <circle key={entry.label} cx={18 + index * 62} cy={150 - entry.value * 1.25} r={index === 7 ? 5 : 3} className="chart-point" />)}
      </svg>
      <div className="chart-labels">{confidenceHistory.filter((_, index) => index % 2 === 0).map((entry) => <span key={entry.label}>{entry.label}</span>)}</div>
    </div>
  );
}

function ScoreRing({ value }: { value: number }): React.ReactElement {
  return <span className="score-ring" style={{ "--score": `${value * 3.6}deg` } as React.CSSProperties}><span>{value}</span></span>;
}

function Claims({ claims, selectedId, onSelect }: { claims: Claim[]; selectedId: string; onSelect: (id: string) => void }): React.ReactElement {
  const selected = claims.find((claim) => claim.id === selectedId) ?? claims[0];
  return (
    <>
      <section className="page-heading compact"><div><p className="eyebrow">Claim graph</p><h1>Claims & evidence</h1><p>Every scientific assertion traced to the artifact that supports it.</p></div><button className="secondary-button"><Icon name="branch" /> Export graph</button></section>
      <section className="claims-layout">
        <article className="card claim-list">
          <header className="claim-list-header"><strong>{claims.length} critical claims</strong><span>Sorted by importance</span></header>
          {claims.map((claim) => (
            <button key={claim.id} className={selected.id === claim.id ? "claim-row selected" : "claim-row"} onClick={() => onSelect(claim.id)}>
              <span className={`claim-state ${claim.status}`}><Icon name={claim.status === "reproduced" ? "check" : claim.status === "contradicted" ? "alert" : "flask"} /></span>
              <span><small>{claim.id} · {claim.section}</small><strong>{claim.statement}</strong><em className={`status-text ${claim.status}`}>{claimStatusLabel[claim.status]}</em></span>
              <Icon name="chevron" />
            </button>
          ))}
        </article>
        <article className="card claim-detail">
          <div className="detail-topline"><span className={`status-chip ${selected.status}`}>{claimStatusLabel[selected.status]}</span><span>{selected.confidence}% confidence</span></div>
          <p className="detail-id">{selected.id} · {selected.importance} claim</p>
          <h2>{selected.statement}</h2>
          <div className="finding"><span><Icon name="spark" /></span><div><strong>Replication finding</strong><p>{selected.finding}</p></div></div>
          <h3>Evidence chain</h3>
          <div className="evidence-list">
            {selected.evidence.map((evidence, index) => (
              <div className="evidence-item" key={evidence.id}>
                <span className="evidence-line">{index < selected.evidence.length - 1 && <i />}</span>
                <span className="evidence-icon"><Icon name={evidence.kind === "dataset" ? "database" : evidence.kind} /></span>
                <span><strong>{evidence.label}</strong><small>{evidence.kind} · {evidence.locator}</small></span>
                <button aria-label={`Open ${evidence.label}`}><Icon name="arrow" /></button>
              </div>
            ))}
          </div>
          <div className="claim-meta"><div><span>Source section</span><strong>{selected.section}</strong></div><div><span>Evidence links</span><strong>{selected.evidence.length}</strong></div><div><span>Confidence</span><strong>{selected.confidence}%</strong></div></div>
        </article>
      </section>
    </>
  );
}

function Pipeline({ project, onRun }: { project: ReplicationProject; onRun: () => void }): React.ReactElement {
  return (
    <>
      <section className="page-heading compact"><div><p className="eyebrow">Reproducibility pipeline</p><h1>Execution run</h1><p>Immutable stages from source artifacts to signed report.</p></div><button className="primary-button" onClick={onRun}><Icon name="flask" /> Start sensitivity run</button></section>
      <div className="run-banner"><div><span className="status-chip verified"><Icon name="check" /> Completed</span><h2>{project.title}</h2><p>Run rg-run-2025-0617-0042 · isolated worker pool · no egress</p></div><div className="run-stats"><span><strong>1h 53m</strong><small>wall time</small></span><span><strong>42.8</strong><small>compute credits</small></span><span><strong>100%</strong><small>artifacts hashed</small></span></div></div>
      <section className="pipeline-list">
        {project.pipeline.map((stage, index) => (
          <article className="card pipeline-stage" key={stage.id}>
            <div className="stage-number"><span>{stage.status === "complete" ? <Icon name="check" /> : index + 1}</span>{index < project.pipeline.length - 1 && <i />}</div>
            <div className="stage-copy"><div><h3>{stage.label}</h3><span className={`status-text ${stage.status}`}>{stage.status}</span></div><p>{stage.detail}</p></div>
            <div className="stage-duration"><Icon name="clock" />{stage.duration}</div>
            <button aria-label={`View ${stage.label}`}><Icon name="chevron" /></button>
          </article>
        ))}
      </section>
      <div className="security-note"><Icon name="shield" /><div><strong>Execution boundary</strong><p>Research code is dispatched only to ephemeral, network-restricted workers with read-only base images, bounded CPU, memory, and wall time. The application container never executes submitted code.</p></div></div>
    </>
  );
}

function Report({ project, onVerify }: { project: ReplicationProject; onVerify: () => void }): React.ReactElement {
  const rows = [
    ["Primary claims reproduced", "9 / 12", "Three claims require interpretation"],
    ["Original code executed", "Yes", "12 of 12 jobs completed"],
    ["Independent implementation", "Partial", "Primary AUROC path reconstructed"],
    ["Sensitivity robustness", "71%", "8 of 28 variants outside tolerance"],
    ["Text–artifact consistency", "2 flags", "Table 6 and Discussion §5"],
    ["Environment captured", "Yes", "OCI digest + SBOM attached"]
  ];
  return (
    <>
      <section className="page-heading compact"><div><p className="eyebrow">Signed replication package</p><h1>Replication report</h1><p>Versioned findings with content-addressed evidence.</p></div><div className="heading-actions"><button className="secondary-button" onClick={onVerify}><Icon name="shield" /> Verify signature</button><button className="primary-button"><Icon name="upload" /> Download PDF</button></div></section>
      <section className="report-grid">
        <article className="card report-paper">
          <div className="report-masthead"><div className="report-logo"><Icon name="branch" /></div><div><strong>REPLICATION GRID</strong><span>Scientific claim assurance</span></div><span className="report-version">REPORT v1.3</span></div>
          <div className="report-title"><p>Replication assessment</p><h2>{project.title}</h2><span>{project.authors} · {project.venue}</span></div>
          <div className="verdict"><ScoreRing value={project.confidenceScore} /><div><p>Overall confidence</p><h3>Substantially reproducible</h3><span>Core performance result reproduced. Calibration and reduced-data claims need qualification.</span></div></div>
          <h3 className="section-title">Assurance summary</h3>
          <div className="report-rows">{rows.map(([label, value, note]) => <div key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></div>)}</div>
          <div className="report-callout"><Icon name="alert" /><div><strong>Material exception</strong><p>The demographic calibration statement overgeneralizes the supplementary results. Proposed wording and supporting calculations are included in finding F-003.</p></div></div>
        </article>
        <aside className="report-aside">
          <article className="card manifest-card"><div className="manifest-head"><span><Icon name="shield" /></span><div><strong>Signature valid</strong><small>HMAC-SHA256 · v1.3</small></div></div><dl><div><dt>Report ID</dt><dd>rgr_91a02ce8</dd></div><div><dt>Generated</dt><dd>Jun 17, 2025 · 14:42 UTC</dd></div><div><dt>Artifact digest</dt><dd>sha256:9f42…d881</dd></div><div><dt>Evidence objects</dt><dd>64</dd></div></dl><button onClick={onVerify}>Verify manifest <Icon name="arrow" /></button></article>
          <article className="card reviewer-card"><h3>Reviewer queue</h3><p>Three findings require a subject-matter decision before publication.</p><div><span className="avatar small">JL</span><span className="avatar small overlap">RK</span><span>2 assigned reviewers</span></div><button>Open review workspace</button></article>
          <article className="card versions-card"><h3>Version history</h3>{["v1.3 · Current", "v1.2 · Sensitivity added", "v1.1 · Code rerun", "v1.0 · Initial extraction"].map((version, index) => <div key={version}><i className={index === 0 ? "current" : ""} /><span><strong>{version}</strong><small>{index === 0 ? "18 minutes ago" : `${index + 1} days ago`}</small></span></div>)}</article>
        </aside>
      </section>
    </>
  );
}

function IntakeModal({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }): React.ReactElement {
  const [step, setStep] = useState<"form" | "validating">("form");
  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setStep("validating");
    window.setTimeout(onComplete, 900);
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="intake-title">
        <button className="modal-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <div className="modal-icon"><Icon name="paper" /></div>
        <p className="eyebrow">New replication project</p>
        <h2 id="intake-title">Add a paper to the grid</h2>
        <p>Start with an approved paper source and a public repository. Artifacts are validated before any analysis begins.</p>
        <form onSubmit={submit}>
          <label>Paper title<input name="title" required minLength={5} maxLength={240} placeholder="e.g. Benchmark leakage in code generation models" /></label>
          <label>Paper URL<input name="paperUrl" required type="url" placeholder="https://arxiv.org/abs/..." /></label>
          <label>Code repository<input name="repositoryUrl" required type="url" placeholder="https://github.com/org/repository" /></label>
          <label>Research field<select name="field" defaultValue="machine-learning"><option value="machine-learning">Machine-learning benchmarks</option><option value="computational-biology">Computational biology</option><option value="genomics">Genomics</option><option value="epidemiology">Epidemiological modeling</option><option value="quantitative-social-science">Quantitative social science</option></select></label>
          <div className="modal-security"><Icon name="shield" /> Sources are allowlisted. Submitted code is never executed in the app container.</div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={step === "validating"}>{step === "validating" ? "Validating sources…" : <>Create analysis <Icon name="arrow" /></>}</button></div>
        </form>
      </section>
    </div>
  );
}
