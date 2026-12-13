import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchJobs() {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/jobs/my_jobs/');
        const data = response.data;

        setJobs(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        console.log('STATUS:', err.response?.status);
        console.log('ERROR DATA:', JSON.stringify(err.response?.data, null, 2));
        console.log('USER:', localStorage.getItem('jobconnect_user'));

        if (err.response?.status === 401) {
          setError('Please login again.');
        } else if (err.response?.status === 403) {
          setError('Company account required or approval pending.');
        } else {
          setError('Unable to load jobs. Please check backend connection.');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchJobs();
  }, []);

  async function deleteJob(id) {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await api.delete(`/jobs/${id}/`);
      setJobs(previous => previous.filter(job => job.id !== id));
    } catch (err) {
      console.error(err.response?.data || err);
      alert('Unable to delete job.');
    }
  }

  if (loading) {
    return <div className="container py-4">Loading jobs...</div>;
  }

  return (
    <div className="container py-4">
      <h2>My Posted Jobs</h2>
      <p>Manage your company job postings.</p>

      {error && <div className="alert alert-danger">{error}</div>}

      {!error && jobs.length === 0 && (
        <div className="alert alert-info">
          No jobs posted yet.
        </div>
      )}

      <div className="row g-3 mt-2">
        {jobs.map(job => (
          <div className="col-md-6" key={job.id}>
            <div className="card p-3 shadow-sm">
              <h5>{job.title}</h5>
              <p>{job.company_name}</p>
              <p>{job.location}</p>
              <p>{job.employment_type}</p>
              <p>{job.salary_range}</p>

              <button
                className="btn btn-primary mb-2"
                onClick={() => navigate(`/company/edit-job/${job.id}`)}
              >
                Edit
              </button>

              <button
                className="btn btn-danger"
                onClick={() => deleteJob(job.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
