'use client';

import { useEffect, useState, useMemo } from 'react';
import AuthGuard from '@/components/layout/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import ProjectCard from '@/components/projects/ProjectCard';
import CreateProjectModal from '@/components/projects/CreateProjectModal';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.projects.list();
      setProjects(res.data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load projects';
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    );
  }, [projects, search]);

  return (
    <AuthGuard>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Your projects</h1>
            <p className="page-subtitle">Open a board or start something new.</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>New project</Button>
        </div>

        {!loading && projects.length > 0 && (
          <input
            className="project-search"
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}

        {error && <Alert>{error}</Alert>}

        {loading ? (
          <div className="loading-screen">
            <Spinner large />
          </div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <p>No projects yet. Create one to get your team moving.</p>
            <Button onClick={() => setModalOpen(true)}>Create project</Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No projects match &ldquo;{search}&rdquo;</p>
          </div>
        ) : (
          <div className="project-grid">
            {filtered.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </div>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(project) => setProjects((prev) => [project, ...prev])}
      />
    </AuthGuard>
  );
}
