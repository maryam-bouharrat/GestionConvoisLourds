// src/components/UserManagement.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar';
import '../styles/UserManagement.css';

const UserManagement = () => {
  const [internalUsers, setInternalUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    fetchInternalUsers();
  }, [page, limit]);

  const fetchInternalUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7000/admin/internal-users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: {
          page,
          limit,
        },
      });
      setInternalUsers(response.data.data);
      setTotalUsers(response.data.total);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:7000/admin/delete-user/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      fetchInternalUsers(); // Refresh user list after deletion
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= Math.ceil(totalUsers / limit)) {
      setPage(newPage);
    }
  };

  return (
    <div className="container">
      <Sidebar />
      <div className="content">
        <h2>Internal Users</h2>
        <table className="styled-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {internalUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <button onClick={() => handleDeleteUser(user.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <button onClick={() => handlePageChange(page - 1)} disabled={page === 1}>Previous</button>
          <span>Page {page} of {Math.ceil(totalUsers / limit)}</span>
          <button onClick={() => handlePageChange(page + 1)} disabled={page === Math.ceil(totalUsers / limit)}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
