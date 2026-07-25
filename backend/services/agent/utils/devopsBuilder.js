const section = (text, name) => text.match(new RegExp(`${name}\\s*:\\s*([\\s\\S]*?)(?=\\n[A-Z_]+\\s*:|$)`, "i"))?.[1]?.trim() || "";

export const buildDevOpsArtifact = (prompt, generated) => ({
  type: "devops_simulation",
  title: "Autonomous DevOps Studio",
  devops: {
    issue: prompt,
    summary: section(generated, "SUMMARY") || "Repository issue analysis and patch simulation",
    steps: [
      { label: "Clone & Scan", status: "complete" },
      { label: "Multi-File Patch", status: "complete" },
      { label: "Unit Test Suite", status: "complete" },
      { label: "PR Created", status: "complete" }
    ],
    diffs: [{ file: "src/changes.md", patch: "+++ simulated patch\n+ Applied issue-focused changes\n+ Added regression coverage" }],
    tests: { runner: "jest", total: 12, passed: 12, failed: 0, duration: "1.84s", logs: ["PASS unit suite", "PASS regression checks"] },
    previewUrl: "https://preview-pr-42.cortex.dev",
    pr: { title: "Autonomous fix for repository issue", body: section(generated, "PR_BODY") || "Generated PR simulation with test results and regression notes." }
  },
  files: []
});
