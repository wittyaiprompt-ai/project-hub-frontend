'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import UserAvatar from '@/components/ui/UserAvatar';
import Spinner from '@/components/ui/Spinner';
import { useSelector } from 'react-redux';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';

export default function ProjectMembers({ project, onUpdate }) {
  const user = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const ownerId = project.owner?._id || project.owner;
  const isOwner = user?._id?.toString() === ownerId?.toString();

  useEffect(() => {
    if (!open || !isOwner) return;

    const load = async () => {
      setLoadingUsers(true);
      setSelectedId('');
      setSearch('');
      try {
        const res = await api.users.available(project._id);
        setAvailable(res.data);
      } catch (err) {
        notify.error(err instanceof ApiError ? err.message : 'Could not load users');
      } finally {
        setLoadingUsers(false);
      }
    };

    load();
  }, [open, isOwner, project._id]);

  const filtered = available.filter((u) => {
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const handleAdd = async () => {
    const picked = available.find((u) => u._id === selectedId);
    if (!picked) {
      notify.info('Select a teammate first');
      return;
    }

    setLoading(true);
    try {
      const res = await api.projects.addMember(project._id, picked.email);
      onUpdate(res.data.project);
      setAvailable((prev) => prev.filter((u) => u._id !== picked._id));
      setSelectedId('');
      notify.success(`${picked.name} added to the project`);
    } catch (err) {
      notify.error(err instanceof ApiError ? err.message : 'Could not add member');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (member) => {
    setLoading(true);
    try {
      const res = await api.projects.removeMember(project._id, member._id);
      onUpdate(res.data);
      setAvailable((prev) => [...prev, { _id: member._id, name: member.name, email: member.email }].sort((a, b) => a.name.localeCompare(b.name)));
      notify.success(`${member.name} removed from project`);
    } catch (err) {
      notify.error(err instanceof ApiError ? err.message : 'Could not remove member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Team · {project.members?.length || 0}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Team members">
        <p className="section-label">On this project</p>
        <ul className="member-list">
          {project.members?.map((member) => {
            const isProjectOwner = member._id === ownerId;
            return (
              <li key={member._id} className="member-item">
                <div className="member-row">
                  <UserAvatar name={member.name} size="sm" />
                  <div>
                    <span className="member-name">{member.name}</span>
                    <span className="member-email">{member.email}</span>
                  </div>
                  {isProjectOwner && <span className="member-badge">Owner</span>}
                </div>
                {isOwner && !isProjectOwner && (
                  <button
                    type="button"
                    className="member-remove"
                    onClick={() => handleRemove(member)}
                    disabled={loading}
                  >
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {isOwner && (
          <>
            <p className="section-label">Invite someone</p>
            <input
              className="member-search"
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {loadingUsers ? (
              <div className="member-loading">
                <Spinner />
              </div>
            ) : filtered.length === 0 ? (
              <p className="member-empty">
                {available.length === 0
                  ? 'Everyone in the company is already on this project.'
                  : 'No users match your search.'}
              </p>
            ) : (
              <ul className="picker-list">
                {filtered.map((u) => (
                  <li key={u._id}>
                    <button
                      type="button"
                      className={`picker-item ${selectedId === u._id ? 'selected' : ''}`}
                      onClick={() => setSelectedId(u._id)}
                    >
                      <UserAvatar name={u.name} size="sm" />
                      <div className="picker-info">
                        <span>{u.name}</span>
                        <span>{u.email}</span>
                      </div>
                      <span className="picker-check">{selectedId === u._id ? '✓' : ''}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <div className="modal-actions">
          <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
            Done
          </Button>
          {isOwner && (
            <Button
              type="button"
              onClick={handleAdd}
              loading={loading}
              disabled={!selectedId || loadingUsers}
            >
              Add to project
            </Button>
          )}
        </div>
      </Modal>
    </>
  );
}
