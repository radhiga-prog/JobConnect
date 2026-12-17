import { useEffect, useMemo, useState } from 'react';
import {
  getApplications,
  getListItems,
  getApiError,
  updateApplication,
} from '../services/api.js';

const STATUS_OPTIONS = [
  'pending',
  'reviewed',
  'shortlisted',
  'interview',
  'accepted',
  'rejected',
];

export default function Applicants() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    async function loadApplications() {
      try {
        const data = await getApplications();
        setApplications(getListItems(data));
      } catch (err) {
        setError(getApiError(err));
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();

    return applications.filter((item) =>
      [
        item.user?.username,
        item.user?.email,
        item.job?.title,
        item.job?.company_name,
      ].some((value) => value?.toLowerCase().includes(term))
    );
  }, [applications, search]);

  const count = (status) =>
    applications.filter((item) => item.status === status).length;

  async function handleStatusChange(id, newStatus) {
    const previous = applications.find((item) => item.id === id);

    if (!previous || previous.status === newStatus) return;

    try {
      setSavingId(id);
      await updateApplication(id, { status: newStatus });

      setApplications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    } catch (err) {
      alert(getApiError(err));
    } finally {
      setSavingId(null);
    }
  }

  if (loading) return <main className="page"><h2>Loading applicants...</h2></main>;

  if (error) {
    return <main className="page"><h2>Could not load applicants</h2><p>{error}</p></main>;
  }

  return (
    <main className="page">
      <h1>Applicants Dashboard</h1>
      <p>Manage and view job applications from users.</p>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Total Applications</h3>
          <h2>{applications.length}</h2>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <h2>{count('pending')}</h2>
        </div>
        <div className="stat-card">
          <h3>Shortlisted</h3>
          <h2>{count('shortlisted')}</h2>
        </div>
        <div className="stat-card">
          <h3>Rejected</h3>
          <h2>{count('rejected')}</h2>
        </div>
      </div>

      <h2>All Applicants</h2>

      <input
        type="search"
        placeholder="Search by name, email or job..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Email</th>
              <th>Job Title</th>
              <th>Company</th>
              <th>Applied Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>{item.user?.username}</td>
                <td>{item.user?.email}</td>
                <td>{item.job?.title}</td>
                <td>{item.job?.company_name}</td>
                <td>{new Date(item.created_at).toLocaleDateString()}</td>
                <td>
                  <select
                    value={item.status}
                    disabled={savingId === item.id}
                    onChange={(event) =>
                      handleStatusChange(item.id, event.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                  {savingId === item.id && <small> Saving...</small>}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6">No applications found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
