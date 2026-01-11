import { useEffect, useState, useRef } from "react";
import api from "../../api/api";
import PasswordModal from "../../components/PasswordModal/PasswordModal";
import ImageModal from "../../components/ImageModal/ImageModal";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./EventPhotos.css";

const EventPhotos = () => {
  const [photos, setPhotos] = useState([]);
  const [file, setFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchPhotos();
  }, []);

  const fetchPhotos = async () => {
    try {
      const res = await api.get("/events");
      setPhotos(res.data);
    } catch (error) {
      console.error("Error fetching event photos:", error);
    }
  };

  const uploadImage = async () => {
    if (!file) {
      alert("Please select an image first!");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      await api.post("/events/add", formData);
      
      // Show success message
      setUploadSuccess(true);
      
      // Hide success message after 4 seconds
      setTimeout(() => {
        setUploadSuccess(false);
      }, 4000);
      
      setFile(null);
      fetchPhotos();
    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      if (err.response) {
        console.error("BACKEND RESPONSE:", err.response.data);
        alert(err.response.data.error || err.response.data.message);
      } else {
        alert("Network or server error");
      }
    }
  };

  const deleteImage = async () => {
    try {
      await api.delete(`/events/${deleteId}`);
      setDeleteId(null);
      fetchPhotos();
    } catch (error) {
      console.error("Error deleting event photo:", error);
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;

    if (sourceIndex === destinationIndex) return;

    const newPhotos = [...photos];
    const [removed] = newPhotos.splice(sourceIndex, 1);
    newPhotos.splice(destinationIndex, 0, removed);
    setPhotos(newPhotos);
  };

  const handleImageClick = (imageUrl, index) => {
    setCurrentIndex(index);
    setZoomImage(imageUrl);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setShowPassword(true);
    }
  };

  // Handle keyboard navigation when image modal is open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!zoomImage) return;
      
      if (e.key === 'ArrowRight' || e.key === '>') {
        const nextIndex = (currentIndex + 1) % photos.length;
        setCurrentIndex(nextIndex);
        setZoomImage(photos[nextIndex]?.imageUrl);
      } else if (e.key === 'ArrowLeft' || e.key === '<') {
        const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
        setCurrentIndex(prevIndex);
        setZoomImage(photos[prevIndex]?.imageUrl);
      } else if (e.key === 'Escape') {
        setZoomImage(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomImage, currentIndex, photos]);

  const getImageDate = (dateString) => {
    if (!dateString) return "Special Moment";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text) return "Event Memory";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="event-page" ref={containerRef}>
      {/* Header Section */}
      <div className="page-header">
        <h1 className="header-title" style={{
  fontSize: '2.5rem',
  color: '#0a192f', /* Deep blackish-blue */
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
  padding: '10px 0',
  fontWeight: '800',
  letterSpacing: '1px',
  background: 'linear-gradient(to right, #0a192f, #1e3a8a)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  textTransform: 'uppercase',
  margin: '0'
}}>🎉 Event Memories</h1>
        <div className="controls-container">
          <button className="add-btn">
            <label>
              + Add Event Photo
              <input 
                hidden 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
              />
            </label>
          </button>
        </div>
      </div>

      {/* Password Modal for Upload */}
      {showPassword && (
        <PasswordModal
          onClose={() => {
            setShowPassword(false);
            setFile(null);
          }}
          onSuccess={uploadImage}
          title="Upload Event Photo"
          description="Enter password to capture this special moment in our event gallery"
        />
      )}

      {/* Password Modal for Delete */}
      {deleteId && (
        <PasswordModal
          onClose={() => setDeleteId(null)}
          onSuccess={deleteImage}
          title="Delete Event Photo"
          description="Enter password to remove this photo from our event memories"
        />
      )}

      {/* Image Zoom Modal */}
      {zoomImage && (
        <ImageModal 
          image={zoomImage} 
          onClose={() => setZoomImage(null)}
          onPrev={() => {
            const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
            setCurrentIndex(prevIndex);
            setZoomImage(photos[prevIndex]?.imageUrl);
          }}
          onNext={() => {
            const nextIndex = (currentIndex + 1) % photos.length;
            setCurrentIndex(nextIndex);
            setZoomImage(photos[nextIndex]?.imageUrl);
          }}
          currentIndex={currentIndex + 1}
          totalImages={photos.length}
          hasPrev={photos.length > 1}
          hasNext={photos.length > 1}
        />
      )}

      {/* Upload Success Message */}
      {uploadSuccess && (
        <div className="welcome-message">
          <div className="welcome-content">
            <div className="welcome-icon">✨</div>
            <div className="welcome-text">
              <h3>Event Memory Captured!</h3>
              <p>This special moment has been added to our event gallery. 🎊</p>
            </div>
            <div className="welcome-close" onClick={() => setUploadSuccess(false)}>✕</div>
          </div>
        </div>
      )}

      {/* Drag and Drop Photo Grid */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="eventPhotos" direction="horizontal">
          {(provided, snapshot) => (
            <div
              className="photo-grid"
              ref={provided.innerRef}
              {...provided.droppableProps}
            >
              {photos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎉</div>
                  <div className="empty-text">No Event Photos Yet</div>
                  <div className="empty-subtext">Capture your first special event moment!</div>
                  <div className="empty-instruction">
                    Click "Add Event Photo" above to begin your event gallery
                  </div>
                </div>
              ) : (
                photos.map((p, index) => (
                  <Draggable key={p._id} draggableId={p._id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        className={`photo-card ${snapshot.isDragging ? 'dragging' : ''}`}
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        style={{
                          ...provided.draggableProps.style,
                        }}
                      >
                        <img
                          src={p.imageUrl}
                          alt={`Event Memory ${index + 1}`}
                          onClick={() => handleImageClick(p.imageUrl, index)}
                        />
                        
                        <div className="image-info">
                          <div className="image-date">
                            📅 {getImageDate(p.createdAt || p.updatedAt)}
                          </div>
                          <div className="image-title">
                            {truncateText(p.title || `Event Memory ${index + 1}`, 25)}
                          </div>
                        </div>
                        
                        <span
                          className="delete-icon"
                          onClick={() => setDeleteId(p._id)}
                          title="Delete Photo"
                        >
                          🗑
                        </span>
                        
                        <div className="drag-handle" {...provided.dragHandleProps}>
                          ⋮⋮
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};

export default EventPhotos;