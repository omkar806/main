// NOTE: This is a custom-built version matching the API requested; no external code copied.
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Link, useLocation } from 'react-router-dom';

export interface ReactBitsStyleMenuItem { label: string; ariaLabel?: string; link?: string; onClick?: () => void; }
export interface ReactBitsStyleSocialItem { label: string; link: string; }

interface NewStaggeredMenuProps {
  position?: 'left' | 'right';
  items: ReactBitsStyleMenuItem[];
  socialItems?: ReactBitsStyleSocialItem[];
  displaySocials?: boolean;
  displayItemNumbering?: boolean;
  menuButtonColor?: string;
  openMenuButtonColor?: string;
  changeMenuColorOnOpen?: boolean;
  colors?: [string, string]; // gradient colors
  logoUrl?: string;
  accentColor?: string;
  onMenuOpen?: () => void;
  onMenuClose?: () => void;
  className?: string;
}

export const StaggeredMenu: React.FC<NewStaggeredMenuProps> = ({
  position = 'right',
  items,
  socialItems = [],
  displaySocials = true,
  displayItemNumbering = false,
  menuButtonColor = '#fff',
  openMenuButtonColor = '#fff',
  changeMenuColorOnOpen = true,
  colors = ['#B19EEF', '#5227FF'],
  logoUrl,
  accentColor = '#ff6b6b',
  onMenuOpen,
  onMenuClose,
  className,
}) => {
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => { setOpen(false); }, [location.pathname]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  React.useEffect(() => {
    if (open) onMenuOpen?.(); else onMenuClose?.();
  }, [open, onMenuOpen, onMenuClose]);
  React.useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => { if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('mousedown', out); return () => window.removeEventListener('mousedown', out);
  }, [open]);

  const gradientStyle = {
    background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
  } as React.CSSProperties;

  return (
    <div ref={wrapperRef} data-open={open || undefined} data-position={position} className={clsx('staggered-menu-wrapper', className)} style={{ ['--sm-accent' as any]: accentColor }}> 
      <div className="staggered-menu-header">
        <div className="sm-logo">
          {logoUrl && <img src={logoUrl} alt="Logo" className="sm-logo-img" />}
        </div>
        <button
          className="sm-toggle"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(o => !o)}
          style={{ color: open && changeMenuColorOnOpen ? openMenuButtonColor : menuButtonColor }}
        >
          <span className="sm-toggle-textWrap" style={{ ['--sm-toggle-width' as any]: '3.5em' }}>
            <span className="sm-toggle-textInner">
              <span className="sm-toggle-line">{open ? 'Close' : 'Menu'}</span>
              <span className="sm-toggle-line" aria-hidden>{open ? 'Close' : 'Menu'}</span>
            </span>
          </span>
          <span className="sm-icon" aria-hidden>
            <span className="sm-icon-line" style={{ transform: open ? 'translate(-50%, -50%) rotate(45deg)' : 'translate(-50%, -50%) rotate(0deg)', transition: 'transform .4s ease' }} />
            <span className="sm-icon-line" style={{ transform: open ? 'translate(-50%, -50%) rotate(-45deg)' : 'translate(-50%, -50%) rotate(90deg)', transition: 'transform .4s ease' }} />
          </span>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="panel"
              className="staggered-menu-panel"
              initial={{ x: position === 'right' ? '100%' : '-100%' }}
              animate={{ x: 0, transition: { type: 'spring', stiffness: 110, damping: 18 } }}
              exit={{ x: position === 'right' ? '100%' : '-100%', transition: { duration: 0.35, ease: 'easeInOut' } }}
              style={gradientStyle}
            >
              <div className="sm-panel-inner">
                <ul className="sm-panel-list" data-numbering={displayItemNumbering || undefined} style={{ ['--sm-num-opacity' as any]: displayItemNumbering ? 1 : 0 }}>
                  {items.map((item, idx) => (
                    <motion.li
                      key={item.label}
                      className="sm-panel-item"
                      initial={{ opacity: 0, y: 40, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.05 + idx * 0.055, duration: 0.55, ease: 'cubic-bezier(.22,.97,.36,1)' } }}
                      exit={{ opacity: 0, y: 20, transition: { duration: 0.25 } }}
                    >
                      {item.link ? (
                        <Link aria-label={item.ariaLabel || item.label} to={item.link} onClick={() => setOpen(false)} className="sm-panel-itemLabel">
                          {item.label}
                        </Link>
                      ) : (
                        <button onClick={() => { item.onClick?.(); setOpen(false); }} className="sm-panel-itemLabel" aria-label={item.ariaLabel || item.label}>
                          {item.label}
                        </button>
                      )}
                    </motion.li>
                  ))}
                </ul>
                {displaySocials && !!socialItems.length && (
                  <div className="sm-socials">
                    <h4 className="sm-socials-title">Social</h4>
                    <ul className="sm-socials-list">
                      {socialItems.map(s => (
                        <li key={s.label}>
                          <a className="sm-socials-link" href={s.link} target="_blank" rel="noreferrer noopener">{s.label}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
            <motion.div key="overlay" className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaggeredMenu;
