import { BottomCta } from "@/components/landing/BottomCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ProofBand } from "@/components/landing/ProofBand";
import { ResultPreview } from "@/components/landing/ResultPreview";
import { Container } from "@/components/layout/Container";
import { gangneungCafeDesign } from "@/lib/samples/gangneung-cafe";

export default function Home() {
  return (
    <main>
      <Container className="space-y-16 py-8">
        <Hero />
        <ProofBand />
        <HowItWorks />
        <ResultPreview design={gangneungCafeDesign} />
        <BottomCta />
      </Container>
    </main>
  );
}
