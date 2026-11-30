import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Binary, Code2, GraduationCap, Layers3, MapPin, Sigma } from "lucide-react";
import { useData, type Project } from "../../contexts/DataContext";
import { PortfolioContact } from "./PortfolioContact";
import "./portfolio.css";

const github = "https://github.com/Abtechguru";

const publicProjects = [
  {
    title: "Nigeria Cultural Explorer",
    category: "Cultural education",
    description: "An interactive web project for exploring Nigerian culture through video.",
    repository: "9ja_ai",
    liveUrl: "https://9ja-ai.vercel.app",
    icon: Binary,
  },
  {
    title: "Mentor–Mentee",
    category: "Web application",
    description: "A mentorship app for sharing assignments between mentors and mentees.",
    repository: "Mentor-mentee",
    liveUrl: "https://abtechclass.vercel.app",
    icon: GraduationCap,
  },
  {
    title: "Scientific Calculator",
    category: "Education tool",
    description: "A responsive calculator for arithmetic, trigonometry, logarithms, powers and roots.",
    repository: "Abtech-Scientific-Calculator",
    liveUrl: "https://abtech-scientific-calculator.vercel.app",
    icon: Sigma,
  },
];

const navigation = [
  { href: "#projects", label: "Work" },
  { href: "#services", label: "Expertise" },
  { href: "#about", label: "About" },
  { href: "#teaching", label: "Teaching" },
];

function ProjectCard({ project }: { project: Project }) {
  const { incrementProjectView } = useData();
  const media = project.media.filter(({ url }) => url && !url.startsWith("blob:"));
  const cover = media.find(({ type }) => type !== "video")?.url || project.logo;
  const features = project.features.filter(Boolean);
  return (
    <article className="ab-card">
      <div className="ab-card-art">
        <Code2 aria-hidden="true" />
        {cover && !cover.startsWith("blob:") && (
          <img src={cover} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />
        )}
      </div>
      <div className="ab-card-body">
        {project.category && <p className="ab-label">{project.category}</p>}
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.tech.length > 0 && (
          <ul className="ab-tags" aria-label="Technologies">
            {project.tech.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        )}
        {(features.length > 0 || media.length > 0) && (
          <details className="ab-details" onToggle={(event) => {
            if (event.currentTarget.open) void incrementProjectView(project.id);
          }}>
            <summary>Project details</summary>
            {features.length > 0 && <ul>{features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>}
            {media.map((file) => (
              file.type === "video"
                ? <video key={file.id} src={file.url} controls preload="none" aria-label={file.name} />
                : <a key={file.id} href={file.url} target="_blank" rel="noreferrer">{file.name || "View image"}</a>
            ))}
          </details>
        )}
        <div className="ab-links">
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" onClick={() => void incrementProjectView(project.id)}>Live project</a>}
          {project.caseStudyUrl && <a href={project.caseStudyUrl} target="_blank" rel="noreferrer" onClick={() => void incrementProjectView(project.id)}>Case study</a>}
        </div>
      </div>
    </article>
  );
}

export function ModernPortfolio() {
  const { profileData, projects, services, skills, testimonials, experience, incrementProfileView } = useData();
  const { fullName, title, location, bio, profilePhoto, linkedin } = profileData;
  const initials = fullName.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("");

  useEffect(() => {
    void incrementProfileView();
  }, []);

  return (
    <div className="ab-portfolio" id="home">
      <Helmet>
        <title>{fullName} | {title}</title>
        <meta name="description" content={bio} />
        <meta property="og:title" content={`${fullName} | ${title}`} />
        <meta property="og:description" content={bio} />
        {profilePhoto && <meta property="og:image" content={profilePhoto} />}
      </Helmet>

      <a className="ab-skip" href="#main">Skip to content</a>
      <header className="ab-header">
        <div className="ab-wrap ab-header-inner">
          <a className="ab-brand" href="#home"><span aria-hidden="true">{initials}</span>{fullName}</a>
          <nav aria-label="Portfolio">
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <a className="ab-button ab-outline" href="#contact">Get in touch</a>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="ab-hero">
          <div className="ab-wrap ab-hero-inner">
            <div>
              <p className="ab-label ab-role">{title}</p>
              <h1>I build web apps with AI.<br /><em>I teach mathematics.</em></h1>
              <p className="ab-intro">{bio}</p>
              <div className="ab-actions">
                <a className="ab-button ab-primary" href="#projects">View my work</a>
                <a className="ab-button ab-outline" href="#contact">Discuss a project</a>
              </div>
            </div>
            <div className="ab-profile">
              <div className="ab-profile-art">
                <span aria-hidden="true">{initials}</span>
                {profilePhoto && <img src={profilePhoto} alt={fullName} onError={(event) => { event.currentTarget.hidden = true; }} />}
              </div>
              <div className="ab-profile-caption">
                <strong>{fullName}</strong>
                {location && <span><MapPin size={15} aria-hidden="true" />{location}</span>}
              </div>
            </div>
          </div>
        </section>

        <section className="ab-section ab-wrap" id="projects" aria-labelledby="ab-work-heading">
          <div className="ab-section-head">
            <div><p className="ab-label">Portfolio</p><h2 id="ab-work-heading">Selected work</h2></div>
            <a className="ab-text-link" href={github}>More projects on GitHub</a>
          </div>
          <div className="ab-grid">
            {projects.length > 0 ? projects.map((project) => <ProjectCard key={project.id} project={project} />)
              : publicProjects.map(({ title, category, description, repository, liveUrl, icon: Icon }) => (
                <article className="ab-card" key={repository}>
                  <div className="ab-card-art"><Icon aria-hidden="true" /></div>
                  <div className="ab-card-body">
                    <p className="ab-label">{category}</p>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <div className="ab-links">
                      <a href={liveUrl}>Live project</a>
                      <a href={`${github}/${repository}`}>Source code</a>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </section>

        <section className="ab-band" id="services">
          <div className="ab-section ab-wrap">
            <p className="ab-label">Expertise</p>
            <h2>How I can help</h2>
            <div className="ab-grid ab-expertise">
              <article><Code2 aria-hidden="true" /><h3>Full-stack development</h3><p>I build web applications, from the interface people use to the APIs and data behind it.</p></article>
              <article><Layers3 aria-hidden="true" /><h3>Applied AI</h3><p>I build AI features into web applications and shape the interface around the task people need to complete.</p></article>
              <article><GraduationCap aria-hidden="true" /><h3>STEM education</h3><p>I teach mathematics, further mathematics and physics, with a focus on explaining how to solve unfamiliar problems.</p></article>
            </div>
            {skills.some((skill) => skill.tools.length > 0) && (
              <ul className="ab-tags" aria-label="Tools">
                {[...new Set(skills.flatMap((skill) => skill.tools).filter(Boolean))].map((tool) => <li key={tool}>{tool}</li>)}
              </ul>
            )}
            {services.length > 0 && (
              <div className="ab-service-list" id="pricing">
                <h3>Services and pricing</h3>
                {services.map((service) => (
                  <details className="ab-details" key={service.id}>
                    <summary>{service.title}{service.price && ` · ${service.price}`}</summary>
                    <p>{service.description}</p>
                    {service.features.length > 0 && <ul>{service.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>}
                  </details>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="ab-section ab-wrap ab-split" id="about">
          <div><p className="ab-label">About</p><h2>Meet {fullName.split(" ")[0]}</h2></div>
          <div className="ab-reading">
            <p>My background in electrical and electronics engineering informs how I develop software and teach STEM. In both, I break complex problems into steps people can work through.</p>
            {experience.map((item) => (
              <article className="ab-experience" key={item.id}>
                <h3>{item.role} · {item.company}</h3>
                <p className="ab-label">{item.period}</p>
                <p>{item.description}</p>
              </article>
            ))}
            <div className="ab-links">
              <a href={github}>GitHub</a>
              {linkedin && <a href={linkedin}>LinkedIn</a>}
            </div>
          </div>
        </section>

        {testimonials.length > 0 && (
          <section className="ab-section ab-wrap ab-testimonials" aria-labelledby="ab-testimonials-heading">
            <h2 id="ab-testimonials-heading">Client feedback</h2>
            <div className="ab-grid">
              {testimonials.map((item) => (
                <figure key={item.id}>
                  <blockquote>{item.feedback}</blockquote>
                  <figcaption>{[item.clientName, item.clientRole, item.company].filter(Boolean).join(" · ")}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="ab-section ab-wrap" id="teaching">
          <div className="ab-teaching ab-split">
            <div><p className="ab-label">Teaching</p><h2>Maths and physics tutoring</h2></div>
            <div className="ab-reading">
              <p>I teach mathematics, further mathematics and physics.</p>
              {profileData.curriculum && <p>Curriculum: {profileData.curriculum}</p>}
              {profileData.teachingModality && <p>{profileData.teachingModality}</p>}
              {profileData.examExpert && <p>Exam preparation includes {profileData.examExpert}.</p>}
              <a className="ab-button ab-outline" href="/teaching">Explore tutoring</a>
            </div>
          </div>
        </section>

        <PortfolioContact />
      </main>

      <footer className="ab-footer">
        <div className="ab-wrap">
          <span>© {new Date().getFullYear()} {fullName}</span>
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
