'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MousePointer, Type, Image, Box, Rows, Columns, 
  Save, Eye, Undo, Redo, ChevronLeft, ChevronRight,
  Plus, Minus, AlignLeft, AlignCenter, AlignRight,
  Move, RotateCw, Trash2, Copy, Lock, Unlock,
  X, Layers, Settings, ArrowLeft, Upload, Music
} from 'lucide-react';

interface Element {
  id: string;
  type: 'text' | 'image' | 'section' | 'container' | 'button' | 'album-grid';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  props: Record<string, any>;
  locked?: boolean;
}

interface Page {
  id: string;
  name: string;
  slug: string;
  elements: Element[];
  styles: Record<string, any>;
}

export function PageEditor() {
  const [page, setPage] = useState<Page>({
    id: 'home',
    name: 'Home Page',
    slug: '/',
    elements: [],
    styles: {},
  });
  
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [history, setHistory] = useState<Page[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [zoom, setZoom] = useState(100);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; elemX: number; elemY: number } | null>(null);

  // Load ACTUAL data from CMS on mount
  useEffect(() => {
    async function loadRealData() {
      try {
        // Fetch bio and connect data from your real API
        const [bioRes, connectRes] = await Promise.all([
          fetch('/api/cms/bio'),
          fetch('/api/cms/connect'),
        ]);
        
        const bio = await bioRes.json();
        const connect = await connectRes.json();
        
        // Build page from ACTUAL CMS data
        const realElements: Element[] = [
          // Hero Section - from actual bio name
          { id: 'hero-section', type: 'section', x: 0, y: 0, width: 1440, height: 900, rotation: 0, props: { background: 'linear-gradient(135deg, #0d0d0d 0%, #1a1a1a 100%)' } },
          { id: 'hero-name', type: 'text', x: 80, y: 200, width: 700, height: 150, rotation: 0, props: { text: bio.name?.toUpperCase() || 'P YUNGIN', fontSize: 96, fontWeight: 900, color: '#C9A84C', fontFamily: 'horst' } },
          { id: 'hero-tagline', type: 'text', x: 80, y: 380, width: 600, height: 60, rotation: 0, props: { text: 'Rapper • ' + bio.location || 'Baltimore, MD', fontSize: 24, fontWeight: 400, color: '#ffffff80' } },
          { id: 'hero-subtitle', type: 'text', x: 80, y: 460, width: 800, height: 50, rotation: 0, props: { text: 'Official Artist Website', fontSize: 20, fontWeight: 300, color: '#ffffff40' } },
          
          // Bio Section - from actual bio data
          { id: 'bio-section', type: 'section', x: 0, y: 900, width: 1440, height: 600, rotation: 0, props: { background: '#0d0d0d' } },
          { id: 'bio-label', type: 'text', x: 80, y: 950, width: 200, height: 40, rotation: 0, props: { text: 'ABOUT', fontSize: 14, fontWeight: 700, color: '#C9A84C', letterSpacing: '0.2em' } },
          { id: 'bio-name', type: 'text', x: 80, y: 1010, width: 600, height: 80, rotation: 0, props: { text: bio.name || 'P YUNGIN', fontSize: 48, fontWeight: 800, color: '#ffffff' } },
          { id: 'bio-since', type: 'text', x: 80, y: 1100, width: 400, height: 40, rotation: 0, props: { text: `Making music since ${bio.since || '2019'}`, fontSize: 18, fontWeight: 400, color: '#ffffff60' } },
          { id: 'bio-text', type: 'text', x: 80, y: 1170, width: 700, height: 250, rotation: 0, props: { text: bio.bio1 || bio.bio2 || 'Artist from Baltimore, Maryland.', fontSize: 16, fontWeight: 400, color: '#ffffffb3', lineHeight: 1.8 } },
          { id: 'bio-portrait', type: 'image', x: 900, y: 950, width: 400, height: 500, rotation: 0, props: { src: bio.portrait || '/images/portrait-1.jpeg', alt: bio.name || 'Artist', objectFit: 'cover' } },
          
          // Stats Section - from actual bio data
          { id: 'stats-section', type: 'section', x: 0, y: 1500, width: 1440, height: 300, rotation: 0, props: { background: '#1a1a1a' } },
          { id: 'stats-projects', type: 'text', x: 80, y: 1570, width: 300, height: 60, rotation: 0, props: { text: bio.projects || '15+', fontSize: 48, fontWeight: 900, color: '#C9A84C' } },
          { id: 'stats-projects-label', type: 'text', x: 80, y: 1630, width: 200, height: 30, rotation: 0, props: { text: 'Projects', fontSize: 14, fontWeight: 500, color: '#ffffff60' } },
          { id: 'stats-streams', type: 'text', x: 400, y: 1570, width: 400, height: 60, rotation: 0, props: { text: bio.streams || '10M+', fontSize: 48, fontWeight: 900, color: '#C9A84C' } },
          { id: 'stats-streams-label', type: 'text', x: 400, y: 1630, width: 200, height: 30, rotation: 0, props: { text: 'Total Streams', fontSize: 14, fontWeight: 500, color: '#ffffff60' } },
          
          // Connect Section - from actual connect data
          { id: 'connect-section', type: 'section', x: 0, y: 1800, width: 1440, height: 400, rotation: 0, props: { background: '#0d0d0d' } },
          { id: 'connect-label', type: 'text', x: 80, y: 1850, width: 200, height: 40, rotation: 0, props: { text: 'CONNECT', fontSize: 14, fontWeight: 700, color: '#C9A84C', letterSpacing: '0.2em' } },
        ];
        
        setPage({
          id: 'home',
          name: 'Home Page',
          slug: '/',
          elements: realElements,
          styles: {},
        });
        
        // Initialize history
        setHistory([{
          id: 'home',
          name: 'Home Page',
          slug: '/',
          elements: realElements,
          styles: {},
        }]);
        setHistoryIndex(0);
      } catch (error) {
        console.error('Failed to load CMS data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadRealData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#0d0d0d] text-white">
        <div className="w-16 h-16 border-4 border-[#C9A84C]/30 border-t-[#C9A84C] rounded-full animate-spin mb-4" />
        <p className="text-white/60">Loading actual page data...</p>
      </div>
    );
  }

  const updateElement = useCallback((id: string, updates: Partial<Element>) => {
    setPage(prev => ({
      ...prev,
      elements: prev.elements.map(el => el.id === id ? { ...el, ...updates } : el),
    }));
  }, []);

  const saveToHistory = useCallback(() => {
    setHistory(prev => [...prev.slice(0, historyIndex + 1), { ...page }]);
    setHistoryIndex(prev => prev + 1);
  }, [page, historyIndex]);

  const undo = () => {
    if (historyIndex > 0) {
      setPage(history[historyIndex - 1]);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setPage(history[historyIndex + 1]);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleMouseDown = (e: React.MouseEvent, element: Element) => {
    if (element.locked) return;
    e.stopPropagation();
    setSelectedId(element.id);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      elemX: element.x,
      elemY: element.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedId || !dragStartRef.current) return;
    
    const scale = zoom / 100;
    const dx = (e.clientX - dragStartRef.current.x) / scale;
    const dy = (e.clientY - dragStartRef.current.y) / scale;
    
    updateElement(selectedId, {
      x: dragStartRef.current.elemX + dx,
      y: dragStartRef.current.elemY + dy,
    });
  };

  const handleMouseUp = () => {
    if (isDragging) {
      saveToHistory();
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const addElement = (type: Element['type']) => {
    const newElement: Element = {
      id: `${type}-${Date.now()}`,
      type,
      x: 100 + Math.random() * 200,
      y: 100 + Math.random() * 200,
      width: type === 'text' ? 300 : 200,
      height: type === 'text' ? 50 : 200,
      rotation: 0,
      props: getDefaultProps(type),
    };
    
    setPage(prev => ({ ...prev, elements: [...prev.elements, newElement] }));
    setSelectedId(newElement.id);
    saveToHistory();
  };

  const getDefaultProps = (type: Element['type']): Record<string, any> => {
    switch (type) {
      case 'text': return { text: 'Edit this text', fontSize: 24, fontWeight: 600, color: '#ffffff' };
      case 'image': return { src: '/images/placeholder.jpg', alt: 'Image', objectFit: 'cover' };
      case 'button': return { text: 'Click me', background: '#C9A84C', color: '#000000' };
      case 'section': return { background: '#1a1a1a' };
      case 'container': return { background: '#ffffff10', borderRadius: 12 };
      case 'album-grid': return { albums: [] };
      default: return {};
    }
  };

  const deleteElement = (id: string) => {
    setPage(prev => ({ ...prev, elements: prev.elements.filter(e => e.id !== id) }));
    if (selectedId === id) setSelectedId(null);
    saveToHistory();
  };

  const duplicateElement = (element: Element) => {
    const newElement = { ...element, id: `${element.type}-${Date.now()}` };
    setPage(prev => ({ ...prev, elements: [...prev.elements, newElement] }));
    saveToHistory();
  };

  const renderElement = (element: Element) => {
    const isSelected = selectedId === element.id;
    const style: React.CSSProperties = {
      position: 'absolute',
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      transform: `rotate(${element.rotation}deg)`,
      cursor: element.locked ? 'not-allowed' : 'move',
    };

    return (
      <motion.div
        key={element.id}
        style={style}
        onMouseDown={(e) => handleMouseDown(e, element)}
        className={`group ${isSelected ? 'ring-2 ring-[#C9A84C] ring-offset-2 ring-offset-black' : ''}`}
      >
        {/* Element Content */}
        {element.type === 'text' && (
          <div
            style={{
              fontSize: element.props.fontSize,
              fontWeight: element.props.fontWeight,
              color: element.props.color,
              fontFamily: element.props.fontFamily === 'horst' ? 'var(--font-horst)' : 'inherit',
              lineHeight: 1.2,
              whiteSpace: 'pre-wrap',
              width: '100%',
              height: '100%',
            }}
            contentEditable={isSelected}
            suppressContentEditableWarning
            onBlur={(e) => {
              updateElement(element.id, { props: { ...element.props, text: e.currentTarget.textContent || '' } });
            }}
          >
            {element.props.text}
          </div>
        )}

        {element.type === 'section' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: element.props.background,
            }}
          />
        )}

        {element.type === 'image' && (
          <img
            src={element.props.src}
            alt={element.props.alt}
            style={{
              width: '100%',
              height: '100%',
              objectFit: element.props.objectFit || 'cover',
            }}
          />
        )}

        {element.type === 'button' && (
          <button
            style={{
              width: '100%',
              height: '100%',
              background: element.props.background || '#C9A84C',
              color: element.props.color || '#000',
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {element.props.text}
          </button>
        )}

        {element.type === 'container' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: element.props.background,
              borderRadius: element.props.borderRadius,
              padding: 16,
            }}
          >
            <span className="text-white/30 text-xs">Container</span>
          </div>
        )}

        {element.type === 'album-grid' && (
          <div className="w-full h-full grid grid-cols-4 gap-4 p-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="aspect-square bg-white/10 rounded-lg" />
            ))}
          </div>
        )}

        {/* Selection Controls */}
        {isSelected && !element.locked && (
          <div className="absolute -top-8 left-0 flex items-center gap-1 bg-[#C9A84C] text-black px-2 py-1 text-xs font-bold rounded">
            <Move className="w-3 h-3" />
            {element.type.toUpperCase()}
            <div className="w-px h-4 bg-black/30 mx-1" />
            <button onClick={() => duplicateElement(element)} className="hover:bg-black/20 p-1"><Copy className="w-3 h-3" /></button>
            <button onClick={() => deleteElement(element.id)} className="hover:bg-black/20 p-1"><Trash2 className="w-3 h-3" /></button>
          </div>
        )}
      </motion.div>
    );
  };

  if (viewMode === 'preview') {
    return (
      <div className="h-screen bg-black flex flex-col">
        <div className="h-14 bg-[#0d0d0d] border-b border-white/10 flex items-center justify-between px-4">
          <button onClick={() => setViewMode('edit')} className="flex items-center gap-2 text-white/60 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to Editor
          </button>
          <span className="text-white/40 text-sm">Preview Mode</span>
        </div>
        <div className="flex-1 overflow-auto">
          <div className="min-w-[1440px] transform origin-top-left" style={{ transform: `scale(${zoom / 100})` }}>
            {page.elements.map(renderElement)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0d0d0d] text-white overflow-hidden">
      {/* Top Toolbar */}
      <div className="h-14 bg-[#1a1a1a] border-b border-white/10 flex items-center px-4 gap-2">
        <button onClick={() => setShowLeftPanel(!showLeftPanel)} className={`p-2 hover:bg-white/10 ${showLeftPanel ? 'bg-white/10' : ''}`}>
          <Layers className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-white/20" />
        
        <button onClick={undo} disabled={historyIndex <= 0} className="p-2 hover:bg-white/10 disabled:opacity-30">
          <Undo className="w-4 h-4" />
        </button>
        <button onClick={redo} disabled={historyIndex >= history.length - 1} className="p-2 hover:bg-white/10 disabled:opacity-30">
          <Redo className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-white/20" />
        
        <div className="flex items-center gap-1 bg-white/5 px-2 py-1">
          <button onClick={() => setZoom(Math.max(25, zoom - 25))} className="p-1 hover:bg-white/10"><Minus className="w-4 h-4" /></button>
          <span className="text-xs w-12 text-center">{zoom}%</span>
          <button onClick={() => setZoom(Math.min(200, zoom + 25))} className="p-1 hover:bg-white/10"><Plus className="w-4 h-4" /></button>
        </div>
        
        <div className="flex-1" />
        
        <span className="text-white/60 text-sm font-medium">{page.name}</span>
        
        <div className="flex-1" />
        
        <button onClick={() => setViewMode('preview')} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-sm">
          <Eye className="w-4 h-4" /> Preview
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#C9A84C] text-black font-bold text-sm hover:bg-[#d4b85c]">
          <Save className="w-4 h-4" /> Save
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Elements */}
        <AnimatePresence>
          {showLeftPanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-[#1a1a1a] border-r border-white/10 overflow-hidden"
            >
              <div className="p-4 border-b border-white/10">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider">Add Elements</h3>
              </div>
              <div className="p-2 space-y-1">
                {[
                  { type: 'text', icon: Type, label: 'Text Block' },
                  { type: 'image', icon: Image, label: 'Image' },
                  { type: 'button', icon: Box, label: 'Button' },
                  { type: 'container', icon: Box, label: 'Container' },
                  { type: 'section', icon: Rows, label: 'Section' },
                  { type: 'album-grid', icon: Music, label: 'Album Grid' },
                ].map(({ type, icon: Icon, label }) => (
                  <button
                    key={type}
                    onClick={() => addElement(type as Element['type'])}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 text-left text-sm rounded-lg transition-colors"
                  >
                    <Icon className="w-4 h-4 text-[#C9A84C]" />
                    {label}
                  </button>
                ))}
              </div>
              
              <div className="p-4 border-t border-white/10">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">Layers</h3>
                <div className="space-y-1">
                  {page.elements.map((el, i) => (
                    <button
                      key={el.id}
                      onClick={() => setSelectedId(el.id)}
                      className={`w-full flex items-center gap-2 p-2 text-xs rounded ${selectedId === el.id ? 'bg-[#C9A84C]/20 text-[#C9A84C]' : 'hover:bg-white/5'}`}
                    >
                      {el.type === 'text' && <Type className="w-3 h-3" />}
                      {el.type === 'image' && <Image className="w-3 h-3" />}
                      {el.type === 'section' && <Rows className="w-3 h-3" />}
                      {el.type === 'button' && <Box className="w-3 h-3" />}
                      <span className="truncate">{el.props.text || el.type}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas Area */}
        <div
          ref={canvasRef}
          className="flex-1 bg-[#0a0a0a] overflow-auto relative"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={() => setSelectedId(null)}
        >
          {/* Grid Background */}
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, #ffffff10 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />
          
          {/* Page Canvas */}
          <div
            className="relative bg-[#1a1a1a] shadow-2xl mx-auto my-8"
            style={{
              width: 1440 * (zoom / 100),
              height: 1600 * (zoom / 100),
              transform: `scale(1)`,
            }}
          >
            {page.elements.map(renderElement)}
          </div>
        </div>

        {/* Right Panel - Properties */}
        <AnimatePresence>
          {showRightPanel && selectedElement && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-[#1a1a1a] border-l border-white/10 overflow-hidden"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider">Properties</h3>
                <button onClick={() => setShowRightPanel(false)} className="p-1 hover:bg-white/10"><X className="w-4 h-4" /></button>
              </div>
              
              <div className="p-4 space-y-4 overflow-auto h-full">
                {/* Position */}
                <div>
                  <label className="text-xs text-white/40 block mb-2">Position</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-white/30">X</label>
                      <input
                        type="number"
                        value={Math.round(selectedElement.x)}
                        onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-white/30">Y</label>
                      <input
                        type="number"
                        value={Math.round(selectedElement.y)}
                        onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Size */}
                <div>
                  <label className="text-xs text-white/40 block mb-2">Size</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-white/30">Width</label>
                      <input
                        type="number"
                        value={selectedElement.width}
                        onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-white/30">Height</label>
                      <input
                        type="number"
                        value={selectedElement.height}
                        onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Rotation */}
                <div>
                  <label className="text-xs text-white/40 block mb-2">Rotation</label>
                  <input
                    type="number"
                    value={selectedElement.rotation}
                    onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>

                <div className="border-t border-white/10 pt-4">
                  <button
                    onClick={() => updateElement(selectedElement.id, { locked: !selectedElement.locked })}
                    className={`w-full flex items-center justify-center gap-2 p-3 text-sm ${selectedElement.locked ? 'bg-white/20' : 'bg-white/5 hover:bg-white/10'}`}
                  >
                    {selectedElement.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    {selectedElement.locked ? 'Unlock Element' : 'Lock Element'}
                  </button>
                </div>

                {/* Type-specific properties */}
                {selectedElement.type === 'text' && (
                  <>
                    <div>
                      <label className="text-xs text-white/40 block mb-2">Font Size</label>
                      <input
                        type="number"
                        value={selectedElement.props.fontSize}
                        onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, fontSize: Number(e.target.value) } })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-white/40 block mb-2">Font Weight</label>
                      <select
                        value={selectedElement.props.fontWeight}
                        onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, fontWeight: Number(e.target.value) } })}
                        className="w-full bg-white/5 border border-white/10 px-3 py-2 text-sm"
                      >
                        <option value={400}>Regular</option>
                        <option value={500}>Medium</option>
                        <option value={600}>Semibold</option>
                        <option value={700}>Bold</option>
                        <option value={800}>Extra Bold</option>
                        <option value={900}>Black</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-white/40 block mb-2">Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={selectedElement.props.color}
                          onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, color: e.target.value } })}
                          className="w-10 h-10 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={selectedElement.props.color}
                          onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, color: e.target.value } })}
                          className="flex-1 bg-white/5 border border-white/10 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </>
                )}

                {selectedElement.type === 'section' && (
                  <div>
                    <label className="text-xs text-white/40 block mb-2">Background</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={selectedElement.props.background?.startsWith('#') ? selectedElement.props.background : '#1a1a1a'}
                        onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, background: e.target.value } })}
                        className="w-10 h-10 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={selectedElement.props.background || ''}
                        onChange={(e) => updateElement(selectedElement.id, { props: { ...selectedElement.props, background: e.target.value } })}
                        placeholder="Color or gradient"
                        className="flex-1 bg-white/5 border border-white/10 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}