import { useState } from 'react';

export default function EditJob() {
  const [job, setJob] = useState({
    title: '',
    location: '',
    employment_type: 'Full-time',
    salary_range: '',
    description: '',
    requirements: '',
  });

  function handleChange(e) {
    setJob({
      ...job,
      [e.target.name]: e.target.value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert('Job updated successfully!');
  }

  return (
    <div className="container py-4">
      <h2>Edit Job</h2>

      <form onSubmit={handleSubmit}>
        {Object.keys(job).map((field) => (
          <div className="mb-3" key={field}>
            <label className="form-label">
              {field.replace('_', ' ').toUpperCase()}
            </label>

            {field === 'description' || field === 'requirements' ? (
              <textarea
                className="form-control"
                name={field}
                value={job[field]}
                onChange={handleChange}
              />
            ) : field === 'employment_type' ? (
              <select
                className="form-select"
                name={field}
                value={job[field]}
                onChange={handleChange}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
              </select>
            ) : (
              <input
                className="form-control"
                name={field}
                value={job[field]}
                onChange={handleChange}
              />
            )}
          </div>
        ))}

        <button type="submit" className="btn btn-primary">
          Update Job
        </button>
      </form>
    </div>
  );
}