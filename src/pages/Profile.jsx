import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';

const Profile = () => {
  const { profile, saveProfile, deleteProfile } = useUser();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cell: '',
    age: '',
    height: '',
    weight: '',
    preference: 'Veg',
    goal: 'Balanced Diet'
  });

  const [saved, setSaved] = useState(false);

  // Always keep form in sync with profile if available (persistence)
  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveProfile(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete your profile details?")) {
      deleteProfile();
      setFormData({
        name: '', email: '', cell: '', age: '', height: '', weight: '', preference: 'Veg', goal: 'Balanced Diet'
      });
    }
  };

  return (
    <div className="container profile-page">
      <div className="profile-layout">

        {/* Form Section */}
        <div className="card form-card">
          <h2>My Profile</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Full Name</label>
                <input
                  type="text" name="name" className="input" placeholder="Enter your name"
                  value={formData.name} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email" name="email" className="input"
                  value={formData.email} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Cell Number</label>
                <input
                  type="tel" name="cell" className="input"
                  value={formData.cell} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Age</label>
                <input
                  type="number" name="age" className="input"
                  value={formData.age} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Height (cm)</label>
                <input
                  type="text" name="height" className="input"
                  value={formData.height} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="text" name="weight" className="input"
                  value={formData.weight} onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Food Preference</label>
                <select name="preference" className="input" value={formData.preference} onChange={handleChange}>
                  <option value="Veg">Vegetarian</option>
                  <option value="Non-veg">Non-vegetarian</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Dietary Goal</label>
                <select name="goal" className="input" value={formData.goal} onChange={handleChange}>
                  <option value="Balanced Diet">Balanced Diet</option>
                  <option value="Healthy Lifestyle">Healthy Lifestyle</option>
                  <option value="Weight Management">Weight Management</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary save-btn">Update Details</button>
            {saved && <span className="saved-msg fade-in">Details updated successfully!</span>}
          </form>
        </div>

        {/* Saved Details Preview */}
        <div className="card preview-card">
          <h3>Saved Details</h3>
          <div className="info-list">
            <InfoRow label="Name" value={profile?.name} />
            <InfoRow label="Email" value={profile?.email} />
            <InfoRow label="Cell" value={profile?.cell} />
            <InfoRow label="Age" value={profile?.age} />
            <InfoRow label="Height" value={profile?.height} suffix=" cm" />
            <InfoRow label="Weight" value={profile?.weight} suffix=" kg" />
            <InfoRow label="Preference" value={profile?.preference} isTag />
            <InfoRow label="Goal" value={profile?.goal} isTag secondary />
          </div>
          {!profile && <p className="empty-msg">No details saved yet.</p>}

          {profile && (
            <div className="action-buttons">
              {/* Edit button removed as form is now persistent */}
              <button className="btn btn-danger small" onClick={handleDelete}>Delete Profile</button>
            </div>
          )}
        </div>

      </div>

      <style>{`
        .profile-page {
          padding-top: 2rem;
        }

        .profile-layout {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .form-card {
          flex: 2;
        }

        .preview-card {
          flex: 1;
          height: fit-content;
          background: #f9fafb;
        }

        h2, h3 {
          color: var(--primary);
          margin-bottom: 1.5rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .save-btn {
          margin-top: 1.5rem;
          width: 100%;
        }

        .saved-msg {
          margin-left: 1rem;
          color: var(--primary);
          font-weight: 500;
        }

        /* Preview Styles */
        .info-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--border);
        }
        .info-label {
          color: var(--text-muted);
          font-size: 0.9rem;
        }
        .info-value {
          font-weight: 600;
          color: var(--text-main);
        }
        .tag {
          padding: 0.25rem 0.75rem;
          background: #e0fdf4;
          color: var(--primary);
          border-radius: 12px;
          font-size: 0.8rem;
        }
        .tag.blue {
          background: #e0f2fe;
          color: #0284c7;
        }
        .empty-msg {
          color: var(--text-muted);
          font-style: italic;
          margin-top: 1rem;
        }

        .action-buttons {
          margin-top: 2rem;
          display: flex;
          gap: 1rem;
        }
        .btn.small {
          padding: 0.5rem 1rem;
          font-size: 0.9rem;
          flex: 1;
        }
        .btn-danger {
          background: #fee2e2;
          color: #ef4444;
          border: 1px solid #fecaca;
        }
        .btn-danger:hover {
          background: #fecaca;
        }

        @media (min-width: 768px) {
          .profile-layout {
            flex-direction: row;
          }
          .form-grid {
            grid-template-columns: 1fr 1fr;
          }
          .full-width {
            grid-column: span 2;
          }
           .save-btn {
            width: auto;
          }
        }
        
        .fade-in { animation: fadeIn 0.5s ease; }
        @keyframes fadeIn { from {opacity: 0} to {opacity: 1} }
      `}</style>
    </div>
  );
};

const InfoRow = ({ label, value, suffix = '', isTag, secondary }) => {
  if (!value) return null;
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      {isTag ? (
        <span className={`info-value tag ${secondary ? 'blue' : ''}`}>{value}</span>
      ) : (
        <span className="info-value">{value}{suffix}</span>
      )}
    </div>
  );
};

export default Profile;
