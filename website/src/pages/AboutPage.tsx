import { Badge, Card, CardContent } from "../components/ui/primitives";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-ink">About this series</h1>
        <p className="mt-2 text-sm leading-relaxed text-slatey">
          Flask Foundations is a free, open learning ecosystem for building production-shaped web applications
          with Python. Everything here — the books, the labs, the tutorials, the training kit, the reference
          app, and this portal — is released under free licenses: <strong>MIT</strong> for code and{" "}
          <strong>CC BY-SA 4.0</strong> for written and visual material.
        </p>
      </header>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">About the author</h2>
          <p className="text-sm leading-relaxed text-slatey">
            <strong>Sean Wong</strong> is an Enterprise Architect, AI-Native Full-Stack Developer, and
            ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI
            engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes
            environments. Through training in Singapore and regulated industries, he helps engineers and
            technical leaders move from experimental AI pilots to resilient production systems.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">The Four-Question Framework</h2>
          <p className="text-sm leading-relaxed text-slatey">
            Every chapter, tutorial, and lab answers four questions about each concept: <strong>What</strong> is
            it in one plain sentence; <strong>Why</strong> does it exist; <strong>When</strong> do you reach for
            it (and when not); and <strong>How</strong> does it work in code you can run. The portal's rigor
            toggle mirrors the book's badges — <Badge>Applied</Badge> <Badge variant="info">Analytical</Badge>{" "}
            <Badge variant="warn">Deep-Dive</Badge> — and remembers your preference.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">Licensing & attribution</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slatey">
            <li>Repository LICENSE file: MIT — covers app/, website/, scripts/ and all source code.</li>
            <li>Documents, diagrams, cartoons and slides: CC BY-SA 4.0, attributed to the Flask Foundations series.</li>
            <li>Third-party packages: inventoried with SPDX identifiers in THIRD_PARTY_NOTICES.md.</li>
            <li>Per-asset media attribution: website/public/content/attributions.json.</li>
            <li>Every named user, task, and metric is fictional sample data; figures marked “illustrative sample data” are teaching magnitudes, not research statistics.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
