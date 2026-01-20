import React from 'react';
import '../../../styles/Policy.css';

const PolicyView = () => {
  return (
    <div className="policy-container">
      <h1>Placement Policy</h1>

      <div className="policy-section">
        <h2>Global Policy</h2>
        <ul>
          <li>Students can have maximum <strong>unlimited</strong> active offers</li>
          <li><strong>Unlimited</strong> attempts to obtain first offer</li>
          <li><strong>Unlimited</strong> attempts to get additional offers</li>
        </ul>
      </div>

      <div className="policy-section">
        <h2>Category-wise Policy</h2>
        
        <div className="category-card">
          <h3>IT Services</h3>
          <ul>
            <li>Maximum 2 offers allowed</li>
            <li>Unlimited attempts for first offer</li>
            <li>Unlimited attempts for additional offers</li>
            <li>Other category job offers are not ignored</li>
          </ul>
        </div>

        <div className="category-card">
          <h3>Core</h3>
          <ul>
            <li>Maximum 2 offers allowed</li>
            <li>Unlimited attempts for first offer</li>
            <li>Unlimited attempts for additional offers</li>
            <li>Other category job offers are not ignored</li>
          </ul>
        </div>

        <div className="category-card">
          <h3>Dream</h3>
          <ul>
            <li>Maximum 2 offers allowed</li>
            <li>Unlimited attempts for first offer</li>
            <li>Unlimited attempts for additional offers</li>
            <li>Other category job offers are not ignored</li>
          </ul>
        </div>

        <div className="category-card">
          <h3>Marquee</h3>
          <ul>
            <li>Maximum 2 offers allowed</li>
            <li>Unlimited attempts for first offer</li>
            <li>Unlimited attempts for additional offers</li>
            <li>Other category job offers ARE ignored</li>
            <li>Exclusive category</li>
          </ul>
        </div>
      </div>

      <div className="policy-section">
        <h2>Hiring Hierarchy</h2>
        <div className="hierarchy-list">
          <div className="hierarchy-item low">IT Services</div>
          <div className="hierarchy-arrow">↓</div>
          <div className="hierarchy-item">Core</div>
          <div className="hierarchy-arrow">↓</div>
          <div className="hierarchy-item">Dream</div>
          <div className="hierarchy-arrow">↓</div>
          <div className="hierarchy-item high">Marquee</div>
        </div>
        <p className="hierarchy-note">Low Priority → High Priority</p>
      </div>

      <div className="policy-section">
        <h2>Important Notes</h2>
        <ul>
          <li>All policies are subject to change by the placement committee</li>
          <li>Students must maintain minimum eligibility criteria for all applications</li>
          <li>False information may lead to disqualification</li>
          <li>Students are expected to honor all offers received</li>
        </ul>
      </div>
    </div>
  );
};

export default PolicyView;