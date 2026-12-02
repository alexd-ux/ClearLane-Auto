import type { Metadata } from "next";
import { DebugPanel } from "@/components/DebugPanel";
import { DetailsWizard } from "@/components/DetailsWizard";
import { Footer } from "@/components/Footer";
import { FormHeader } from "@/components/FormHeader";

export const metadata: Metadata = {
  title: "Your comparison: a few quick questions",
  description: "A few quick questions about your vehicle, coverage and driving help narrow down which auto insurance options to compare.",
  robots: { index: false },
};

export default function DetailsPage() {
  return (
    <>
      <FormHeader />
      <main id="main" className="wizard-page">
        <div className="container">
          <DetailsWizard />
        </div>
      </main>
      <Footer />
      <DebugPanel />
    </>
  );
}
