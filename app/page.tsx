import GlowBackground from "@/components/landing/GlowBackground";
import Navigation from "@/components/landing/Navigation";
import Hero from "@/components/landing/Hero";
import ProofRow from "@/components/landing/ProofRow";
import FeatureGrid from "@/components/landing/FeatureGrid";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";

export default function Page() {
  return (
    <div className="landing-dark min-h-screen bg-[#050508] text-white antialiased overflow-x-hidden">
      <GlowBackground />
      <Navigation />
      <main>
        <Hero />
        <ProofRow />
        <FeatureGrid />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
