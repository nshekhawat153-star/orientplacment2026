"use client";

// "Get the full kit by email": opens the page's form in a pop-up where the visitor is (owner rule, 27 Dec 2026), never scrolls to the hero.
import React, { useState } from "react";
import type { Industry } from "@/data/hiring";
import { FormDialog } from "@/components/FormDialog";
import { ToolForm } from "./ToolForm";

export function ToolFormModalLink({ tool, industry, children }: { tool: "salary" | "kit"; industry: Industry; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        href="#hp-form"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>
      {open && (
        <FormDialog label="Get the full kit by email" onClose={() => setOpen(false)}>
          <ToolForm tool={tool} industry={industry} formId="hp-form-modal" />
        </FormDialog>
      )}
    </>
  );
}
