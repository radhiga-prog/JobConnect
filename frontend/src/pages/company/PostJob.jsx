import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';

export default function PostJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    location: '',
    employment_type: 'Full-time',
    salary_range: '',
    description: '',
    requirements: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
      ...form,
      company_name: 'Login360',
     };

      await api.post('/jobs/', payload);
      alert('Job posted successfully!');
      navigate('/company/my-jobs');
    } catch (error) {
        console.log("Post job error:", error.response?.data);
        alert(JSON.stringify(error.response?.data, null, 2));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-4">
      <h2>Post a New Job</h2>

      {error && <p className="text-danger">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Job Title</label>
          <input className="form-control" name="title"
            value={form.title} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label>Location</label>
          <input className="form-control" name="location"
            value={form.location} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label>Employment Type</label>
          <select className="form-select" name="employment_type"
            value={form.employment_type} onChange={handleChange}>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Internship</option>
          </select>
        </div>

        <div className="mb-3">
          <label>Salary Range</label>
          <input className="form-control" name="salary_range"
            value={form.salary_range} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label>Description</label>
          <textarea className="form-control" name="description"
            value={form.description} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label>Requirements</label>
          <textarea className="form-control" name="requirements"
            value={form.requirements} onChange={handleChange} />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Posting...' : 'Submit Job'}
        </button>
      </form>
    </div>
  );
}
