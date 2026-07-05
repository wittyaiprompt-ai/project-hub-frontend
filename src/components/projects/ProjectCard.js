'use client';

import { useRouter } from 'next/navigation';
import UserAvatar from '@/components/ui/UserAvatar';

function memberLabel(members = []) {
  if (members.length === 0) return 'No members';
  if (members.length === 1) return members[0].name;
  if (members.length === 2) return `${members[0].name}, ${members[1].name}`;
  return `${members[0].name}, ${members[1].name} +${members.length - 2}`;
}

export default function ProjectCard({ project }) {
  const router = useRouter();

  const members = project.members || [];
  const memberCount = members.length;
  const updated = new Date(project.updatedAt).toLocaleDateString();
  const ownerId = project.owner?._id || project.owner;

  return (
    <div className="project-card" onClick={() => router.push(`/projects/${project._id}`)}>
      <div className="project-card-top">
        <h3>{project.name}</h3>
        <span className="project-card-date">{updated}</span>
      </div>

      <p className="project-card-desc">{project.description || 'No description yet'}</p>

      <div className="project-card-team-block">
        <span className="project-card-team-label">Team</span>
        <div className="project-card-team-row">
          <div className="avatar-stack">
            {members.slice(0, 4).map((m) => (
              <UserAvatar
                key={m._id}
                name={m.name}
                size="sm"
                title={m._id === ownerId ? `${m.name} (owner)` : m.name}
              />
            ))}
            {memberCount > 4 && (
              <span className="avatar-overflow">+{memberCount - 4}</span>
            )}
          </div>
          <div className="project-card-team-text">
            <span className="project-card-names">{memberLabel(members)}</span>
            <span className="project-card-count">
              {memberCount} member{memberCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
