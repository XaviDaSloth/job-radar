"use client";

import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const pageSize = 20;
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("matches");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/jobs")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setJobs(data.jobs || []);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const matches = useMemo(() => jobs.filter((job) => job.is_match), [jobs]);

  const visible = useMemo(() => {
    const filtered = filter === "matches" ? matches : jobs;

    return [...filtered].sort((a, b) => {
      const left = Number(a.overall_match || 0);
      const right = Number(b.overall_match || 0);
      return sortDirection === "desc" ? right - left : left - right;
    });
  }, [filter, jobs, matches, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageEnd = pageStart + pageSize;
  const pagedJobs = visible.slice(pageStart, pageEnd);

  function updateFilter(nextFilter) {
    setFilter(nextFilter);
    setPage(1);
  }

  function updateSortDirection(nextDirection) {
    setSortDirection(nextDirection);
    setPage(1);
  }

  return (
    <main className="wrap">
      <header className="header">
        <div>
          <p className="eyebrow">Automated pipeline · live from Airtable</p>
          <h1>Job Radar</h1>
          <p className="subtitle">
            Review fresh opportunities, compare match scores, and open the best
            leads first.
          </p>
        </div>
      </header>

      <section className="stats" aria-label="Pipeline totals">
        <div>
          <div className="stat-num">{jobs.length}</div>
          <div className="stat-label">Scanned</div>
        </div>
        <div>
          <div className="stat-num">{matches.length}</div>
          <div className="stat-label">Matched</div>
        </div>
        <div>
          <div className="stat-num">{visible.length}</div>
          <div className="stat-label">Showing</div>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs">
          <button
            type="button"
            className={`tab ${filter === "matches" ? "active" : ""}`}
            onClick={() => updateFilter("matches")}
          >
            Matches <span>{matches.length}</span>
          </button>
          <button
            type="button"
            className={`tab ${filter === "all" ? "active" : ""}`}
            onClick={() => updateFilter("all")}
          >
            All scanned <span>{jobs.length}</span>
          </button>
        </div>

        <label className="sort-control">
          Sort
          <select
            value={sortDirection}
            onChange={(event) => updateSortDirection(event.target.value)}
          >
            <option value="desc">Overall rating: high to low</option>
            <option value="asc">Overall rating: low to high</option>
          </select>
        </label>
      </div>

      {loading && <div className="empty">Scanning...</div>}
      {error && <div className="error">{error}</div>}
      {!loading && !error && visible.length === 0 && (
        <div className="empty">
          Nothing here yet. Check back after the next run.
        </div>
      )}

      <section className="list" aria-label="Job results">
        {pagedJobs.map((job) => (
          <article className="card" key={job.id}>
            <div className="card-top">
              <div>
                <p className="job-title">{job.title}</p>
              </div>
              <div className="score">
                <strong>{job.overall_match || 0}%</strong>
                <span>Overall</span>
              </div>
            </div>

            <div className="meta">
              {job.is_match && <span className="match-chip">Match</span>}
              {job.recommendation && <span>{job.recommendation}</span>}
              {job.interview_chance && <span>{job.interview_chance}</span>}
              {job.ats_match > 0 && <span>ATS {job.ats_match}%</span>}
              {job.tags && <span>{job.tags}</span>}
              {job.created_at && <span>{job.created_at}</span>}
            </div>

            {job.reason && <p className="reason">{job.reason}</p>}

            <a
              className="job-link"
              href={job.url}
              target="_blank"
              rel="noreferrer"
            >
              View posting →
            </a>
          </article>
        ))}
      </section>

      {!loading && !error && visible.length > 0 && (
        <nav className="pagination" aria-label="Job result pages">
          <p>
            Showing {pageStart + 1}-{Math.min(pageEnd, visible.length)} of{" "}
            {visible.length}
          </p>
          <div>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setPage((value) => Math.min(totalPages, value + 1))
              }
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </main>
  );
}
