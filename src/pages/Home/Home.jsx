import { useEffect, useRef, useState } from "react";
import "./Home.css";
import grannyImg from "../../assets/granny.jpg";
import grandmotherImg from "../../assets/grandmother.jpg";
import homeMusic from "../../assets/home-music.mp3";

function Home() {
  const audioRef = useRef(null);
  const [play, setPlay] = useState(false);
  const [showCurtain, setShowCurtain] = useState(true);
  const [celebrationElements, setCelebrationElements] = useState([]);
  const [imageHover, setImageHover] = useState({ grandpa: false, grandma: false });
  const [isMobile, setIsMobile] = useState(false);

  // 🔹 Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 🔹 Music control (existing)
  useEffect(() => {
    if (!audioRef.current) return;
    play ? audioRef.current.play().catch(() => {}) : audioRef.current.pause();
  }, [play]);

  // 🔹 Cleanup music (existing)
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  // 🔹 Curtain auto close
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowCurtain(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  // 🎉 Create celebration elements
  useEffect(() => {
    if (showCurtain) return;

    const createSparkle = () => {
      const colors = ['#FFD700', '#FF69B4', '#87CEEB', '#98FB98', '#DDA0DD', '#FF6347', '#FF1493', '#00FFFF'];
      const sparkle = {
        id: Date.now() + Math.random(),
        type: 'sparkle',
        color: colors[Math.floor(Math.random() * colors.length)],
        left: Math.random() * 100 + '%',
        top: Math.random() * 100 + '%',
        size: Math.random() * 8 + 6,
      };
      return sparkle;
    };

    const createBalloon = () => {
      const colors = ['#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0', '#118AB2', '#EF476F', '#FFD166', '#26547C'];
      const balloon = {
        id: Date.now() + Math.random(),
        type: 'balloon',
        color: colors[Math.floor(Math.random() * colors.length)],
        left: Math.random() * 100 + '%',
        delay: Math.random() * 5,
        shape: Math.random() > 0.5 ? 'circle' : 'oval',
      };
      return balloon;
    };

    const createHeart = () => {
      const hearts = ['❤️', '💖', '💗', '💓', '💞', '💕', '💘', '💝'];
      const heart = {
        id: Date.now() + Math.random(),
        type: 'heart',
        emoji: hearts[Math.floor(Math.random() * hearts.length)],
        left: Math.random() * 100 + '%',
        delay: Math.random() * 3,
        size: Math.random() * 20 + 20,
      };
      return heart;
    };

    const createConfetti = () => {
      const shapes = ['circle', 'square', 'triangle'];
      const colors = ['#FF9A8B', '#FF6B8B', '#FF97B7', '#FF5858', '#FF8E53', '#FFBF00', '#9B5DE5', '#00F5D4'];
      const confetti = {
        id: Date.now() + Math.random(),
        type: 'confetti',
        color: colors[Math.floor(Math.random() * colors.length)],
        left: Math.random() * 100 + '%',
        rotation: Math.random() * 360,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      };
      return confetti;
    };

    const createFlower = () => {
      const colors = ['#FF69B4', '#FFD700', '#98FB98', '#87CEEB', '#DDA0DD'];
      const flower = {
        id: Date.now() + Math.random(),
        type: 'flower',
        color: colors[Math.floor(Math.random() * colors.length)],
        left: Math.random() * 100 + '%',
        top: Math.random() * 100 + '%',
        petals: Math.floor(Math.random() * 6) + 5,
      };
      return flower;
    };

    const createOrbitalParticle = (centerX, centerY, radius, angle) => {
      const colors = ['#FF4081', '#3F51B5', '#FF9800', '#4CAF50', '#E91E63'];
      return {
        id: Date.now() + Math.random(),
        type: 'orbital',
        color: colors[Math.floor(Math.random() * colors.length)],
        centerX,
        centerY,
        radius,
        angle,
        size: Math.random() * 8 + 4,
      };
    };

    // Initial batch of celebration elements
    const initialElements = [
      ...Array(30).fill().map(createSparkle),
      ...Array(12).fill().map(createBalloon),
      ...Array(15).fill().map(createHeart),
      ...Array(25).fill().map(createConfetti),
      ...Array(10).fill().map(createFlower),
      // Orbital particles around grandpa (position: ~30% from left)
      ...Array(8).fill().map((_, i) => createOrbitalParticle(30, 50, 180, (i / 8) * Math.PI * 2)),
      // Orbital particles around grandma (position: ~70% from left)
      ...Array(8).fill().map((_, i) => createOrbitalParticle(70, 50, 180, (i / 8) * Math.PI * 2)),
    ];

    setCelebrationElements(initialElements);

    // Continuously add new elements
    const interval = setInterval(() => {
      const newElements = [
        createSparkle(),
        Math.random() > 0.6 ? createBalloon() : null,
        Math.random() > 0.4 ? createHeart() : null,
        Math.random() > 0.2 ? createConfetti() : null,
        Math.random() > 0.8 ? createFlower() : null,
      ].filter(Boolean);

      setCelebrationElements(prev => {
        const updated = [...prev, ...newElements];
        return updated.slice(-150);
      });
    }, 400);

    return () => clearInterval(interval);
  }, [showCurtain]);

  // 🎉 Remove celebration elements after animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCelebrationElements(prev => 
        prev.filter(el => Date.now() - el.id < 12000)
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Create rotating halo effect for images
  const HaloEffect = ({ color1, color2, size = 350 }) => {
    const [rotation, setRotation] = useState(0);
    
    useEffect(() => {
      const interval = setInterval(() => {
        setRotation(prev => (prev + 1) % 360);
      }, 30);
      return () => clearInterval(interval);
    }, []);

    return (
      <div 
        className="image-halo"
        style={{
          position: 'absolute',
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          background: `conic-gradient(from ${rotation}deg, 
            ${color1} 0%, ${color2} 30%, transparent 40%, 
            ${color1} 70%, ${color2} 100%)`,
          opacity: 0.6,
          filter: 'blur(10px)',
          zIndex: -1,
          animation: 'pulseGlow 3s ease-in-out infinite',
        }}
      />
    );
  };

  // Create floating emojis around images
  const FloatingEmojis = ({ count = 8, radius = 200 }) => {
    const emojis = ['🌟', '✨', '💫', '🎊', '🎉', '🎇', '🎆', '🪩', '💎', '💍'];
    
    return (
      <>
        {Array.from({ length: count }).map((_, i) => {
          const angle = (i / count) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          
          return (
            <div
              key={i}
              className="orbiting-emoji"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                fontSize: '24px',
                transform: `translate(${x}px, ${y}px) rotate(${angle}rad)`,
                animation: `orbit ${10 + i * 2}s linear infinite`,
                zIndex: 2,
              }}
            >
              {emojis[i % emojis.length]}
            </div>
          );
        })}
      </>
    );
  };

  return (
    <div className="home-container">
      {/* 🌈 Welcome Curtain Overlay */}
      {showCurtain && (
        <div className="welcome-curtain">
          <div className="curtain-text">Welcome 💖</div>
        </div>
      )}

      {/* 🎵 Music */}
      <audio ref={audioRef} loop src={homeMusic} />

      {/* 🎶 Music Button with enhanced style */}
      <button 
        className="music-btn" 
        onClick={() => setPlay(!play)}
        style={{
          background: play ? 
            'linear-gradient(45deg, #FF4081, #7B1FA2)' : 
            'linear-gradient(45deg, #4CAF50, #2196F3)',
          fontSize: '20px',
          boxShadow: '0 0 20px rgba(255, 64, 129, 0.5)',
          transition: 'all 0.3s ease',
        }}
      >
        {play ? "⏸️" : "🎵"}
      </button>

      {/* 🎉 Celebration Elements */}
      {celebrationElements.map(element => {
        switch (element.type) {
          case 'sparkle':
            return (
              <div
                key={element.id}
                className="sparkle"
                style={{
                  left: element.left,
                  top: element.top,
                  backgroundColor: element.color,
                  width: `${element.size}px`,
                  height: `${element.size}px`,
                  animationDelay: `${Math.random() * 2}s`,
                  boxShadow: `0 0 15px ${element.color}`,
                }}
              />
            );
          case 'balloon':
            return (
              <div
                key={element.id}
                className="balloon"
                style={{
                  left: element.left,
                  backgroundColor: element.color,
                  animationDelay: `${element.delay}s`,
                  borderRadius: element.shape === 'oval' ? '50% 50% 50% 50% / 60% 60% 40% 40%' : '50%',
                  boxShadow: `0 10px 20px rgba(0,0,0,0.2)`,
                }}
              />
            );
          case 'heart':
            return (
              <div
                key={element.id}
                className="floating-heart"
                style={{
                  left: element.left,
                  animationDelay: `${element.delay}s`,
                  fontSize: `${element.size}px`,
                  filter: 'drop-shadow(0 0 5px rgba(255,20,147,0.5))',
                }}
              >
                {element.emoji}
              </div>
            );
          case 'confetti':
            return (
              <div
                key={element.id}
                className="confetti"
                style={{
                  left: element.left,
                  backgroundColor: element.color,
                  transform: `rotate(${element.rotation}deg)`,
                  animationDelay: `${Math.random() * 2}s`,
                  borderRadius: element.shape === 'circle' ? '50%' : 
                              element.shape === 'triangle' ? '50% 50% 0' : '10%',
                  clipPath: element.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'none',
                }}
              />
            );
          case 'flower':
            return (
              <div
                key={element.id}
                className="flower"
                style={{
                  position: 'absolute',
                  left: element.left,
                  top: element.top,
                  width: '30px',
                  height: '30px',
                  background: `radial-gradient(circle at 30% 30%, 
                    ${element.color} 20%, transparent 70%)`,
                  borderRadius: '50%',
                  animation: 'flowerBloom 4s ease-in-out infinite',
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            );
          case 'orbital':
            const x = element.centerX + Math.cos(element.angle) * element.radius;
            const y = element.centerY + Math.sin(element.angle) * element.radius;
            return (
              <div
                key={element.id}
                className="orbital-particle"
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${element.size}px`,
                  height: `${element.size}px`,
                  backgroundColor: element.color,
                  borderRadius: '50%',
                  boxShadow: `0 0 10px ${element.color}`,
                  animation: `orbitParticle ${15 + Math.random() * 10}s linear infinite`,
                }}
              />
            );
          default:
            return null;
        }
      })}

      {/* 👨‍👩‍👧 Family Images with Enhanced Effects */}
      <div className="family-section">
        {/* Grand Father */}
        <div 
          className="image-card large"
          onMouseEnter={() => setImageHover(prev => ({ ...prev, grandpa: true }))}
          onMouseLeave={() => setImageHover(prev => ({ ...prev, grandpa: false }))}
          style={{ position: 'relative' }}
        >
          <div style={{ position: 'relative', zIndex: 3 }}>
            {/* Colorful Halos */}
            <HaloEffect color1="#FF4081" color2="#FF9800" size={340} />
            <HaloEffect color1="#3F51B5" color2="#00BCD4" size={360} />
            
            {/* Floating Emojis */}
            <FloatingEmojis count={8} radius={160} />
            
            {/* Image with enhanced border */}
            <div style={{
              position: 'relative',
              borderRadius: '50%',
              padding: '8px',
              background: 'linear-gradient(45deg, #FF4081, #FF9800, #3F51B5)',
              boxShadow: imageHover.grandpa ? 
                '0 0 40px rgba(255, 64, 129, 0.8), 0 0 60px rgba(255, 152, 0, 0.6)' :
                '0 0 20px rgba(63, 81, 181, 0.5)',
              transition: 'all 0.5s ease',
            }}>
              <img 
                src={grannyImg} 
                alt="Grand Father" 
                style={{
                  border: '8px solid white',
                  boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)',
                }}
              />
            </div>
            
            {/* Crown effect */}
            <div style={{
              position: 'absolute',
              top: '-40px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '48px',
              animation: 'crownGlow 2s ease-in-out infinite',
              filter: 'drop-shadow(0 0 10px gold)',
              zIndex: 4,
            }}>
              👑
            </div>
          </div>
          <p style={{
            fontSize: '28px',
            fontWeight: '800',
            marginTop: '24px',
            background: 'linear-gradient(45deg, #FF4081, #FF9800)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
          }}>
            Grand Father
          </p>
        </div>

        {/* Love Symbol */}
        <div className="love-symbol" style={{
          fontSize: '120px',
          filter: 'drop-shadow(0 0 20px #FF4081)',
          animation: 'heartBeat 1.2s ease-in-out infinite',
        }}>
          ❤️
        </div>

        {/* Grand Mother */}
        <div 
          className="image-card large"
          onMouseEnter={() => setImageHover(prev => ({ ...prev, grandma: true }))}
          onMouseLeave={() => setImageHover(prev => ({ ...prev, grandma: false }))}
          style={{ position: 'relative' }}
        >
          <div style={{ position: 'relative', zIndex: 3 }}>
            {/* Colorful Halos */}
            <HaloEffect color1="#9C27B0" color2="#E91E63" size={340} />
            <HaloEffect color1="#4CAF50" color2="#8BC34A" size={360} />
            
            {/* Floating Emojis */}
            <FloatingEmojis count={8} radius={160} />
            
            {/* Image with enhanced border */}
            <div style={{
              position: 'relative',
              borderRadius: '50%',
              padding: '8px',
              background: 'linear-gradient(45deg, #9C27B0, #E91E63, #4CAF50)',
              boxShadow: imageHover.grandma ? 
                '0 0 40px rgba(156, 39, 176, 0.8), 0 0 60px rgba(233, 30, 99, 0.6)' :
                '0 0 20px rgba(76, 175, 80, 0.5)',
              transition: 'all 0.5s ease',
            }}>
              <img 
                src={grandmotherImg} 
                alt="Grand Mother" 
                style={{
                  border: '8px solid white',
                  boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)',
                }}
              />
            </div>
            
            {/* Flower crown effect */}
            <div style={{
              position: 'absolute',
              top: '-40px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '48px',
              animation: 'flowerSpin 3s linear infinite',
              filter: 'drop-shadow(0 0 10px #FF4081)',
              zIndex: 4,
            }}>
              🌸
            </div>
          </div>
          <p style={{
            fontSize: '28px',
            fontWeight: '800',
            marginTop: '24px',
            background: 'linear-gradient(45deg, #9C27B0, #E91E63)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
          }}>
            Grand Mother
          </p>
        </div>
      </div>

      {/* Celebration Text Banner - Only shown on desktop */}
      {!isMobile && (
        <div className="celebration-banner">
          💖 Celebrating Family Love 💖
        </div>
      )}

      {/* Celebration Text Banner - Mobile version (smaller and positioned differently) */}
      {isMobile && (
        <div className="celebration-banner-mobile">
          💖 Family Love 💖
        </div>
      )}
    </div>
  );
}

export default Home;