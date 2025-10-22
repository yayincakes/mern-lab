// frontend/src/App.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/users';
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '' });
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [viewUser, setViewUser] = useState(null); // for Read-one

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(API);
      setUsers(res.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      if (editingUser) {
        await axios.put(`${API}/${editingUser._id}`, form);
        setEditingUser(null);
      } else {
        await axios.post(API, form);
      }
      setForm({ name: '', email: '' });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save user');
    }
  };

  const handleEdit = user => {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this user?')) return;
    setError('');
    try {
      await axios.delete(`${API}/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const handleView = async id => {
    try {
      const res = await axios.get(`${API}/${id}`);
      setViewUser(res.data);
    } catch {
      setError('Failed to load user details');
    }
  };

  return (
    <div className="container">
      <h1 className="title">👩‍💻 MERN Stack CRUD</h1>

      <form onSubmit={handleSubmit} className="form">
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
          className="input"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="input"
        />
        <button type="submit" className="button add-btn">
          {editingUser ? 'Update User' : 'Add User'}
        </button>
        {editingUser && (
          <button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setForm({ name: '', email: '' });
            }}
            className="button cancel-btn"
          >
            Cancel
          </button>
        )}
      </form>

      {error && <div className="error">{error}</div>}
      {loading ? (
        <div className="loading">Loading users...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-users">No users found</td>
              </tr>
            ) : (
              users.map(u => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{new Date(u.createdAt).toLocaleString()}</td>
                  <td className="actions">
                    <button className="view-btn" onClick={() => handleView(u._id)}>View</button>
                    <button onClick={() => handleEdit(u)} className="edit-btn">Edit</button>
                    <button onClick={() => handleDelete(u._id)} className="delete-btn">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* Simple Read-one modal */}
      {viewUser && (
        <div className="modal">
          <div className="modal-content">
            <h3>{viewUser.name}</h3>
            <p><strong>Email:</strong> {viewUser.email}</p>
            <p><strong>Created:</strong> {new Date(viewUser.createdAt).toLocaleString()}</p>
            <button onClick={() => setViewUser(null)} className="button cancel-btn">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
