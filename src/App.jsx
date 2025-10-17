import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Download, Brush, Eraser, Loader, Zap, Image, Type, Focus, Link } from 'lucide-react'; 

// Main App Component
const App = () => {
  // State untuk kontrol menggambar
  const [color, setColor] = useState('#06B6D4'); // Default warna Cyan (Neon)
  const [lineWidth, setLineWidth] = useState(5); 
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentMode, setCurrentMode] = useState('draw'); // 'draw' atau 'erase'

  // State BARU untuk Latar Belakang Kustom
  const [backgroundImage, setBackgroundImage] = useState(null);
  
  // State untuk simulasi fitur AI
  const [isLoading, setIsLoading] = useState(false);
  const [featureResult, setFeatureResult] = useState({ visible: false, message: '', color: '' });
  
  // Ref untuk elemen canvas dan konteks (context) 2D
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  // Ref BARU untuk input file
  const fileInputRef = useRef(null); 

  // --- Style CSS MURNI untuk tampilan Neon (Diperbarui dengan tombol kece) ---
  const NeonStyles = () => (
    <style jsx="true">{`
      /* Variable Warna Neon */
      :root {
        --neon-cyan: #06b6d4;
        --neon-fuchsia: #d946ef;
        --neon-lime: #a3e635;
        --bg-dark: #020617; /* slate-950 */
        --bg-mid: #1E293B; /* slate-800 */
        --text-light: #E2E8F0; /* gray-200 */
        --text-secondary: #94A3B8; /* slate-400 */
      }

      .app-container {
        min-height: 100vh;
        padding: 1rem;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
        display: flex;
        flex-direction: column;
        background-color: var(--bg-dark);
        color: var(--text-light);
      }

      /* Header */
      .app-header {
        font-size: 2.5rem; 
        font-weight: 900; 
        color: var(--neon-cyan);
        margin-bottom: 0.5rem;
        text-align: center;
        letter-spacing: 0.15em;
        text-shadow: 0 0 10px rgba(6, 182, 212, 0.9);
      }
      
      /* Running Text (Tulisan Berjalan) */
      @keyframes scroll-text {
        0% { transform: translateX(100%); }
        100% { transform: translateX(-100%); }
      }

      .running-text-wrapper {
        overflow: hidden;
        white-space: nowrap;
        margin-bottom: 1.5rem;
        padding: 0.25rem 0;
        border-top: 1px solid rgba(217, 70, 239, 0.5);
        border-bottom: 1px solid rgba(217, 70, 239, 0.5);
        background-color: rgba(30, 41, 59, 0.3);
      }

      .running-text {
        display: inline-block;
        font-size: 0.875rem; 
        font-weight: 500;
        color: var(--neon-lime);
        text-transform: uppercase; 
        animation: scroll-text 30s linear infinite; 
        padding-left: 100%; 
        letter-spacing: 0.05em;
      }
      
      /* Control Panel */
      .control-panel {
        background-color: rgba(30, 41, 59, 0.9); 
        backdrop-filter: blur(10px);
        padding: 1.5rem;
        border-radius: 1rem;
        box-shadow: 0 0 25px rgba(0, 0, 0, 0.7);
        margin-bottom: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }
      
      /* Control Group Divider */
      .control-group-top {
        display: flex;
        flex-wrap: wrap;
        gap: 1.25rem;
        align-items: center;
        justify-content: center;
        border-bottom: 2px solid rgba(6, 182, 212, 0.5);
        padding-bottom: 1.25rem;
      }

      /* Mode Switch */
      .mode-switch {
        display: flex;
        background-color: #0F172A; 
        border-radius: 0.75rem;
        padding: 0.35rem;
        box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.9);
      }
      .mode-button {
        padding: 0.6rem 1.2rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        border-radius: 0.6rem;
        font-size: 0.9rem;
        font-weight: 600; 
        transition: all 200ms ease-in-out;
        cursor: pointer;
        border: none;
        text-transform: uppercase;
      }
      
      /* NEON BUTTONS - KECE STYLE */
      .btn-base {
          padding: 0.6rem 1.2rem;
          font-size: 0.9rem;
          font-weight: 700;
          text-transform: uppercase;
          border: 2px solid;
          border-radius: 0.75rem;
          transition: all 0.2s ease-in-out;
          cursor: pointer;
          background: transparent;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          white-space: nowrap;
      }
      
      /* CYAN Variant - Primary Action */
      .btn-neon-cyan {
          border-color: var(--neon-cyan);
          color: var(--neon-cyan);
          box-shadow: 0 0 5px rgba(6, 182, 212, 0.5);
      }
      .btn-neon-cyan:hover:not(:disabled) {
          color: var(--bg-dark);
          background-color: var(--neon-cyan);
          box-shadow: 0 0 15px var(--neon-cyan), 0 0 30px var(--neon-cyan);
          transform: scale(1.05);
      }

      /* FUCHSIA Variant - Secondary/AI Action */
      .btn-neon-fuchsia {
          border-color: var(--neon-fuchsia);
          color: var(--neon-fuchsia);
          box-shadow: 0 0 5px rgba(217, 70, 239, 0.5);
      }
      .btn-neon-fuchsia:hover:not(:disabled) {
          color: var(--bg-dark);
          background-color: var(--neon-fuchsia);
          box-shadow: 0 0 15px var(--neon-fuchsia), 0 0 30px var(--neon-fuchsia);
          transform: scale(1.05);
      }
      
      /* DISABLED STATE (Formal/System Down) */
      .btn-base:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: #0F172A; 
          box-shadow: none;
          transform: none;
          border-color: var(--text-secondary);
          color: var(--text-secondary);
      }


      /* AI Toolkit Header (Diperbarui) */
      .ai-header {
        font-size: 1.4rem;
        font-weight: 900;
        color: var(--neon-fuchsia);
        margin-bottom: 0.75rem;
        text-align: center;
        letter-spacing: 0.15em;
      }

      /* Canvas Area (Diperbarui) */
      .canvas-wrapper {
        flex-grow: 1;
        width: 100%;
        max-width: 80rem; 
        margin: 0 auto;
        border-radius: 1rem;
        background-color: #0F172A; 
        border: 5px solid var(--neon-fuchsia);
        box-shadow: 0 0 20px rgba(217, 70, 239, 1);
        position: relative;
        overflow: hidden;
        min-height: 500px;
      }
      
      .canvas-element {
        width: 100%;
        height: 100%;
      }

      /* Footer */
      .app-footer {
        text-align: center;
        color: var(--text-secondary);
        font-size: 0.875rem; 
        margin-top: 1rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      
      /* Tambahan: Styling pesan pop-up */
      @keyframes neon-glow {
          0%, 100% { box-shadow: 0 0 5px currentColor, 0 0 10px currentColor; }
          50% { box-shadow: 0 0 8px currentColor, 0 0 15px currentColor; }
      }

      .message-box {
          position: absolute; 
          top: 50%; 
          left: 50%; 
          transform: translate(-50%, -50%); 
          zIndex: 10;
          pointer-events: none; /* MEMASTIKAN POPUP TIDAK MENGHALANGI KLIK DI BELAKANGNYA */
      }
      
      .message-content {
          padding: 1rem 1.5rem;
          font-weight: bold;
          border-radius: 0.5rem;
          text-transform: uppercase;
          animation: neon-glow 1.5s ease-in-out infinite alternate;
          border: 1px solid;
          background-color: rgba(30, 41, 59, 0.95);
      }

      .message-cyan {
          color: var(--neon-cyan);
          border-color: var(--neon-cyan);
      }
      .message-fuchsia {
          color: var(--neon-fuchsia);
          border-color: var(--neon-fuchsia);
      }
      .message-lime {
          color: var(--neon-lime);
          border-color: var(--neon-lime);
      }
    `}</style>
  );
  
  // Fungsi untuk menggambar latar belakang kustom
  const drawBackgroundImage = useCallback((ctx, canvas, img) => {
    if (img) {
        // Clear canvas agar gambar baru bisa ditaruh
        ctx.clearRect(0, 0, canvas.width, canvas.height); 
        
        // Hitung rasio untuk memastikan gambar mengisi canvas tanpa distorsi
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio = Math.max(hRatio, vRatio); // Max untuk 'cover' effect
        
        const centerShiftX = (canvas.width - img.width * ratio) / 2;
        const centerShiftY = (canvas.height - img.height * ratio) / 2;
        
        // Gambar latar belakang
        ctx.drawImage(img, 
            0, 0, img.width, img.height, 
            centerShiftX, centerShiftY, img.width * ratio, img.height * ratio);
            
        // Atur ulang mode komposisi global untuk menggambar normal
        ctx.globalCompositeOperation = currentMode === 'erase' ? 'destination-out' : 'source-over';
    }
  }, [currentMode]);


  // --- 1. SETUP CANVAS & RESIZE ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctxRef.current = ctx;
    }

    const handleResize = () => {
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      
      // Ambil gambar yang sudah ada (garis gambar pengguna)
      tempCtx.drawImage(canvas, 0, 0);

      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      
      // ** GAMBAR ULANG LATAR BELAKANG JIKA ADA **
      if (backgroundImage) {
          drawBackgroundImage(ctx, canvas, backgroundImage);
      } else {
          // Clear jika tidak ada latar belakang (kembali ke default)
          ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      // Gambar ulang garis pengguna
      ctx.drawImage(tempCanvas, 0, 0, canvas.width, canvas.height);
      
      // Atur ulang properti menggambar
      ctx.lineCap = 'round';
      ctx.strokeStyle = currentMode === 'erase' ? '#1E293B' : color;
      ctx.lineWidth = lineWidth;
      ctx.globalCompositeOperation = currentMode === 'erase' ? 'destination-out' : 'source-over';
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [backgroundImage, color, lineWidth, currentMode, drawBackgroundImage]); 

  // --- 2. UPDATE CONTEXT WHEN CONTROLS CHANGE ---
  useEffect(() => {
    const ctx = ctxRef.current;
    if (ctx) {
      const currentStrokeStyle = currentMode === 'erase' ? '#1E293B' : color; 
      ctx.strokeStyle = currentStrokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.globalCompositeOperation = currentMode === 'erase' ? 'destination-out' : 'source-over';
    }
  }, [color, lineWidth, currentMode]);

  // Fungsi utilitas untuk mendapatkan posisi (mendukung Mouse dan Touch)
  const getCoordinates = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    let clientX, clientY;
    
    if (event.touches && event.touches.length > 0) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = event.clientX;
      clientY = event.clientY;
    }
    
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  // --- 3. DRAWING LOGIC ---
  const startDrawing = useCallback((event) => {
    event.preventDefault(); // Mencegah scrolling pada touch
    const ctx = ctxRef.current;
    if (!ctx) return;

    const { x, y } = getCoordinates(event);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  }, []);

  const draw = useCallback((event) => {
    if (!isDrawing) return;
    event.preventDefault(); // Mencegah scrolling pada touch
    const ctx = ctxRef.current;
    if (!ctx) return;

    const { x, y } = getCoordinates(event);
    
    ctx.lineTo(x, y);
    ctx.stroke();
  }, [isDrawing]);

  const stopDrawing = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    ctx.closePath();
    setIsDrawing(false);
  }, []);

  // --- 4. CONTROL FUNCTIONS ---

  const clearCanvas = () => {
    console.log('Action: Clear Canvas initiated.'); // DEBUG LOG
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (canvas && ctx) {
      // Clear gambar pengguna
      ctx.globalCompositeOperation = 'source-over'; // Kembalikan ke normal sebelum clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Jika ada background, gambar ulang background setelah clear garis pengguna
      if (backgroundImage) {
        drawBackgroundImage(ctx, canvas, backgroundImage);
      }
      
      // Tampilkan pesan
      showTempMessage('Sistem di-inisialisasi ulang.', 'cyan');
    }
  };

  const downloadCanvas = () => {
    console.log('Action: Download PNG initiated.'); // DEBUG LOG
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = imageURL;
    link.download = 'cyberpunk_creation.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showTempMessage('Data disimpan ke unit lokal.', 'lime');
  };
  
  const showTempMessage = (message, color) => {
    setFeatureResult({ visible: true, message: message, color: color });
    setTimeout(() => {
        setFeatureResult(prev => ({ ...prev, visible: false }));
    }, 3000);
  }

  // --- 5. FUNGSI BARU UNTUK UPLOAD GAMBAR ---
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          setBackgroundImage(img);
          showTempMessage('Latar belakang Anime dimuat.', 'fuchsia');
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
    // Clear value agar bisa upload file yang sama lagi
    event.target.value = null; 
  };
  
  // --- 6. AI FEATURE MOCKING (Diperbarui) ---
  const handleAIFeature = (featureName) => {
    console.log(`Action: AI Feature '${featureName}' called.`); // DEBUG LOG
      
      // FIX: Periksa string fitur yang benar
      if (featureName === 'uploadBackground') {
          fileInputRef.current.click();
          return;
      }
      
    setIsLoading(true);
    setFeatureResult({ visible: false, message: '', color: '' });
    
    // Simulasikan panggilan API (2 detik)
    setTimeout(() => {
      setIsLoading(false);
      
      let message = '';
      let color = 'fuchsia';
      
      switch (featureName) {
        case 'tangkapTulisan':
          message = 'OCR aktif. Teks diekstrak dan disimpan dalam log sistem.';
          color = 'cyan';
          break;
        case 'tangkapGambar':
          message = 'Generator Gambar (Gemini) diaktifkan. Perintah input diperlukan.';
          color = 'lime';
          break;
        case 'upscalePoto':
          message = 'Peningkatan resolusi 4x dimulai. Unit AI butuh 2-3 detik.';
          color = 'fuchsia';
          break;
        default:
          message = 'Modul tidak dikenal. Periksa konfigurasi.';
          color = 'red';
      }
      
      showTempMessage(message, color);
      
    }, 2000);
  };
  
  // Custom cursor logic
  const cursorStyle = {
    cursor: currentMode === 'draw' 
      ? `url("data:image/svg+xml;base64,${btoa('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="5" stroke="#a3e635" stroke-width="2" fill="none"/></svg>')}") 12 12, crosshair`
      : `url("data:image/svg+xml;base64,${btoa('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 20L20 4M4 4L20 20" stroke="#f43f5e" stroke-width="2"/></svg>')}") 12 12, grab`
  };


  return (
    <div className="app-container">
      <NeonStyles />
      
      <h1 className="app-header">
        {'>'} DIGITAL ART CANVAS & AI INTEGRATION
      </h1>

      {/* Running Text / Tulisan Berjalan (MARQUEE EFFECT) */}
      <div className="running-text-wrapper">
          <div className="running-text">
            PEMBERITAHUAN SISTEM: SEMUA MODUL INTEGRASI GEMINI (MOCK) AKTIF. HARAP GUNAKAN KONTROL DENGAN TANGGUNG JAWAB DAN EFEKTIF. // VERSI STABIL 3.1.2025 // 
          </div>
      </div>

      {/* Kontrol Panel & AI Toolkit */}
      <div className="control-panel">
        
        {/* Row 1: Drawing Controls */}
        <div className="control-group-top">
          
          {/* Mode Switch */}
          <div className="mode-switch">
            <button
              onClick={() => setCurrentMode('draw')}
              className={`mode-button ${currentMode === 'draw' ? 'mode-draw-active' : 'mode-draw-inactive'}`}
            >
              <Brush size={16} /> Mode Gambar
            </button>
            <button
              onClick={() => setCurrentMode('erase')}
              className={`mode-button ${currentMode === 'erase' ? 'mode-erase-active' : 'mode-erase-inactive'}`}
            >
              <Eraser size={16} /> Mode Hapus
            </button>
          </div>

          {/* Kontrol Warna */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--neon-cyan)', textTransform: 'uppercase' }}>
              {currentMode === 'draw' ? 'Warna' : 'Eraser'}
            </label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              disabled={currentMode === 'erase'}
              style={{ width: '2.5rem', height: '2.5rem', padding: '0.125rem', borderRadius: '0.5rem', border: '2px solid var(--neon-cyan)', backgroundColor: '#0F172A', cursor: 'pointer', opacity: currentMode === 'erase' ? 0.5 : 1 }}
            />
          </div>

          {/* Kontrol Ukuran Kuas */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '9rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--neon-cyan)', textTransform: 'uppercase' }}>
              Size: <span style={{ fontWeight: 'bold', color: 'var(--neon-lime)' }}>{lineWidth}px</span>
            </label>
            <input
              type="range"
              min="1"
              max="30"
              value={lineWidth}
              onChange={(e) => setLineWidth(parseInt(e.target.value))}
              // Styling range input is complex, leaving it simple for non-tailwind env
              style={{ width: '100%', height: '0.5rem', backgroundColor: '#334155', borderRadius: '0.5rem', cursor: 'pointer' }}
            />
          </div>
          
          {/* Tombol Aksi */}
          <button
            onClick={clearCanvas}
            className="btn-base btn-neon-cyan"
            disabled={isLoading}
          >
            <Eraser size={16} /> Clear Canvas
          </button>
          <button
            onClick={downloadCanvas}
            className="btn-base btn-neon-fuchsia"
            disabled={isLoading}
          >
            <Download size={16} /> Download PNG
          </button>
        </div>
        
        {/* Row 2: AI Toolkit */}
        <div style={{ borderTop: '2px solid rgba(217, 70, 239, 0.5)', paddingTop: '1.25rem' }}>
            <h2 className="ai-header">
                ::: AI TOOLKIT (GEMINI INTEGRATION MOCK) :::
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'center' }}>
                {/* Input File Tersembunyi */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                />
                
                {/* Tombol Upload Background - FIX: menggunakan string 'uploadBackground' */}
                <button
                    onClick={() => handleAIFeature('uploadBackground')} 
                    disabled={isLoading}
                    className="btn-base btn-neon-cyan"
                    style={{ fontSize: '0.75rem' }} 
                >
                    <Image size={16} /> Upload Background
                </button>
                <button
                    onClick={() => handleAIFeature('tangkapTulisan')}
                    disabled={isLoading}
                    className="btn-base btn-neon-cyan"
                    style={{ fontSize: '0.75rem' }}
                >
                    <Type size={16} /> Tangkap Tulisan (OCR)
                </button>
                <button
                    onClick={() => handleAIFeature('tangkapGambar')}
                    disabled={isLoading}
                    className="btn-base btn-neon-fuchsia"
                    style={{ fontSize: '0.75rem' }}
                >
                    <Link size={16} /> Tangkap Gambar (Generate)
                </button>
                <button
                    onClick={() => handleAIFeature('upscalePoto')}
                    disabled={isLoading}
                    className="btn-base btn-neon-fuchsia"
                    style={{ fontSize: '0.75rem' }}
                >
                    <Focus size={16} /> Upscale Foto
                </button>
            </div>
        </div>
      </div>

      {/* Area Gambar (Canvas) */}
      <div className="canvas-wrapper">
        
        {/* Loading/Message Box */}
        {(isLoading || featureResult.visible) && (
          <div className="message-box" style={{ 
              opacity: (isLoading || featureResult.visible) ? 1 : 0, 
          }}>
            {isLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Loader size={48} className="loader-spin" style={{ color: 'var(--neon-lime)' }} />
                <p style={{ marginTop: '1rem', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--neon-lime)', textShadow: '0 0 5px rgba(163,230,53,0.8)', textTransform: 'uppercase' }}>
                  [ PROCESSING... STANDBY ]
                </p>
                <p style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>Simulasi koneksi API... 2 detik.</p>
              </div>
            ) : (
                <div 
                    className={`message-content ${
                        featureResult.color === 'cyan' ? 'message-cyan' : 
                        featureResult.color === 'fuchsia' ? 'message-fuchsia' : 
                        'message-lime'
                    }`}
                >
                    {featureResult.message}
                </div>
            )}
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="canvas-element"
          style={cursorStyle}
          // Mouse Events
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          // Touch Events (for mobile responsiveness)
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>
      <footer className="app-footer">
        STATUS: ONLINE | INPUT: LIVE | &gt; USE MOUSE OR TOUCH TO INITIATE DRAWING PROTOCOL
      </footer>
    </div>
  );
};

export default App;
