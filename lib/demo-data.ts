import type { ReplicationProject } from "@/lib/types";

export const demoProject: ReplicationProject = {
  id: "rgp_7f6a31d2",
  title: "Scaling Vision Transformers for Robust Clinical Image Classification",
  authors: "A. Chen, M. Iqbal, S. Torres et al.",
  venue: "NeurIPS 2025",
  year: 2025,
  field: "Machine learning benchmarks",
  repositoryUrl: "github.com/example/clinical-vit",
  confidenceScore: 82,
  reproducibilityScore: 76,
  status: "verified",
  updatedAt: "18 minutes ago",
  claims: [
    {
      id: "CLM-001",
      statement:
        "The proposed ViT-L model exceeds the strongest convolutional baseline by 4.7 percentage points on external-site AUROC.",
      section: "Results §4.2",
      importance: "primary",
      status: "reproduced",
      confidence: 96,
      evidence: [
        { id: "e1", kind: "table", label: "Table 2", locator: "p. 7" },
        { id: "e2", kind: "code", label: "evaluate.py", locator: "L88–143" },
        { id: "e3", kind: "dataset", label: "External cohort", locator: "v2.1" }
      ],
      finding: "Observed uplift: 4.5 pp (95% CI overlaps reported estimate)."
    },
    {
      id: "CLM-002",
      statement:
        "Performance remains stable when training data are reduced to 50% of the full cohort.",
      section: "Results §4.4",
      importance: "primary",
      status: "sensitive",
      confidence: 68,
      evidence: [
        { id: "e4", kind: "figure", label: "Figure 4b", locator: "p. 9" },
        { id: "e5", kind: "code", label: "ablation.py", locator: "L24–96" }
      ],
      finding: "Result reverses under patient-level rather than image-level sampling."
    },
    {
      id: "CLM-003",
      statement:
        "Calibration error is lower than all published baselines across every demographic subgroup.",
      section: "Discussion §5",
      importance: "primary",
      status: "contradicted",
      confidence: 91,
      evidence: [
        { id: "e6", kind: "table", label: "Supplement S6", locator: "p. 18" },
        { id: "e7", kind: "citation", label: "Patel et al.", locator: "Ref. 31" }
      ],
      finding: "Two age subgroups have higher calibration error than the cited baseline."
    },
    {
      id: "CLM-004",
      statement:
        "The released training configuration reconstructs the reported validation curve within expected stochastic variance.",
      section: "Methods §3.5",
      importance: "supporting",
      status: "partial",
      confidence: 79,
      evidence: [
        { id: "e8", kind: "code", label: "train.yaml", locator: "commit a42d8" },
        { id: "e9", kind: "figure", label: "Figure 2", locator: "p. 6" }
      ],
      finding: "Three seeds converge; one seed diverges after epoch 41."
    }
  ],
  pipeline: [
    {
      id: "ingest",
      label: "Artifact intake",
      detail: "Paper, repository, dataset manifest",
      status: "complete",
      duration: "1m 12s"
    },
    {
      id: "claims",
      label: "Claim extraction",
      detail: "18 claims · 41 evidence edges",
      status: "complete",
      duration: "2m 08s"
    },
    {
      id: "environment",
      label: "Environment reconstruction",
      detail: "Python 3.11 · CUDA 12.1 · lockfile repaired",
      status: "complete",
      duration: "4m 31s"
    },
    {
      id: "execution",
      label: "Original analysis",
      detail: "12/12 jobs completed in isolated runners",
      status: "complete",
      duration: "38m 22s"
    },
    {
      id: "independent",
      label: "Independent implementation",
      detail: "Primary metric rebuilt from specification",
      status: "complete",
      duration: "21m 05s"
    },
    {
      id: "sensitivity",
      label: "Sensitivity grid",
      detail: "28 assumption variants evaluated",
      status: "complete",
      duration: "46m 18s"
    },
    {
      id: "report",
      label: "Signed report",
      detail: "Manifest v1.3 · artifacts content-addressed",
      status: "complete",
      duration: "18s"
    }
  ]
};

export const portfolioProjects = [
  {
    id: demoProject.id,
    title: demoProject.title,
    field: "ML · Healthcare",
    score: 82,
    claims: 18,
    exceptions: 3,
    status: "Verified",
    updated: "18m"
  },
  {
    id: "rgp_1a92c0b7",
    title: "Protein language models learn remote homology",
    field: "Computational biology",
    score: 91,
    claims: 24,
    exceptions: 1,
    status: "Verified",
    updated: "2h"
  },
  {
    id: "rgp_b883ef91",
    title: "Synthetic controls for regional policy evaluation",
    field: "Quantitative social science",
    score: 64,
    claims: 13,
    exceptions: 5,
    status: "Review",
    updated: "1d"
  },
  {
    id: "rgp_c1800d24",
    title: "Benchmark leakage in code generation models",
    field: "ML · Evaluation",
    score: 0,
    claims: 21,
    exceptions: 0,
    status: "Running",
    updated: "now"
  }
] as const;

export const confidenceHistory = [
  { label: "May 06", value: 52 },
  { label: "May 13", value: 58 },
  { label: "May 20", value: 55 },
  { label: "May 27", value: 66 },
  { label: "Jun 03", value: 72 },
  { label: "Jun 10", value: 69 },
  { label: "Jun 17", value: 77 },
  { label: "Jun 24", value: 82 }
];
