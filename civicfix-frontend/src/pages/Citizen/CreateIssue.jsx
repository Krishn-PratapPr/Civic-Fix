/**
 * Citizen Create Issue Page (src/pages/Citizen/CreateIssue.jsx)
 * 
 * Provides an issue reporting form with interactive Leaflet map pin placement,
 * category selector, priority level, file upload input, spatial duplicate detection modal,
 * and multipart/form-data submission.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { MapPin, Upload, AlertCircle, ArrowLeft, Send, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DEFAULT_CENTER = [27.2140, 77.9460];

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    }
  });

  return position === null ? null : <Marker position={position} />;
}

const CreateIssue = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('medium');
  const [categories, setCategories] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [position, setPosition] = useState(DEFAULT_CENTER);
  
  const [loading, setLoading] = useState(false);
  const [fetchingCategories, setFetchingCategories] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Duplicate Warning Modal State
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/issues/categories');
        if (response.data.success) {
          setCategories(response.data.categories || []);
          if (response.data.categories.length > 0) {
            setCategoryId(response.data.categories[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
        setError('Failed to load issue categories from server.');
      } finally {
        setFetchingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB.');
        return;
      }
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  // Form Submit Handler
  const handleSubmit = async (e, confirmDuplicate = false) => {
    if (e) e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !categoryId) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category_id', categoryId);
      formData.append('priority', priority);
      formData.append('latitude', position[0].toFixed(6));
      formData.append('longitude', position[1].toFixed(6));

      if (confirmDuplicate) {
        formData.append('confirm_duplicate', 'true');
      }

      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const response = await api.post('/issues', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        if (response.data.isDuplicateWarning && !confirmDuplicate) {
          // Trigger Duplicate Warning Modal
          setDuplicateWarning(response.data.duplicateIssue);
        } else {
          setDuplicateWarning(null);
          setSuccess(true);
          setTimeout(() => {
            navigate('/citizen');
          }, 1500);
        }
      } else {
        setError(response.data.message || 'Failed to submit issue.');
      }
    } catch (err) {
      console.error('Submit issue error:', err);
      setError(err.response?.data?.message || 'Server error while reporting issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/citizen"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <span className="text-xs text-amber-400 font-mono">Layer 6 Duplicate Guard</span>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl relative">
        <div className="space-y-2 mb-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">Report Campus Infrastructure Issue</h1>
          <p className="text-xs text-slate-400">Fill details below and click on map location to place exact problem marker.</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs flex items-start space-x-3">
            <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs flex items-start space-x-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <span>Issue reported successfully! Redirecting to your dashboard...</span>
          </div>
        )}

        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Issue Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Broken fan in Lab 204"
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Department Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={fetchingCategories}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.department_name} — {cat.category_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent / Emergency</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Upload Photo Evidence
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl px-3.5 py-2 text-xs text-slate-300 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="truncate max-w-[200px]">
                    {selectedFile ? selectedFile.name : 'Choose Image (JPG, PNG)...'}
                  </span>
                  <Upload className="w-4 h-4 text-indigo-400 shrink-0" />
                </label>
              </div>
            </div>
          </div>

          {filePreview && (
            <div className="flex items-center space-x-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <img src={filePreview} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-slate-700" />
              <div>
                <p className="text-xs font-semibold text-slate-200">Attached Image Preview</p>
                <p className="text-[10px] text-slate-400">Ready to stream to Cloudinary storage on submit</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Detailed Description <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, exact room/floor number, and severity..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-indigo-400" />
                <span>Click Map to Set Geolocation</span>
              </label>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                Lat: {position[0].toFixed(5)}, Lng: {position[1].toFixed(5)}
              </span>
            </div>

            <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-800 shadow-inner z-0 relative">
              <MapContainer
                center={DEFAULT_CENTER}
                zoom={16}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 shadow-lg shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Issue Report</span>
              </>
            )}
          </button>

        </form>

      </div>

      {/* Duplicate Warning Modal */}
      {duplicateWarning && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 space-y-4 border-amber-500/40 relative">
            <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-800 pb-3">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-white">Potential Duplicate Issue Detected</h3>
                <p className="text-xs text-slate-400">An active issue with the same category exists near this location.</p>
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <p className="font-semibold text-slate-200">
                Existing Issue #{duplicateWarning.id}: "{duplicateWarning.title}"
              </p>
              <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
                <span>Status: <strong className="text-amber-400">{duplicateWarning.status}</strong></span>
                <span>Reporter: <strong className="text-slate-300">{duplicateWarning.reporter_name}</strong></span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Submitting multiple duplicate reports for the exact same problem can slow down maintenance dispatch. Would you still like to submit a new ticket anyway?
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDuplicateWarning(null)}
                className="text-xs font-semibold px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              >
                Cancel & Edit
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(null, true)}
                className="text-xs font-semibold px-4 py-2.5 rounded-xl text-white bg-amber-600 hover:bg-amber-500 shadow-md transition-colors"
              >
                Submit Issue Anyway
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default CreateIssue;
