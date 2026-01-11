import { useEffect, useState, useRef } from "react";
import api from "../../api/api";
import PasswordModal from "../../components/PasswordModal/PasswordModal";
import ImageModal from "../../components/ImageModal/ImageModal";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./FamilyPhotos.css";

const FamilyPhotos = () => {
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
      const res = await api.get("/family");
      setPhotos(res.data);
    } catch (error) {
      console.error("Error fetching photos:", error);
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
      await api.post("/family/add", formData);
      
      // Show success message
      setUploadSuccess(true);
      
      // Hide success message after 4 seconds
      setTimeout(() => {
        setUploadSuccess(false);
      }, 4000);
      
      setFile(null);
      fetchPhotos();
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  const deleteImage = async () => {
    try {
      await api.delete(`/family/${deleteId}`);
      setDeleteId(null);
      fetchPhotos();
    } catch (error) {
      console.error("Error deleting image:", error);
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

  // Handle keyboard navigation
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
    if (!dateString) return "Unknown date";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text) return "Family Memory";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="family-page" ref={containerRef}>
      {/* Header Section */}
      <div className="page-header">
        <h1 className="header-title" style={{
          fontSize: '2.5rem',
          color: '#0a192f',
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
        }}>
          📸 Family Memories
        </h1>
        <div className="controls-container">
          <button className="add-btn">
            <label>
              📁 Add Family Photo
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
          title="Upload Family Photo"
          description="Enter password to add this precious memory to our family collection"
        />
      )}

      {/* Password Modal for Delete */}
      {deleteId && (
        <PasswordModal
          onClose={() => setDeleteId(null)}
          onSuccess={deleteImage}
          title="Delete Photo"
          description="Enter password to remove this photo from our family album"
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
            <div className="welcome-icon">🎉</div>
            <div className="welcome-text">
              <h3>Welcome to Our Beautiful Family!</h3>
              <p>Your precious memory has been added to our family treasure chest. 💖</p>
            </div>
            <div className="welcome-close" onClick={() => setUploadSuccess(false)}>✕</div>
          </div>
        </div>
      )}

      {/* Drag and Drop Photo Grid */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="familyPhotos" direction="horizontal">
          {(provided, snapshot) => (
            <div
              className="photo-grid"
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{
                backgroundColor: snapshot.isDraggingOver ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                border: snapshot.isDraggingOver ? '2px dashed #3498db' : 'none',
                borderRadius: snapshot.isDraggingOver ? '20px' : '0',
                minHeight: snapshot.isDraggingOver ? '400px' : 'auto',
              }}
            >
              {photos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📷</div>
                  <div className="empty-text">No Family Photos Yet</div>
                  <div className="empty-subtext">Add your first precious family memory!</div>
                  <div className="empty-instruction">
                    Click "Add Family Photo" above to begin building your family album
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
                          zIndex: snapshot.isDragging ? 1000 : 1,
                        }}
                      >
                        <div className="image-container">
                          <img
                            src={p.imageUrl}
                            alt={`Family Memory ${index + 1}`}
                            onClick={() => handleImageClick(p.imageUrl, index)}
                          />
                          <div className="image-info">
                            <div className="image-date">
                              📅 {getImageDate(p.createdAt || p.updatedAt)}
                            </div>
                            <div className="image-title">
                              {truncateText(p.title || `Memory ${index + 1}`, 25)}
                            </div>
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

      {/* Mobile Floating Action Button */}
      <div className="fab" onClick={() => document.querySelector('.add-btn input').click()}>
        +
      </div>
    </div>
  );
};

export default FamilyPhotos;