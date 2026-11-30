import { useEffect, useState } from "react";
import { github } from "./work";

const account = "Abtechguru";
const api = "https://api.github.com";
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "Africa/Lagos" });

interface Repository {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  fork: boolean;
  archived: boolean;
}

interface Activity {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: { action?: string; number?: number };
}

interface Readme {
  content: string;
  encoding: string;
  html_url: string;
}

async function githubRequest(path: string, signal?: AbortSignal) {
  return fetch(`${api}${path}`, { signal, headers: { Accept: "application/vnd.github+json" } });
}

async function getRepositories(signal: AbortSignal) {
  const repositories: Repository[] = [];
  for (let page = 1; ; page++) {
    const response = await githubRequest(`/users/${account}/repos?type=owner&sort=pushed&per_page=100&page=${page}`, signal);
    if (!response.ok) throw new Error("GitHub repositories unavailable");
    repositories.push(...await response.json());
    if (!response.headers.get("link")?.includes('rel="next"')) return repositories;
  }
}

function readmeExcerpt(readme: Readme) {
  if (readme.encoding !== "base64") return "";
  const bytes = Uint8Array.from(atob(readme.content), (character) => character.charCodeAt(0));
  const hasUtf16 = (bytes[0] === 255 && bytes[1] === 254) || (bytes[0] === 254 && bytes[1] === 255);
  const text = new TextDecoder(hasUtf16 ? (bytes[0] === 255 ? "utf-16le" : "utf-16be") : "utf-8").decode(bytes);
  const excerpt = text.replace(/<!--[^]*?-->/g, "")
    .replace(/^```[^]*?^```.*$/gm, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, (match, label) => match.startsWith("!") ? "" : label)
    .replace(/<[^>]+>/g, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^[#>|=-]|^\[/.test(line))
    .slice(0, 5).join(" ").replace(/[*`]/g, "");
  return excerpt.length > 540 ? `${excerpt.slice(0, 540).replace(/\s+\S*$/, "")}…` : excerpt;
}

function RepositoryCard({ repository }: { repository: Repository }) {
  const [readme, setReadme] = useState<{ summary: string; url?: string }>();
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  async function loadReadme() {
    if (status === "loading" || status === "ready") return;
    setStatus("loading");
    try {
      const response = await githubRequest(`/repos/${account}/${encodeURIComponent(repository.name)}/readme`);
      if (response.status === 404) {
        setReadme({ summary: repository.description || "This repository has no public README." });
      } else {
        if (!response.ok) throw new Error("README unavailable");
        const result: Readme = await response.json();
        setReadme({ summary: readmeExcerpt(result) || repository.description || "This README has no introductory text.", url: result.html_url });
      }
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  return (
    <article className="ab-card ab-card-body">
      <h3>{repository.name}</h3>
      {repository.description && <p>{repository.description}</p>}
      <ul className="ab-tags">
        {repository.language && <li>{repository.language}</li>}
        {repository.fork && <li>Fork</li>}
        {repository.archived && <li>Archived</li>}
      </ul>
      <details className="ab-details" onToggle={(event) => {
        if (event.currentTarget.open) void loadReadme();
      }}>
        <summary>README summary</summary>
        <div aria-live="polite">
          {status === "loading" && <p>Loading README…</p>}
          {status === "error" && <p>The README is temporarily unavailable. <button type="button" onClick={loadReadme}>Try again</button></p>}
          {readme && <p>{readme.summary}</p>}
        </div>
        {readme?.url && <a href={readme.url}>Read the full README on GitHub</a>}
      </details>
      <div className="ab-links"><a href={repository.html_url}>View repository</a></div>
    </article>
  );
}

function activityLabel(event: Activity) {
  switch (event.type) {
    case "PushEvent": return "Pushed commits";
    case "PullRequestEvent": return `${event.payload.action || "Updated"} pull request`;
    case "IssuesEvent": return `${event.payload.action || "Updated"} issue`;
    case "IssueCommentEvent": return "Commented on an issue";
    case "CreateEvent": return "Created a repository, branch, or tag";
    case "DeleteEvent": return "Deleted a branch or tag";
    case "WatchEvent": return "Starred a repository";
    case "ForkEvent": return "Forked a repository";
    case "ReleaseEvent": return "Updated a release";
    default: return "Contributed on GitHub";
  }
}

export function GithubPortfolio() {
  const [repositories, setRepositories] = useState<Repository[]>();
  const [activity, setActivity] = useState<Activity[]>();
  const [repoError, setRepoError] = useState(false);
  const [activityError, setActivityError] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matching = repositories?.filter((repo) => [repo.name, repo.description, repo.language].some((value) => value?.toLowerCase().includes(query)));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getRepositories(signal).then(setRepositories).catch(() => {
      if (!signal.aborted) setRepoError(true);
    });
    githubRequest(`/users/${account}/events/public?per_page=10`, signal)
      .then((response) => {
        if (!response.ok) throw new Error("GitHub activity unavailable");
        return response.json();
      }).then(setActivity).catch(() => {
        if (!signal.aborted) setActivityError(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="ab-github" id="github" aria-labelledby="github-heading">
      <div className="ab-section-head">
        <h2 id="github-heading">GitHub</h2>
        <a className="ab-text-link" href={github}>GitHub profile</a>
      </div>
      <h3>Recent public activity</h3>
      {activityError && <p>GitHub activity is temporarily unavailable.</p>}
      {!activity && !activityError && <p role="status">Loading activity…</p>}
      {activity?.length === 0 && <p>No recent public activity returned by GitHub.</p>}
      {activity && activity.length > 0 && (
        <ul className="ab-activity">
          {activity.map((event) => (
            <li key={event.id}>
              <span>{activityLabel(event)} · <a href={`https://github.com/${event.repo.name.split("/").map(encodeURIComponent).join("/")}`}>{event.repo.name}</a></span>
              <time dateTime={event.created_at}>{dateFormat.format(new Date(event.created_at))}</time>
            </li>
          ))}
        </ul>
      )}
      <h3>Public repositories</h3>
      {repoError && <p>Repositories are temporarily unavailable. <a className="ab-text-link" href={`${github}?tab=repositories`}>Browse on GitHub</a>.</p>}
      {!repositories && !repoError && <p role="status">Loading repositories…</p>}
      {repositories && (
        <>
          <label className="ab-repo-search">Search repositories
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <p role="status">{matching?.length} of {repositories.length} repositories</p>
          <div className="ab-grid ab-repos">{matching?.map((repo) => <RepositoryCard key={repo.id} repository={repo} />)}</div>
        </>
      )}
    </section>
  );
}
