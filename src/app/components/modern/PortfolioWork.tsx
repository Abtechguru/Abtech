import { Helmet } from "react-helmet-async";
import { GithubPortfolio } from "./GithubPortfolio";
import { useData } from "../../contexts/DataContext";
import { caseStudies, github, type CaseStudy } from "./work";
import "./portfolio.css";

export function CaseStudyCover({ study }: { study: CaseStudy }) {
  const Icon = study.icon;

  return (
    <div className={`ab-case-cover ab-case-cover--${study.slug}`} aria-hidden="true">
      <div className="ab-case-cover-mark"><Icon size={38} strokeWidth={1.4} /></div>
      <ol>{study.steps.map((step) => <li key={step}>{step}</li>)}</ol>
    </div>
  );
}

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <article className="ab-card">
      <CaseStudyCover study={study} />
      <div className="ab-card-body">
        <p className="ab-label">{study.category}</p>
        <h3>{study.title}</h3>
        <p>{study.description}</p>
        <div className="ab-links">
          <a href={`/work/${study.slug}`}>Read case study<span className="sr-only"> for {study.title}</span></a>
        </div>
      </div>
    </article>
  );
}

export function PortfolioWork({ path }: { path: string }) {
  const { profileData } = useData();
  const initials = profileData.fullName.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("");
  const slug = path.replace(/^\/work\/?/, "").replace(/\/$/, "");
  const study = caseStudies.find((item) => item.slug === slug);
  const title = study?.title ?? (slug ? "Project not found" : "Work");
  const description = study?.description ?? "Selected software projects and technical case studies by Lateef Abiodun.";

  return (
    <div className="ab-portfolio">
      <Helmet>
        <title>{title} | {profileData.fullName}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={`${title} | ${profileData.fullName}`} />
        <meta property="og:description" content={description} />
        {slug && !study && <meta name="robots" content="noindex" />}
      </Helmet>
      <a className="ab-skip" href="#main">Skip to content</a>
      <header className="ab-header">
        <div className="ab-wrap ab-header-inner ab-work-header">
          <a className="ab-brand" href="/"><span aria-hidden="true">{initials}</span>{profileData.fullName}</a>
          <nav aria-label="Portfolio"><a href="/work" aria-current={!slug ? "page" : undefined}>Work</a><a href="/teaching">Teaching</a></nav>
          <a className="ab-button ab-outline" href="/#contact">Get in touch</a>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {study ? (
          <>
            <section className="ab-hero">
              <div className="ab-wrap ab-study-hero">
                <div>
                  <a className="ab-text-link" href="/work">All work</a>
                  <p className="ab-label">{study.category}</p>
                  <h1>{study.title}</h1>
                  <p className="ab-intro">{study.description}</p>
                  <div className="ab-actions">
                    <a className="ab-button ab-primary" href={`${github}/${study.repository}`}>View source code</a>
                    {study.liveUrl && <a className="ab-button ab-outline" href={study.liveUrl}>Open live project</a>}
                  </div>
                </div>
                <CaseStudyCover study={study} />
              </div>
            </section>
            <div className="ab-wrap ab-section ab-study-body">
              <aside aria-label="Project technologies">
                <h2>Technology</h2>
                <ul className="ab-tags">{study.tech.map((tool) => <li key={tool}>{tool}</li>)}</ul>
              </aside>
              <article>
                <section><h2>The problem</h2><p>{study.problem}</p></section>
                <section><h2>How it works</h2><p>{study.approach}</p></section>
                <section><h2>What the project delivers</h2><p>{study.result}</p></section>
              </article>
            </div>
          </>
        ) : (
          <section className="ab-section ab-wrap ab-work-index">
            <h1>{slug ? "Project not found" : "Selected work"}</h1>
            {slug ? <p>Explore the available case studies below.</p> : <p>Explore the problems, engineering decisions and source code behind my projects.</p>}
            <div className="ab-grid">{caseStudies.map((item) => <CaseStudyCard key={item.slug} study={item} />)}</div>
            {!slug && <GithubPortfolio />}
          </section>
        )}
      </main>
      <footer className="ab-footer">
        <div className="ab-wrap"><span>© {new Date().getFullYear()} {profileData.fullName}</span><a href="/#contact">Contact</a></div>
      </footer>
    </div>
  );
}
