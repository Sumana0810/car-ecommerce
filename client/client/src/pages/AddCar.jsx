import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createCar } from "../services/carService";

const AddCar = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    tittle: "",
    brand: "",
    model: "",
    year: "",
    price: "",
    mileage: "",
    fuelType: "Petrol",
    transmission: "Manual",
    description: "",
    color: "",
    images: "",
    location: "",
    condition: "Good",
    features: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const carData = {
        ...formData,
        year: Number(formData.year),
        price: Number(formData.price),
        mileage: Number(formData.mileage),
        images: formData.images.split(",").map((url) => url.trim()).filter(Boolean),
        features: formData.features.split(",").map((f) => f.trim()).filter(Boolean),
      };

      await createCar(carData);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create car listing.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";
  const labelClass = "block text-sm font-medium text-slate-700 mb-2";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-4 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to listings
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">Sell Your Car</h1>
          <p className="text-slate-500 mt-2">Fill in the details to list your car for sale</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
          {/* Basic Info */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
              Basic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Title *</label>
                <input type="text" name="tittle" value={formData.tittle} onChange={handleChange} required placeholder="e.g. 2020 Toyota Camry SE - Low Mileage" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Brand *</label>
                <input type="text" name="brand" value={formData.brand} onChange={handleChange} required placeholder="e.g. Toyota" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Model *</label>
                <input type="text" name="model" value={formData.model} onChange={handleChange} required placeholder="e.g. Camry" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Year *</label>
                <input type="number" name="year" value={formData.year} onChange={handleChange} required placeholder="e.g. 2020" min="1900" max={new Date().getFullYear() + 1} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Price ($) *</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} required placeholder="e.g. 25000" min="0" className={inputClass} />
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">2</span>
              Specifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Mileage (km) *</label>
                <input type="number" name="mileage" value={formData.mileage} onChange={handleChange} required placeholder="e.g. 50000" min="0" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Color *</label>
                <input type="text" name="color" value={formData.color} onChange={handleChange} required placeholder="e.g. Silver" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Fuel Type *</label>
                <select name="fuelType" value={formData.fuelType} onChange={handleChange} required className={inputClass}>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Transmission *</label>
                <select name="transmission" value={formData.transmission} onChange={handleChange} required className={inputClass}>
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Condition</label>
                <select name="condition" value={formData.condition} onChange={handleChange} className={inputClass}>
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Location *</label>
                <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. New York, NY" className={inputClass} />
              </div>
            </div>
          </div>

          {/* Description & Media */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">3</span>
              Description & Media
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Description *</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" placeholder="Describe your car's condition, maintenance history, and any notable features..." className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Image URLs (comma-separated) *</label>
                <input type="text" name="images" value={formData.images} onChange={handleChange} required placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" className={inputClass} />
                <p className="text-xs text-slate-400 mt-1">Add multiple image URLs separated by commas</p>
              </div>
              <div>
                <label className={labelClass}>Features (comma-separated)</label>
                <input type="text" name="features" value={formData.features} onChange={handleChange} placeholder="Sunroof, Leather Seats, Bluetooth, Backup Camera" className={inputClass} />
                <p className="text-xs text-slate-400 mt-1">List key features separated by commas</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Listing
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="px-6 py-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCar;
