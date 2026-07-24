import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Workspace } from "@/components/workspace";
import { demoProject, portfolioProjects } from "@/lib/demo-data";
import "@/app/globals.css";

const userEmail =
  document.querySelector<HTMLMetaElement>('meta[name="replication-grid-user"]')
    ?.content ?? "researcher@zuora.com";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Workspace
      initialProject={demoProject}
      portfolio={portfolioProjects}
      userEmail={userEmail}
    />
  </StrictMode>
);
