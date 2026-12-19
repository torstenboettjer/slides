import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import Talk from "virtual:deck";
import { MDXProvider } from "@mdx-js/react";
import { Chart } from "./components/Chart";
import { Diagram } from "./components/Diagram";
import { DeckImage } from "./components/DeckImage";

type SlideProps = {
  title?: string;
  notes?: string;
  layout?: "default" | "center";
  children?: React.ReactNode;
};

class DeckErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <pre style={{ color: "#fca5a5", background: "#111", padding: 24, margin: 0 }}>
          {this.state.error.stack ?? this.state.error.message}
        </pre>
      );
    }
    return this.props.children;
  }
}

const Slide: React.FC<SlideProps> = ({ title, layout = "default", children }) => (
  <section className={`slide slide--${layout}`}>
    {title && <header className="slide__header"><h2>{title}</h2></header>}
    <div className="slide__body">{children}</div>
  </section>
);

const Split: React.FC<{ ratio?: "50/50" | "60/40" | "40/60"; children?: React.ReactNode }> = ({
  ratio = "50/50",
  children,
}) => <div className={`split split--${ratio.replace("/", "-")}`}>{children}</div>;

const Callout: React.FC<{
  title?: string;
  tone?: "neutral" | "accent" | "warn";
  children?: React.ReactNode;
}> = ({ title, tone = "neutral", children }) => (
  <aside className={`callout callout--${tone}`}>
    {title && <strong>{title}</strong>}
    <div>{children}</div>
  </aside>
);

const Code: React.FC<{ lang: string; title?: string; children?: React.ReactNode }> = ({
  lang,
  title,
  children,
}) => (
  <div className="code-block" data-lang={lang}>
    {title && <div className="code-block__title">{title}</div>}
    {children}
  </div>
);

const mdxComponents = {
  Slide,
  Split,
  Callout,
  Diagram,
  Code,
  Chart,
  img: DeckImage,
};

function Deck() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const slides = document.querySelectorAll<HTMLElement>(".slide");
      if (!slides.length) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => Math.min(i + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const slides = document.querySelectorAll<HTMLElement>(".slide");
    slides.forEach((el, i) => {
      el.dataset.active = i === index ? "true" : "false";
    });
  }, [index]);

  return (
    <main className="deck" data-slide-index={index}>
      <MDXProvider components={mdxComponents}>
        <Talk />
      </MDXProvider>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <DeckErrorBoundary>
      <Deck />
    </DeckErrorBoundary>
  </React.StrictMode>
);
