import { useEffect, useState } from 'react';
import api from '../../services/api.js';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const response = await api.get('/accounts/companies/');
        setCompanies(response.data.results || response.data);
      } catch (err) {
        setError('Unable to load companies.');
      } finally {
        setLoading(false);
      }
    }

    fetchCompanies();
  }, []);

  if (loading) return <p>Loading companies...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="companies-page">
      <h1>Our Companies</h1>
      <p>Explore approved companies on JobConnect.</p>

      <div className="companies-grid">
        {companies.map((company) => (
          <div className="company-card" key={company.id}>
            <h2>{company.company_name}</h2>
            <p>{company.description}</p>
            <p>Location: {company.location}</p>

            {company.website && (
              <a href={company.website} target="_blank" rel="noreferrer">
                Visit Website
              </a>
            )}

            <p>Approved Company</p>
          </div>
        ))}
      </div>
    </div>
  );
}