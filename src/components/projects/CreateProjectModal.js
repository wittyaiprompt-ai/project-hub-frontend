'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';
import { validators } from '@/lib/validation';

export default function CreateProjectModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameError = validators.required(form.name, 'Project name');
    if (nameError) {
      setErrors({ name: nameError });
      return;
    }

    setLoading(true);
    setError('');
    setErrors({});

    try {
      const res = await api.projects.create({
        name: form.name.trim(),
        description: form.description.trim(),
      });
      onCreated(res.data);
      setForm({ name: '', description: '' });
      notify.success(`Project "${res.data.name}" created`);
      onClose();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to create project';
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New project">
      {error && <Alert>{error}</Alert>}
      <form onSubmit={handleSubmit} noValidate>
        <Input
          id="proj-name"
          label="Project name"
          value={form.name}
          onChange={(e) => {
            setForm({ ...form, name: e.target.value });
            setErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={errors.name}
          placeholder="Website redesign"
        />
        <div className="input-group">
          <label htmlFor="proj-desc">Description</label>
          <textarea
            id="proj-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What is this project about?"
          />
        </div>
        <div className="modal-actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create project
          </Button>
        </div>
      </form>
    </Modal>
  );
}
