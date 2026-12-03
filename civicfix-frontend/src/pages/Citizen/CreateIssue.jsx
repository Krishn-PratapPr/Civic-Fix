/**
 * Citizen Create Issue Page (src/pages/Citizen/CreateIssue.jsx)
 *
 * Provides an issue reporting form with interactive Leaflet map pin placement,
 * category selector, priority level, file upload input, spatial duplicate detection modal,
 * and multipart/form-data submission.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import {
  MapPin,
  Upload,
  AlertCircle,
  ArrowLeft,
  Send,
  CheckCircle2,
  AlertTriangle,
  LocateFixed,
  Loader2
} from 'lucide-react';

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

/**
 * Helper child component inside <MapContainer> that smoothly pans and zooms
 * the Leaflet map whenever a geolocation target is triggered.
 */
function MapFlyTo({ flyTarget }) {
  const map = useMap();

  useEffect(() => {
    if (flyTarget?.coords) {
      map.flyTo(flyTarget.coords, 16, { duration: 1.0 });
    }
  }, [flyTarget, map]);

  return null;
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
  const [flyTarget, setFlyTarget] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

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

  // Fetch user's current GPS coordinates via browser Geolocation API
  const handleUseCurrentLocation = (e) => {
    e.stopPropagation();
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser. Please click on the map.');
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const nextPosition = [latitude, longitude];
        setPosition(nextPosition);
        setFlyTarget({ coords: nextPosition, seq: Date.now() });
        setLocating(false);
      },
      (geoError) => {
        let message = 'Unable to retrieve your location. Please click on the map.';
        if (geoError.code === geoError.PERMISSION_DENIED) {
          message = 'Location permission denied. Allow access or click on the map to set a pin.';
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          message = 'Location information is unavailable. Please click on the map to set a pin.';
        } else if (geoError.code === geoError.TIMEOUT) {
          message = 'Location request timed out. Please try again or click on the map.';
        }
        setLocationError(message);
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            to="/citizen"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Report Campus Infrastructure Issue
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Provide issue details and drop a pin on the campus map for accurate dispatch.
          </p>
        </div>

        <span className="self-start sm:self-auto inline-flex items-center text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
          Duplicate Guard Active
        </span>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <span>Issue reported successfully! Redirecting to your dashboard...</span>
        </div>
      )}

      {/* Two-Column Desktop Layout */}
      <form onSubmit={(e) => handleSubmit(e, false)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Fields */}
        <div className="lg:col-span-7 civic-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Issue Details</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Describe what needs repair and attach a photo if available.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
              Issue Title <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Broken ceiling fan in Lab 204"
              className="civic-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
                Department Category <span className="text-red-600">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={fetchingCategories}
                className="civic-input cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.department_name} — {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="civic-input cursor-pointer"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent / Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
              Detailed Description <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, exact room or floor number, and any safety concerns..."
              className="civic-input resize-y"
            />
          </div>

          {/* Photo Upload Dropzone */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
              Photo Evidence <span className="text-[var(--text-secondary)] font-normal">(optional, max 5MB)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[var(--border-subtle)] hover:border-[var(--brand-primary)] bg-[var(--bg-app)] hover:bg-blue-50/40 rounded-xl px-4 py-6 cursor-pointer transition-colors text-center"
            >
              <div className="w-10 h-10 rounded-full bg-white border border-[var(--border-subtle)] flex items-center justify-center text-[var(--brand-primary)] shadow-sm">
                <Upload className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {selectedFile ? selectedFile.name : 'Click to upload photo evidence'}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  PNG, JPG, or WEBP up to 5MB
                </p>
              </div>
            </label>
          </div>

          {filePreview && (
            <div className="flex items-center gap-4 bg-[var(--bg-app)] p-3 rounded-lg border border-[var(--border-subtle)]">
              <img
                src={filePreview}
                alt="Preview"
                className="w-14 h-14 object-cover rounded-lg border border-[var(--border-subtle)] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {selectedFile?.name || 'Attached image preview'}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Ready to upload via Cloudinary on submission
                </p>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button type="submit" disabled={loading} className="civic-btn-primary w-full py-2.5">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Issue Report</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Framed Leaflet Map */}
        <div className="lg:col-span-5 civic-card p-6 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--brand-primary)]" />
                <span>Pin Location</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Click anywhere on the map to set the exact coordinates.
              </p>
            </div>
          </div>

          <div className="h-80 lg:h-96 w-full rounded-xl overflow-hidden border border-[var(--border-subtle)] z-0 relative">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              onMouseDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
              disabled={locating}
              className="absolute top-3 right-3 z-[1000] inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-subtle)] shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {locating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-[var(--brand-primary)] animate-spin shrink-0" />
                  <span>Locating...</span>
                </>
              ) : (
                <>
                  <LocateFixed className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                  <span>Use Current Location</span>
                </>
              )}
            </button>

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
              <MapFlyTo flyTarget={flyTarget} />
            </MapContainer>
          </div>

          {locationError && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg text-xs flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-red-600 mt-0.5 shrink-0" />
              <span>{locationError}</span>
            </div>
          )}

          <div className="bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Selected Coordinates</span>
            <span className="font-mono font-medium text-[var(--text-primary)]">
              {position[0].toFixed(5)}, {position[1].toFixed(5)}
            </span>
          </div>
        </div>
      </form>

      {/* Duplicate Warning Modal */}
      {duplicateWarning && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="civic-card w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Potential Duplicate Issue Detected
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  An active issue in the same category already exists near this location.
                </p>
              </div>
            </div>

            <div className="bg-[var(--bg-app)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-1.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Existing Issue #{duplicateWarning.id}: "{duplicateWarning.title}"
              </p>
              <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
                <span>
                  Status:{' '}
                  <strong className="text-amber-800">{duplicateWarning.status}</strong>
                </span>
                <span>
                  Reporter:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {duplicateWarning.reporter_name}
                  </strong>
                </span>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Submitting multiple reports for the same problem can slow down maintenance dispatch.
              Would you still like to submit a new ticket?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDuplicateWarning(null)}
                className="civic-btn-secondary text-xs py-2 px-3.5"
              >
                Cancel & Edit
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(null, true)}
                className="inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 shadow-sm transition-colors"
              >
                Submit Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateIssue;
