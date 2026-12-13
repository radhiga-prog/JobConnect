export default function CompanyApplicants() {
  const applicants = [];

  return (
    <div className="container py-4">
      <h2>Company Applicants</h2>
      <p>View candidates who applied for your jobs.</p>

      {applicants.length === 0 ? (
        <div className="alert alert-info mt-4">
          No applicants found yet.
        </div>
      ) : (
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
                  <td>{applicant.name}</td>
                  <td>{applicant.email}</td>
                  <td>{applicant.job_title}</td>
                  <td>{applicant.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}