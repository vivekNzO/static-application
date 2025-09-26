import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  // Dummy images data - moved to top
  const dummyImages = [
    { id: 1, title: 'Urban Landscape 1', url: 'https://picsum.photos/400/300?random=1' },
    { id: 2, title: 'Urban Landscape 2', url: 'https://picsum.photos/400/300?random=2' },
    { id: 3, title: 'Urban Landscape 3', url: 'https://picsum.photos/400/300?random=3' },
  ];

  // Dropdown options
  const speedOptions = ['1', '2', '3', '4'];
  const distanceOptions = ['0.5 cm', '1 cm', '2 cm', '5 cm'];
  const reverseOptions = ['On', 'Off'];
  const pauseOptions = ['0.5 cm', '1 cm', '2 cm', '5 cm'];

  // State for global controls
  const [speed, setSpeed] = useState('Speed');
  const [distance, setDistance] = useState('1 cm');
  const [reverse, setReverse] = useState('On');
  const [pause, setPause] = useState('1 cm');

  // State for frame-specific settings
  const [frameSettings, setFrameSettings] = useState(
    dummyImages.map(() => ({
      speed: 'Speed',
      distance: '1 cm',
      reverse: 'On',
      pause: '1 cm',
    }))
  );

  // Dropdown and modal states
  const [activeDropdown, setActiveDropdown] = useState({ field: null, context: null });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingImageIndex, setEditingImageIndex] = useState(null);
  const [imageLoadStates, setImageLoadStates] = useState(
    dummyImages.reduce((acc, image) => ({
      ...acc,
      [image.id]: 'loading'
    }), {})
  );
  const dropdownRef = useRef(null);

  // Handle clicks outside dropdowns and Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown({ field: null, context: null });
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        setActiveDropdown({ field: null, context: null });
        if (isEditModalOpen) {
          handleCloseModal();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isEditModalOpen]);

  // Toggle dropdown
  const handleDropdownToggle = (field, context = 'main') => {
    setActiveDropdown((prev) =>
      prev.field === field && prev.context === context
        ? { field: null, context: null }
        : { field, context }
    );
  };

  // Handle option selection for dropdowns
  const handleOptionSelect = (field, value, context = 'main') => {
    if (context === 'modal') {
      setFrameSettings((prev) =>
        prev.map((settings, index) =>
          index === editingImageIndex ? { ...settings, [field]: value } : settings
        )
      );
    } else {
      switch (field) {
        case 'speed':
          setSpeed(value);
          break;
        case 'distance':
          setDistance(value);
          break;
        case 'reverse':
          setReverse(value);
          break;
        case 'pause':
          setPause(value);
          break;
        default:
          break;
      }
    }
    setActiveDropdown({ field: null, context: null });
  };

  // Open/close modal
  const handleEditClick = (imageIndex) => {
    setEditingImageIndex(imageIndex);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setEditingImageIndex(null);
    setActiveDropdown({ field: null, context: null });
  };

  // Handle image load/error
  const handleImageLoad = (imageId) => {
    setImageLoadStates((prev) => ({ ...prev, [imageId]: 'loaded' }));
  };

  const handleImageError = (imageId) => {
    setImageLoadStates((prev) => ({ ...prev, [imageId]: 'error' }));
  };

  // Submit handlers
  const handleModalSubmit = () => {
    console.log(`Frame ${editingImageIndex + 1} settings saved:`, frameSettings[editingImageIndex]);
    alert(
      `Frame ${editingImageIndex + 1} settings saved!\n` +
      `Speed: ${frameSettings[editingImageIndex].speed}\n` +
      `Distance: ${frameSettings[editingImageIndex].distance}\n` +
      `Reverse: ${frameSettings[editingImageIndex].reverse}\n` +
      `Pause: ${frameSettings[editingImageIndex].pause}`
    );
    handleCloseModal();
  };

  const handleSubmit = () => {
    console.log('Global settings saved:', { speed, distance, reverse, pause });
    alert(`Global settings saved!\nSpeed: ${speed}\nDistance: ${distance}\nReverse: ${reverse}\nPause: ${pause}`);
  };

  // Render dropdown component for reusability
  const renderDropdown = (field, value, options, context = 'main') => (
    <div className="control-input-container">
      <div
        className="control-input"
        onClick={() => handleDropdownToggle(field, context)}
        role="button"
        aria-expanded={activeDropdown.field === field && activeDropdown.context === context}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleDropdownToggle(field, context);
          }
        }}
      >
        <span>{value}</span>
        <span className="dropdown-arrow">▼</span>
      </div>
      {activeDropdown.field === field && activeDropdown.context === context && (
        <div className="dropdown-menu" role="listbox">
          {options.map((option) => (
            <div
              key={option}
              className="dropdown-item"
              role="option"
              aria-selected={value === option}
              tabIndex={0}
              onClick={() => handleOptionSelect(field, option, context)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleOptionSelect(field, option, context);
                }
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="app">
      <div className="mobile-container">
        {/* Header Section */}
        <div className="header">
          <div className="profile-picture">
            <div className="profile-image" role="img" aria-label="Profile picture"></div>
          </div>
          <div className="notification-icon" role="button" aria-label="Notifications">
            🔔
          </div>
        </div>

        {/* Image Preview Section */}
        <div className="image-preview-section">
          {dummyImages.map((image, index) => (
            <div key={image.id} className="image-card">
              <div className="image-container">
                {imageLoadStates[image.id] !== 'error' && (
                  <img
                    src={image.url}
                    alt={image.title}
                    className="image-preview"
                    loading="lazy"
                    onLoad={() => handleImageLoad(image.id)}
                    onError={() => handleImageError(image.id)}
                    style={{
                      opacity: imageLoadStates[image.id] === 'loaded' ? '1' : '0',
                      transition: 'opacity 0.3s ease',
                    }}
                  />
                )}
                {imageLoadStates[image.id] === 'error' && (
                  <div className="image-placeholder">
                    <div className="placeholder-content">
                      <div className="placeholder-icon">🏙️</div>
                      <div className="placeholder-text">{image.title}</div>
                    </div>
                  </div>
                )}
              </div>
              <button
                className="edit-button"
                onClick={() => handleEditClick(index)}
                aria-label={`Edit settings for ${image.title}`}
              >
                Edit
              </button>
            </div>
          ))}
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <h3 className="controls-title">Controls</h3>
          <div className="controls-container" ref={dropdownRef}>
            <div className="control-row">
              <label className="control-label">Speed</label>
              {renderDropdown('speed', speed, speedOptions)}
            </div>
            <div className="control-row">
              <label className="control-label">Distance</label>
              {renderDropdown('distance', distance, distanceOptions)}
            </div>
            <div className="control-row">
              <label className="control-label">Reverse</label>
              {renderDropdown('reverse', reverse, reverseOptions)}
            </div>
            <div className="control-row">
              <label className="control-label">Pause</label>
              {renderDropdown('pause', pause, pauseOptions)}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          className="submit-button"
          onClick={handleSubmit}
          aria-label="Submit global settings"
        >
          SUBMIT
        </button>
      </div>

      {/* Frame Editing Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="frame-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-labelledby="frame-title">
            <div className="frame-header">
              <button
                className="back-button"
                onClick={handleCloseModal}
                aria-label="Close modal"
              >
                ←
              </button>
              <h3 className="frame-title" id="frame-title">
                Frame {editingImageIndex + 1}
              </h3>
            </div>

            <div className="frame-controls">
              <div className="control-row">
                <label className="control-label">Speed</label>
                {renderDropdown('speed', frameSettings[editingImageIndex]?.speed, speedOptions, 'modal')}
              </div>
              <div className="control-row">
                <label className="control-label">Distance</label>
                {renderDropdown('distance', frameSettings[editingImageIndex]?.distance, distanceOptions, 'modal')}
              </div>
              <div className="control-row">
                <label className="control-label">Reverse</label>
                {renderDropdown('reverse', frameSettings[editingImageIndex]?.reverse, reverseOptions, 'modal')}
              </div>
              <div className="control-row">
                <label className="control-label">Pause</label>
                {renderDropdown('pause', frameSettings[editingImageIndex]?.pause, pauseOptions, 'modal')}
              </div>
            </div>

            <button
              className="frame-submit-button"
              onClick={handleModalSubmit}
              aria-label={`Submit settings for Frame ${editingImageIndex + 1}`}
            >
              SUBMIT
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;