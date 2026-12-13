import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../../services/api.js';

export default function CompanyDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [company, setCompany] = useState({
    company_name: '',
    description: '',
    website: '',
    location: '',
    is_approved: false,
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'jobs', label: 'Job Dashboard' },
    { id: 'post', label: 'Post Job' },
    { id: 'myjobs', label: 'My Jobs' },
    { id: 'applicants', label: 'Applicants' },
    { id: 'profile', label: 'Company Profile' },
  ];

  async function loadCompanyProfile() {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await api.get(
        '/accounts/company/profile/'
      );

      setCompany({
        company_name: data.company_name || '',
        description: data.description || '',
        website: data.website || '',
        location: data.location || '',
        is_approved: data.is_approved || false,
      });

      setLoaded(true);
      setEditing(false);
    } catch (err) {
      setError(getApiError(err));
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(tab) {
    setActiveTab(tab);
    setMessage('');
    setError('');

    if (tab === 'profile') {
      loadCompanyProfile();
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setCompany((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!company.company_name.trim()) {
      setError('Company Name is required.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const payload = {
        company_name: company.company_name.trim(),
        description: company.description,
        website: company.website.trim(),
        location: company.location.trim(),
      };

      const { data } = await api.patch(
        '/accounts/company/profile/',
        payload
      );

      setCompany({
        company_name: data.company_name || '',
        description: data.description || '',
        website: data.website || '',
        location: data.location || '',
        is_approved: data.is_approved || false,
      });

      setEditing(false);
      setLoaded(true);
      setMessage('Company profile updated successfully!');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container py-4">

      <h2>Company Dashboard</h2>
      <p>Welcome to your company dashboard!</p>

      {/* Navigation */}
      <div className="d-flex flex-wrap gap-2 border-bottom pb-3 mb-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${
              activeTab === item.id
                ? 'btn-primary'
                : 'btn-outline-primary'
            }`}
            onClick={() => handleTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <div>
          <h4>Dashboard Overview</h4>

          <div className="row g-3 mt-2">

            <div className="col-md-4">
              <div className="card p-3 shadow-sm h-100">
                <h5>Job Management</h5>
                <p>Manage your job opportunities.</p>
                <button
                  className="btn btn-primary"
                  onClick={() => handleTabChange('jobs')}
                >
                  View Jobs
                </button>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card p-3 shadow-sm h-100">
                <h5>Applicants</h5>
                <p>Manage applications received.</p>
                <button
                  className="btn btn-primary"
                  onClick={() => handleTabChange('applicants')}
                >
                  View Applicants
                </button>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card p-3 shadow-sm h-100">
                <h5>Company Profile</h5>
                <p>Update your company information.</p>
                <button
                  className="btn btn-primary"
                  onClick={() => handleTabChange('profile')}
                >
                  View Profile
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Job Dashboard */}
      {activeTab === 'jobs' && (
        <div>
          <h4>Job Dashboard</h4>
          <p>Manage all your job opportunities.</p>

          <Link
            to="/company/my-jobs"
            className="btn btn-primary me-2"
          >
            My Jobs
          </Link>

          <Link
            to="/company/post-job"
            className="btn btn-success"
          >
            Post New Job
          </Link>
        </div>
      )}

      {/* Post Job */}
      {activeTab === 'post' && (
        <div>
          <h4>Post New Job</h4>
          <p>Create a new job opportunity.</p>

          <Link
            to="/company/post-job"
            className="btn btn-primary"
          >
            Open Post Job Form
          </Link>
        </div>
      )}

      {/* My Jobs */}
      {activeTab === 'myjobs' && (
        <div>
          <h4>My Jobs</h4>
          <p>View and manage your posted jobs.</p>

          <Link
            to="/company/my-jobs"
            className="btn btn-primary"
          >
            Manage Jobs
          </Link>
        </div>
      )}

      {/* Applicants */}
      {activeTab === 'applicants' && (
        <div>
          <h4>Applicants</h4>
          <p>View applications received for your jobs.</p>

          <Link
            to="/company/applicants"
            className="btn btn-primary"
          >
            View Applicants
          </Link>
        </div>
      )}

      {/* Company Profile */}
      {activeTab === 'profile' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4>Company Profile</h4>

            {!editing && loaded && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditing(true);
                  setMessage('');
                  setError('');
                }}
              >
                Edit Profile
              </button>
            )}
          </div>

          {loading && (
            <p>Loading company profile...</p>
          )}

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}

          {!loading && loaded && (
            <div className="card p-4 shadow-sm">

              {editing ? (
                <form onSubmit={handleSave}>

                  <div className="mb-3">
                    <label className="form-label">
                      Company Name
                    </label>

                    <input
                      className="form-control"
                      name="company_name"
                      value={company.company_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Description
                    </label>

                    <textarea
                      className="form-control"
                      name="description"
                      rows="4"
                      value={company.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Website
                    </label>

                    <input
                      className="form-control"
                      type="url"
                      name="website"
                      value={company.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Location
                    </label>

                    <input
                      className="form-control"
                      name="location"
                      value={company.location}
                      onChange={handleChange}
                    />
                  </div>

                  <button
                    className="btn btn-success me-2"
                    type="submit"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>

                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={saving}
                    onClick={loadCompanyProfile}
                  >
                    Cancel
                  </button>

                </form>
              ) : (
                <>
                  <p>
                    <strong>Company Name:</strong>{' '}
                    {company.company_name || '-'}
                  </p>

                  <p>
                    <strong>Description:</strong>{' '}
                    {company.description || '-'}
                  </p>

                  <p>
                    <strong>Website:</strong>{' '}
                    {company.website || '-'}
                  </p>

                  <p>
                    <strong>Location:</strong>{' '}
                    {company.location || '-'}
                  </p>

                  <p>
                    <strong>Approval Status:</strong>{' '}
                    {company.is_approved ? 'Approved' : 'Pending'}
                  </p>
                </>
              )}

            </div>
          )}
        </div>
      )}

    </div>
  );
}
