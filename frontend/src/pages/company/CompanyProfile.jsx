import { useState } from 'react';

export default function CompanyProfile() {
  const [company, setCompany] = useState({
    company_name: '',
    description: '',
    website: '',
    location: '',
  });

  function handleChange(e) {
    setCompany({
      ...company,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert('Company profile updated successfully!');
  }

  return (
    <div className="container py-4">
      <h2>Company Profile</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Company Name</label>
          <input
            type="text"
            name="company_name"
            className="form-control"
            value={company.company_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className="form-control"
            value={company.description}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Website</label>
          <input
            type="url"
            name="website"
            className="form-control"
            value={company.website}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Location</label>
          <input
            type="text"
            name="location"
            className="form-control"
            value={company.location}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Update Profile
        </button>
      </form>
    </div>
  );
}