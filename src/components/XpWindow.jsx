import React, { useState, useRef, useEffect } from 'react';
import { IconClose, IconMinimize, IconMaximize } from '../utils/icons';

export const winBtnBase = {
  width: 21, height: 21, borderRadius: 3,
  background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
  borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
  borderRight: '1px solid #1a4a7a', borderBottom: '1px solid #1a4a7a',
};

let nextZ = 1;

export default function XpWindow({ title, icon, helpText, children, style: outerStyle }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [myZ, setMyZ] = useState(0);
  const dragStart = useRef({ mouseX: 0, mouseY: 0, startX: 0, startY: 0 });

  const onTitleMouseDown = (e) => {
    if (e.target.closest('[data-no-drag]')) return;
    setMyZ(++nextZ);
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, startX: offset.x, startY: offset.y };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      setOffset({
        x: dragStart.current.startX + e.clientX - dragStart.current.mouseX,
        y: dragStart.current.startY + e.clientY - dragStart.current.mouseY,
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      transform: `translate(${offset.x}px, ${offset.y}px)`,
      zIndex: dragging ? 99999 : myZ || 1,
      position: 'relative',
      userSelect: dragging ? 'none' : undefined,
      ...outerStyle,
    }}>
      {/* Title bar */}
      <div
        onMouseDown={onTitleMouseDown}
        style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '3px 4px', display: 'flex', alignItems: 'center', gap: 4,
          borderRadius: '8px 8px 0 0', userSelect: 'none',
          cursor: dragging ? 'grabbing' : 'grab',
        }}
      >
        {icon && <div style={{
          width: 16, height: 16, background: '#fff', borderRadius: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, flexShrink: 0,
        }}>{icon}</div>}
        <span style={{ color: '#fff', fontSize: 12, fontWeight: 700, flex: 1, fontFamily: 'Tahoma, sans-serif' }}>
          {title}
        </span>
        <div data-no-drag="1" style={{ display: 'flex', gap: 2 }}>
          <div
            onClick={() => setShowHelp((h) => !h)}
            style={{ ...winBtnBase, fontSize: 12, lineHeight: '12px', fontWeight: 700, cursor: 'pointer' }}
            title="Help"
          >?</div>
          <div style={{ ...winBtnBase, fontSize: 14, lineHeight: '14px' }}><IconMinimize size={10} /></div>
          <div style={{ ...winBtnBase, fontSize: 11, lineHeight: '11px' }}><IconMaximize size={10} /></div>
          <div style={{
            ...winBtnBase,
            background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
            fontSize: 13, lineHeight: '13px',
            borderRight: '1px solid #8a2010', borderBottom: '1px solid #8a2010',
          }}><IconClose size={10} /></div>
        </div>
      </div>
      {/* Content */}
      <div style={{
        background: '#fff',
        borderLeft: '1px solid #808080',
        borderRight: '1px solid #808080',
        borderBottom: '1px solid #808080',
        boxShadow: '2px 2px 10px rgba(0,0,0,0.35)',
        overflow: 'hidden',
      }}>
        {showHelp ? (
          <div>
            <div style={{
              padding: '8px 14px', borderBottom: '1px solid #ACA899',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: '#ECE9D8',
            }}>
              <span style={{ fontWeight: 600, fontSize: 13, fontFamily: 'Tahoma, sans-serif' }}>About this window</span>
              <button
                onClick={() => setShowHelp(false)}
                style={{
                  width: 20, height: 20, borderRadius: 2,
                  border: '1px solid #808080', background: '#ECE9D8',
                  cursor: 'pointer', fontSize: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333',
                }}
              ><IconClose size={10} /></button>
            </div>
            <div style={{ padding: 20, fontSize: 13, lineHeight: 1.7, color: '#333', fontFamily: 'Tahoma, sans-serif', minHeight: 120 }}>
              {helpText}
            </div>
          </div>
        ) : children}
      </div>
      {/* Bottom chrome */}
      <div style={{ height: 2, background: '#808080', borderRadius: '0 0 4px 4px' }} />
    </div>
  );
}
