import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 p-8">
      <button
        onClick={() => navigate('/')}
        className="mb-6 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
      >
        ← Back to Home
      </button>
      
      <div className="max-w-4xl mx-auto bg-white rounded-xl p-8 shadow-lg">
        <h1 className="text-4xl font-bold text-gray-800 mb-6">About Us</h1>
        
        <p className="text-gray-700 text-lg leading-relaxed mb-6">
          Welcome to the About Us page! This page is now loading successfully.
        </p>

        <h2 className="text-2xl font-bold text-teal-700 mb-4">Our Mission</h2>
        <p className="text-gray-700 mb-6">
          Aarogyadoot is dedicated to providing quality healthcare services to all sections of society.
        </p>

        <h2 className="text-2xl font-bold text-teal-700 mb-4">Our Vision</h2>
        <p className="text-gray-700 mb-6">
          To become a leading healthcare organization that sets benchmarks for compassionate, patient-centric medical services.
        </p>

        <h2 className="text-2xl font-bold text-teal-700 mb-4">Our Core Values</h2>
        <ul className="text-gray-700 space-y-2">
          <li>✓ Compassion - We care for every patient as family</li>
          <li>✓ Excellence - Highest standards in medical practice</li>
          <li>✓ Accessibility - Healthcare for everyone</li>
          <li>✓ Innovation - Modern solutions for healthcare</li>
        </ul>
      </div>
    </div>
  );
}
