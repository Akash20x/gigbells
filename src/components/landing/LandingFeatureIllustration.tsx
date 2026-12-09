type FeatureArtwork = "projects" | "profile" | "experience" | "services" | "contact" | "designs";

export default function LandingFeatureIllustration({ type }: { type: FeatureArtwork }) {
  return (
    <svg className={`landing-feature-art landing-feature-art--${type}`} viewBox="0 0 320 160" role="presentation" aria-hidden="true" focusable="false">
      <rect width="320" height="160" rx="10" fill="#f7f1f8" />
      {type === "projects" && <>
        <g className="landing-feature-art-main">
          <rect x="39" y="19" width="242" height="124" rx="9" fill="#fff" stroke="#d9c9de" />
          <path d="M39 28a9 9 0 0 1 9-9h224a9 9 0 0 1 9 9v15H39V28Z" fill="#e9deee" />
          <circle cx="55" cy="31" r="3" fill="#a77bb4" /><circle cx="66" cy="31" r="3" fill="#c8a9d0" />
          <rect x="54" y="55" width="118" height="74" rx="5" fill="#d9c2dc" />
          <path d="M54 108 85 83l20 17 21-27 46 39v17H54Z" fill="#8d55a4" />
          <circle cx="80" cy="77" r="9" fill="#fff3db" />
          <rect x="188" y="60" width="69" height="6" rx="3" fill="#462f50" />
          <rect x="188" y="76" width="73" height="4" rx="2" fill="#d8cbdc" />
          <rect x="188" y="87" width="60" height="4" rx="2" fill="#d8cbdc" />
          <rect x="188" y="109" width="48" height="13" rx="6.5" fill="#8528aa" />
        </g>
        <g className="landing-feature-art-accent"><rect x="11" y="94" width="76" height="43" rx="7" fill="#fff" stroke="#d9c9de" /><rect x="23" y="105" width="42" height="5" rx="2.5" fill="#8528aa" /><rect x="23" y="116" width="53" height="3" rx="1.5" fill="#cbbbd1" /></g>
      </>}
      {type === "profile" && <>
        <g className="landing-feature-art-main">
          <rect x="48" y="19" width="224" height="125" rx="10" fill="#fff" stroke="#d9c9de" />
          <rect x="64" y="36" width="65" height="74" rx="7" fill="#e6d2e8" />
          <circle cx="97" cy="73" r="25" fill="#8528aa" />
          <path d="M97 56c1 11 6 16 17 17-11 1-16 6-17 17-1-11-6-16-17-17 11-1 16-6 17-17Z" fill="#fff" />
          <circle cx="117" cy="52" r="3" fill="#bb83cb" />
          <rect x="145" y="44" width="92" height="7" rx="3.5" fill="#35283b" />
          <rect x="145" y="61" width="69" height="4" rx="2" fill="#cdbdd1" />
          <rect x="145" y="72" width="86" height="4" rx="2" fill="#cdbdd1" />
          <rect x="145" y="88" width="44" height="18" rx="9" fill="#ecdbf1" />
          <rect x="195" y="88" width="47" height="18" rx="9" fill="#ecdbf1" />
          <path d="M65 125h170" stroke="#e9e0ea" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="landing-feature-art-accent"><rect x="236" y="107" width="65" height="32" rx="8" fill="#8528aa" /><path d="M248 119h40M248 127h29" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>
      </>}
      {type === "experience" && <>
        <g className="landing-feature-art-main">
          <rect x="55" y="18" width="210" height="124" rx="10" fill="#fff" stroke="#d9c9de" />
          <rect x="72" y="34" width="95" height="7" rx="3.5" fill="#35283b" />
          <path d="M87 56v67" stroke="#d5bddc" strokeWidth="3" />
          <circle cx="87" cy="62" r="7" fill="#8528aa" /><circle cx="87" cy="93" r="7" fill="#b98bc7" /><circle cx="87" cy="122" r="7" fill="#d9c2e0" />
          <rect x="105" y="56" width="101" height="6" rx="3" fill="#4a3750" /><rect x="105" y="67" width="74" height="4" rx="2" fill="#cbbbd1" />
          <rect x="105" y="87" width="89" height="6" rx="3" fill="#4a3750" /><rect x="105" y="98" width="65" height="4" rx="2" fill="#cbbbd1" />
          <rect x="105" y="116" width="96" height="6" rx="3" fill="#4a3750" /><rect x="105" y="127" width="58" height="4" rx="2" fill="#cbbbd1" />
        </g>
        <g className="landing-feature-art-accent"><rect x="213" y="69" width="75" height="41" rx="7" fill="#f8e7d9" stroke="#e9d2c0" /><path d="M228 92h42m-42-10h25" stroke="#9b6a4d" strokeWidth="4" strokeLinecap="round" /></g>
      </>}
      {type === "services" && <>
        <g className="landing-feature-art-main">
          <rect x="45" y="27" width="230" height="107" rx="10" fill="#fff" stroke="#d9c9de" />
          <rect x="61" y="43" width="100" height="7" rx="3.5" fill="#35283b" />
          <rect x="61" y="62" width="123" height="4" rx="2" fill="#cbbbd1" /><rect x="61" y="73" width="112" height="4" rx="2" fill="#cbbbd1" />
          <path d="M61 91h196" stroke="#e9e0ea" strokeWidth="2" />
          <circle cx="69" cy="108" r="6" fill="#8528aa" /><path d="m66 108 2 2 4-5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="82" y="104" width="78" height="5" rx="2.5" fill="#66546c" />
          <rect x="82" y="116" width="57" height="4" rx="2" fill="#cbbbd1" />
        </g>
        <g className="landing-feature-art-accent"><rect x="198" y="47" width="91" height="36" rx="8" fill="#8528aa" /><path d="M213 60h61M213 69h39" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>
      </>}
      {type === "contact" && <>
        <g className="landing-feature-art-main">
          <rect x="47" y="28" width="226" height="112" rx="10" fill="#fff" stroke="#d9c9de" />
          <rect x="63" y="43" width="105" height="7" rx="3.5" fill="#35283b" />
          <rect x="63" y="64" width="194" height="19" rx="5" fill="#f5eff6" stroke="#e5d9e8" />
          <rect x="63" y="91" width="194" height="19" rx="5" fill="#f5eff6" stroke="#e5d9e8" />
          <rect x="188" y="117" width="69" height="14" rx="7" fill="#8528aa" />
          <path d="M73 73h48M73 100h70" stroke="#c8b8ce" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="landing-feature-art-accent"><path d="M208 19h72a9 9 0 0 1 9 9v28a9 9 0 0 1-9 9h-29l-12 10V65h-31a9 9 0 0 1-9-9V28a9 9 0 0 1 9-9Z" fill="#e1cae7" stroke="#caa7d5" /><path d="M215 35h58m-58 12h40" stroke="#8528aa" strokeWidth="4" strokeLinecap="round" /></g>
      </>}
      {type === "designs" && <>
        <g className="landing-feature-art-main">
          <rect x="37" y="35" width="112" height="97" rx="7" fill="#f7ebf9" stroke="#cdb9d4" />
          <rect x="51" y="48" width="84" height="38" rx="4" fill="#b993c7" />
          <rect x="51" y="95" width="54" height="5" rx="2.5" fill="#5a3c64" /><rect x="51" y="108" width="72" height="4" rx="2" fill="#cab9d0" />
          <rect x="176" y="23" width="112" height="109" rx="7" fill="#fff" stroke="#d9c9de" />
          <rect x="190" y="37" width="84" height="46" rx="4" fill="#382844" />
          <circle cx="232" cy="60" r="15" fill="#b77cca" />
          <rect x="190" y="93" width="66" height="5" rx="2.5" fill="#5a3c64" /><rect x="190" y="106" width="78" height="4" rx="2" fill="#cab9d0" />
        </g>
        <g className="landing-feature-art-accent"><rect x="132" y="50" width="54" height="61" rx="6" fill="#fff9ef" stroke="#e6d8ca" /><path d="M144 63h30M144 75h30M144 87h21" stroke="#a8866b" strokeWidth="4" strokeLinecap="round" /></g>
      </>}
    </svg>
  );
}
