import { Compass, Plus } from 'lucide-react';

export default function Navbar({ onAddClick, totalCount }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Compass size={20} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="brand-title">ResearchTrack</h1>
            <p className="brand-subtitle">
              Research Internship Application Tracker
              {typeof totalCount === 'number' ? ` · ${totalCount} tracked` : ''}
            </p>
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          <Plus size={18} strokeWidth={2.2} />
          <span>Add Application</span>
        </button>
      </div>
    </header>
  );
}
