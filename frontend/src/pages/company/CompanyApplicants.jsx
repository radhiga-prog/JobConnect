import { useEffect, useState } from 'react';
import { getMyApplications } from '../../services/api';

export default function CompanyApplicants() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadApplicants() {
      try {
        const response = await getMyApplications();

        const data = Array.isArray(response)
          ? response
          : response.results || response.data || [];

        setApplicants(data);
      } catch (err) {
        console.error('Applicants error:', err);
        setError('Unable to load applicants. Please login again.');
      } finally {
        setLoading(false);
      }
    }

    loadApplicants();
  }, []);

  return (
    <div className="container py-4">
      <h2>Company Applicants</h2>
      <p>View candidates who applied for your jobs.</p>

      {loading && <p>Loading applicants...</p>}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && applicants.length === 0 && (
        <div className="alert alert-info mt-4">
          No applicants found yet.
        </div>
      )}

      {!loading && !error && applicants.length > 0 && (
        <div className="table-responsive mt-4">
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Email</th>
                <th>Job Title</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((applicant) => (
                <tr key={applicant.id}>
                  <td>{applicant.user?.username || applicant.name || '-'}</td>
                  <td>{applicant.user?.email || applicant.email || '-'}</td>
                  <td>{applicant.job?.title || applicant.job_title || '-'}</td>
                  <td>{applicant.status || 'Pending'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
