'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import AuthGuard from '@/components/layout/AuthGuard';
import Navbar from '@/components/layout/Navbar';
import TaskBoard from '@/components/board/TaskBoard';
import ProjectMembers from '@/components/projects/ProjectMembers';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { useSelector } from 'react-redux';
import { api, ApiError } from '@/lib/api';

export default function ProjectBoardPage() {
  const { id } = useParams();
  const connectionStatus = useSelector((state) => state.tasks.connectionStatus);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.projects.get(id);
        setProject(res.data);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Project not found');
      } finally {
        setLoading(false);
      }
    };

    if (id) load();
  }, [id]);

  return (
    <AuthGuard>
      <Navbar showConnection connectionStatus={connectionStatus} />
      <div className="container">
        {loading ? (
          <div className="loading-screen">
            <Spinner large />
          </div>
        ) : error ? (
          <Alert>{error}</Alert>
        ) : (
          <>
            <div className="page-header">
              <h1>{project.name}</h1>
              <div className="page-header-actions">
                <ProjectMembers project={project} onUpdate={setProject} />
              </div>
            </div>
            <TaskBoard
              projectId={id}
              projectName={project.name}
              members={project.members}
              projectOwnerId={project.owner._id}
            />
          </>
        )}
      </div>
    </AuthGuard>
  );
}
