'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { PRIORITIES } from '@/constants/task';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';
import { validators } from '@/lib/validation';

const emptyForm = { title: '', description: '', priority: 'medium', assignee: '' };

export default function TaskModal({
  open,
  onClose,
  projectId,
  task,
  members = [],
  currentUserId,
  projectOwnerId,
  onSaved,
  onDeleted,
}) {
  const isEdit = !!task;
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    setError('');
    setTitleError('');
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        assignee: task.assignee?._id || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, task]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const titleMsg = validators.required(form.title, 'Title');
    if (titleMsg) {
      setTitleError(titleMsg);
      return;
    }

    setLoading(true);
    setError('');
    setTitleError('');

    const payload = {
      title: form.title.trim(),
      description: form.description,
      priority: form.priority,
      assignee: form.assignee || null,
    };

    try {
      if (isEdit) {
        const res = await api.tasks.update(task._id, payload);
        onSaved(res.data);
        notify.success('Task updated');
      } else {
        const res = await api.tasks.create(projectId, payload);
        onSaved(res.data);
        notify.success('Task created');
      }
      onClose();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to save task';
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const canDelete =
    isEdit &&
    currentUserId &&
    (task.createdBy?._id === currentUserId ||
      task.createdBy === currentUserId ||
      projectOwnerId === currentUserId);

  const handleDelete = async () => {
    if (!task) return;

    setLoading(true);
    try {
      await api.tasks.delete(task._id);
      onDeleted(task._id);
      notify.success('Task deleted');
      onClose();
    } catch (err) {
      notify.error(err instanceof ApiError ? err.message : 'Failed to delete');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit task' : 'New task'}>
      {error && <Alert>{error}</Alert>}
      <form onSubmit={handleSubmit} noValidate>
        <Input
          id="task-title"
          label="Title"
          value={form.title}
          onChange={(e) => {
            setForm({ ...form, title: e.target.value });
            setTitleError('');
          }}
          error={titleError}
          placeholder="Write the API docs"
        />
        <div className="input-group">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Any extra context..."
          />
        </div>
        <div className="input-group">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            {PRIORITIES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="task-assignee">Assignee</label>
          <select
            id="task-assignee"
            value={form.assignee}
            onChange={(e) => setForm({ ...form, assignee: e.target.value })}
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="modal-actions">
          {canDelete && (
            <Button variant="danger" type="button" onClick={handleDelete} loading={loading}>
              Delete
            </Button>
          )}
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? 'Save changes' : 'Add task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
