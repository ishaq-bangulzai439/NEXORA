
import './StartupIntro.css';

function StartupIntro() {
  return (
    <div className="nexora-startup-intro" role="status" aria-label="NEXORA is loading">
      <div className="startup-aura startup-aura-one" />
      <div className="startup-aura startup-aura-two" />
      <div className="startup-content">
        <div className="startup-mark" aria-hidden="true">
          <span className="startup-mark-ring" />
          <span className="startup-mark-core">N</span>
        </div>
        <div className="startup-wordmark">NEXORA<span>.</span></div>
        <p className="startup-tagline">Ideas into intelligent action</p>
        <div className="startup-progress"><span /></div>
        <span className="startup-status">PREPARING YOUR WORKSPACE</span>
      </div>
      <div className="startup-bottom-line" />
    </div>
  );
}

export default StartupIntro;
