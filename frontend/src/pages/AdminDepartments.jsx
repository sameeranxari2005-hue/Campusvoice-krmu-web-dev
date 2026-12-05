import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Building, Plus, UserPlus, Edit3, X } from 'lucide-react';

export const AdminDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Department Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    categoriesStr: '',
  });

  // Assign Officer Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');

  // Edit Categories Modal
  const [editingDept, setEditingDept] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [deptRes, offRes] = await Promise.all([
        api.getDepartments(),
        api.getAllOfficers(),
      ]);
      setDepartments(deptRes.data || []);
      setOfficers(offRes.data || []);
      if (deptRes.data?.length > 0 && !selectedDeptId) {
        setSelectedDeptId(deptRes.data[0]._id);
      }
      if (offRes.data?.length > 0 && !selectedOfficerId) {
        setSelectedOfficerId(offRes.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    try {
      const categories = formData.categoriesStr
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      await api.createDepartment({
        name: formData.name,
        code: formData.code.toUpperCase(),
        description: formData.description,
        categories,
      });

      setShowCreateModal(false);
      setFormData({ name: '', code: '', description: '', categoriesStr: '' });
      await loadData();
    } catch (err) {
      alert('Failed to create department: ' + err.message);
    }
  };

  const handleAssignOfficer = async (e) => {
    e.preventDefault();
    try {
      await api.assignOfficer({
        departmentId: selectedDeptId,
        officerId: selectedOfficerId,
      });
      setShowAssignModal(false);
      await loadData();
    } catch (err) {
      alert('Failed to assign officer: ' + err.message);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim() || !editingDept) return;
    try {
      const updatedCategories = [...editingDept.categories, newCategoryName.trim()];
      await api.updateDepartment(editingDept._id, { categories: updatedCategories });
      setNewCategoryName('');
      setEditingDept({ ...editingDept, categories: updatedCategories });
      await loadData();
    } catch (err) {
      alert('Failed to add category: ' + err.message);
    }
  };

  const handleRemoveCategory = async (catToRemove) => {
    if (!editingDept) return;
    try {
      const updatedCategories = editingDept.categories.filter((c) => c !== catToRemove);
      await api.updateDepartment(editingDept._id, { categories: updatedCategories });
      setEditingDept({ ...editingDept, categories: updatedCategories });
      await loadData();
    } catch (err) {
      alert('Failed to remove category: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center', color: '#94a3b8' }}>
        Loading department directories & officer roster...
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: '#0f172a' }}>
            Department & Officer Management
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Configure institutional routing categories, map officers, and maintain department directories.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={() => setShowAssignModal(true)}
            className="btn btn-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <UserPlus size={16} /> Assign Officer
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Plus size={16} /> New Department
          </button>
        </div>
      </div>

      {/* Departments Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {departments.map((dept) => (
          <div key={dept._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <div>
                <span className="badge" style={{ background: '#e0f2fe', color: '#0369a1', marginBottom: '0.35rem' }}>
                  {dept.code}
                </span>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>{dept.name}</h3>
              </div>

              <button
                onClick={() => setEditingDept(dept)}
                className="btn btn-outline"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                title="Edit categories"
              >
                <Edit3 size={13} /> Categories
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem', flex: 1 }}>
              {dept.description || 'No description provided.'}
            </p>

            {/* Categories Pills */}
            <div style={{ marginBottom: '1rem' }}>
              <span style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Handled Categories ({dept.categories?.length || 0})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {dept.categories?.map((cat) => (
                  <span
                    key={cat}
                    style={{
                      background: '#f1f5f9',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      color: '#334155',
                    }}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            {/* Officers List */}
            <div style={{ paddingTop: '0.85rem', borderTop: '1px solid #f1f5f9' }}>
              <span style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Assigned Officers ({dept.officers?.length || 0})
              </span>
              {dept.officers?.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {dept.officers.map((off) => (
                    <span key={off._id} style={{ fontSize: '0.78rem', color: '#0f172a', background: '#f8fafc', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      👤 {off.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: '0.78rem', color: '#dc2626' }}>⚠️ No officers assigned</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Department Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>Create New Department</h2>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateDepartment} style={{ padding: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Department Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Campus Security & Safety"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department Code (3-5 letters)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SEC"
                  maxLength={6}
                  className="form-control"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of department responsibilities..."
                  className="form-control"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Categories (comma-separated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ID Cards, Night Patrol, Gate Access, Parking"
                  className="form-control"
                  value={formData.categoriesStr}
                  onChange={(e) => setFormData({ ...formData, categoriesStr: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Officer Modal */}
      {showAssignModal && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>Assign Officer to Department</h2>
              <button onClick={() => setShowAssignModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAssignOfficer} style={{ padding: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Select Department</label>
                <select
                  className="form-control"
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Select Officer</label>
                <select
                  className="form-control"
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                >
                  {officers.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name} ({o.email}) - {o.department?.name || 'Unassigned'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setShowAssignModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Assign to Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Categories Modal */}
      {editingDept && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                Categories · {editingDept.name}
              </h2>
              <button onClick={() => setEditingDept(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  Current Active Categories:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {editingDept.categories.map((c) => (
                    <span
                      key={c}
                      style={{
                        background: '#f1f5f9',
                        padding: '0.35rem 0.65rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      {c}
                      <button
                        onClick={() => handleRemoveCategory(c)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontWeight: 700 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="New category name..."
                  className="form-control"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  Add Category
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
