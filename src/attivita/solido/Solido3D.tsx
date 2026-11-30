// Solido 3D rotabile nel triedro, con le proiezioni ortogonali su PV, PO, PL e il ribaltamento dei piani.
// three.js viene caricato solo quando si apre questa attività.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useQualita } from '../../stato/qualita';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T } from '../../config';
import type { PropsAttivita } from '../registro';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { SOLIDI_DISPONIBILI, lineeVista, ruota, spigoliVivi, type LineaVista, type V3 } from './solidi';

const S = T.attivita.solido;
const POSIZIONE: V3 = [-2.9, 0.7, 2.9];
const LATO = 6;
const ALTO = 4.6;
// matita 2H: linee di costruzione e di proiezione sottili, chiare e continue
const MATITA_2H = { colore: '#a3a9b1', spessore: 0.7 };

const COLORI = { pv: 0x9dbad6, po: 0xe7c98b, pl: 0xe3aaa2, inchiostro: 0x3b2f2a, solido: 0xeadbbd };

function webglDisponibile(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface Viste {
  vertici: V3[];
  pv: LineaVista[];
  po: LineaVista[];
  pl: LineaVista[];
  facce: number[][];
  pochiVertici: boolean;
}

function calcolaViste(id: IdSolido, angolo: number, inclinazione: number): Viste {
  const s = SOLIDI_DISPONIBILI[id]();
  const vertici = s.vertici.map((v) => {
    const r = ruota(v, angolo, inclinazione);
    return [r[0] + POSIZIONE[0], r[1] + POSIZIONE[1], r[2] + POSIZIONE[2]] as V3;
  });
  return {
    vertici,
    facce: s.facce,
    pv: lineeVista(vertici, s.facce, [0, 0, 1]),
    po: lineeVista(vertici, s.facce, [0, 1, 0]),
    pl: lineeVista(vertici, s.facce, [-1, 0, 0]),
    pochiVertici: s.vertici.length <= 12,
  };
}

/** Le tre viste disegnate sul foglio, con la linea di terra e la linea a 45°. */
function Foglio({ v, raggi }: { v: Viste; raggi: boolean }) {
  const k = 34;
  const linee = (l: LineaVista[], f: (p: V3) => [number, number], colore: string) =>
    [...l].sort((a, b) => Number(b.nascosta) - Number(a.nascosta)).map((x, i) => {
      const [x1, y1] = f(x.a), [x2, y2] = f(x.b);
      if (Math.hypot(x2 - x1, y2 - y1) < 0.5) return null;
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={x.nascosta ? '#8a7a70' : colore} strokeWidth={x.nascosta ? 1.4 : 2.6} strokeDasharray={x.nascosta ? '6 4' : undefined} strokeLinecap="round" />;
    });
  const pv = (p: V3): [number, number] => [p[0] * k, -p[1] * k];
  const po = (p: V3): [number, number] => [p[0] * k, p[2] * k];
  const pl = (p: V3): [number, number] => [p[2] * k, -p[1] * k];
  const W = LATO * k, H = ALTO * k;
  return (
    <svg viewBox={`${-W - 10} ${-H - 10} ${2 * W + 20} ${H + W + 20}`} className="foglio-viste" role="img" aria-label={`${S.foglio}: ${S.pv}, ${S.po}, ${S.pl}`}>
      <rect x={-W - 10} y={-H - 10} width={2 * W + 20} height={H + W + 20} fill="#fffdf8" />
      <rect x={-W} y={-H} width={W} height={H} fill="#dbe6f1" opacity="0.6" />
      <rect x={-W} y={0} width={W} height={W} fill="#f6e7c4" opacity="0.6" />
      <rect x={0} y={-H} width={W} height={H} fill="#f6dccd" opacity="0.6" />
      <line x1={-W} y1={0} x2={W} y2={0} stroke="#3b2f2a" strokeWidth="1.5" />
      <line x1={0} y1={-H} x2={0} y2={W} stroke="#3b2f2a" strokeWidth="1.5" />
      <line x1={0} y1={0} x2={W} y2={W} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />
      {raggi && v.pochiVertici && (
        <g stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore}>
          {v.vertici.map((p, i) => (
            <g key={i}>
              <line x1={p[0] * k} y1={-p[1] * k} x2={p[0] * k} y2={p[2] * k} />
              <line x1={p[0] * k} y1={p[2] * k} x2={p[2] * k} y2={p[2] * k} />
              <line x1={p[2] * k} y1={p[2] * k} x2={p[2] * k} y2={-p[1] * k} />
            </g>
          ))}
        </g>
      )}
      {linee(v.pv, pv, '#3f6690')}
      {linee(v.po, po, '#8a5a1e')}
      {linee(v.pl, pl, '#a8432f')}
      <g fontSize="15" fontWeight="800" fill="#3b2f2a" style={{ fontFamily: 'var(--font-titoli)' }}>
        <text x={-W + 8} y={-H + 20}>PV</text>
        <text x={-W + 8} y={W - 10}>PO</text>
        <text x={W - 32} y={-H + 20}>PL</text>
        <text x={-W + 8} y={-6}>LT</text>
      </g>
    </svg>
  );
}

type Materiale = 'legno' | 'metallo' | 'carta';
const NOMI_MATERIALI: Record<Materiale, string> = { legno: 'Legno', metallo: 'Metallo', carta: 'Cartoncino' };

function texturaLegno(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c8955a';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) {
    const y = (i / 46) * 256;
    g.strokeStyle = i % 3 ? 'rgba(120, 70, 30, 0.35)' : 'rgba(90, 50, 20, 0.5)';
    g.lineWidth = 1 + (i % 4);
    g.beginPath();
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 4 + Math.sin(x * 0.11 + i * 2) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function creaMateriale(m: Materiale, legno: THREE.Texture): THREE.Material {
  const comune = { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
  if (m === 'legno') return new THREE.MeshStandardMaterial({ map: legno, roughness: 0.75, metalness: 0, ...comune });
  if (m === 'metallo') return new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.28, metalness: 0.9, flatShading: true, ...comune });
  return new THREE.MeshStandardMaterial({ color: COLORI.solido, roughness: 0.9, flatShading: true, ...comune });
}

export default function Solido3D({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'solido-3d'>>) {
  const [solido, setSolido] = useState<IdSolido>(attivita.solidi[0]);
  const [angolo, setAngolo] = useState(0);
  const [inclinazione, setInclinazione] = useState(0);
  const [proiezioni, setProiezioni] = useState(true);
  const [raggi, setRaggi] = useState(false);
  const [ribalta, setRibalta] = useState(0); // 0 = chiuso, 1 = PO ribaltato, 2 = anche PL
  const [frontale, setFrontale] = useState(false);
  const [materiale, setMateriale] = useState<Materiale>('legno');
  const qualita = useQualita();
  const contenitore = useRef<HTMLDivElement>(null);
  const scena = useRef<{ aggiorna: (v: Viste, opz: { proiezioni: boolean; raggi: boolean; materiale: Materiale }) => void; ribalta: (n: number) => void; vista: (frontale: boolean) => void } | null>(null);
  const supportato = useMemo(webglDisponibile, []);
  const viste = useMemo(() => calcolaViste(solido, angolo, inclinazione), [solido, angolo, inclinazione]);

  // creazione della scena 3D
  useEffect(() => {
    if (!supportato || !contenitore.current) return;
    const el = contenitore.current;
    const renderer = new THREE.WebGLRenderer({ antialias: qualita !== 'bassa', alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, qualita === 'alta' ? 2 : qualita === 'media' ? 1.5 : 1));
    const ombre = qualita !== 'bassa';
    renderer.shadowMap.enabled = ombre;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const legno = texturaLegno();
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', S.ruotaVista);
    renderer.domElement.setAttribute('role', 'img');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 100);
    const PARTENZA = new THREE.Vector3(-11, 8.5, 13);
    const BERSAGLIO = new THREE.Vector3(-1.6, 1.4, 1.8);
    camera.position.copy(PARTENZA);
    const controlli = new OrbitControls(camera, renderer.domElement);
    controlli.target.copy(BERSAGLIO);
    controlli.enableDamping = true;
    controlli.minDistance = 6;
    controlli.maxDistance = 40;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = ambiente;
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6a4a, 0.9));
    const luce = new THREE.DirectionalLight(0xfff1dc, 1.8);
    luce.position.set(-6, 10, 9);
    scene.add(luce);
    // tre luci perpendicolari ai piani: le ombre del solido sono proprio le sue proiezioni ortogonali
    const luceOmbra = (pos: [number, number, number], bersaglio: [number, number, number]) => {
      const l = new THREE.DirectionalLight(0xffffff, 0.12);
      l.position.set(...pos);
      l.target.position.set(...bersaglio);
      l.castShadow = ombre;
      l.shadow.mapSize.set(qualita === 'alta' ? 2048 : 1024, qualita === 'alta' ? 2048 : 1024);
      const cam = l.shadow.camera as THREE.OrthographicCamera;
      cam.left = -5; cam.right = 5; cam.top = 5; cam.bottom = -5; cam.near = 0.5; cam.far = 40;
      l.shadow.bias = -0.0005;
      l.shadow.normalBias = 0.02;
      scene.add(l, l.target);
    };
    luceOmbra([-3, 2.3, 20], [-3, 2.3, 0]);
    luceOmbra([-3, 20, 3], [-3, 0, 3]);
    luceOmbra([-20, 2.3, 3], [0, 2.3, 3]);
    const pianoOmbra = (w: number, h: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShadowMaterial({ opacity: 0.38, color: 0x2b1a10, side: THREE.DoubleSide }));
      m.receiveShadow = true;
      return m;
    };

    const piano = (w: number, h: number, colore: number) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }));
      g.add(m);
      const bordo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: COLORI.inchiostro }));
      g.add(bordo);
      return g;
    };
    // PV: piano z = 0
    const pv = piano(LATO, ALTO, COLORI.pv);
    pv.position.set(-LATO / 2, ALTO / 2, 0);
    scene.add(pv);
    const ombraPV = pianoOmbra(LATO, ALTO);
    ombraPV.position.set(-LATO / 2, ALTO / 2, 0.004);
    scene.add(ombraPV);
    // PO: piano y = 0, dentro un gruppo che ruota attorno alla linea di terra
    const gruppoPO = new THREE.Group();
    const po = piano(LATO, LATO, COLORI.po);
    po.rotation.x = -Math.PI / 2;
    po.position.set(-LATO / 2, 0, LATO / 2);
    gruppoPO.add(po);
    const ombraPO = pianoOmbra(LATO, LATO);
    ombraPO.rotation.x = -Math.PI / 2;
    ombraPO.position.set(-LATO / 2, 0.004, LATO / 2);
    gruppoPO.add(ombraPO);
    scene.add(gruppoPO);
    // PL: piano x = 0, ruota attorno all'asse verticale
    const gruppoPL = new THREE.Group();
    const pl = piano(LATO, ALTO, COLORI.pl);
    pl.rotation.y = Math.PI / 2;
    pl.position.set(0, ALTO / 2, LATO / 2);
    gruppoPL.add(pl);
    const ombraPL = pianoOmbra(LATO, ALTO);
    ombraPL.rotation.y = Math.PI / 2;
    ombraPL.position.set(-0.004, ALTO / 2, LATO / 2);
    gruppoPL.add(ombraPL);
    const ombrePiani = [ombraPV, ombraPO, ombraPL];
    scene.add(gruppoPL);

    const solidoGruppo = new THREE.Group();
    scene.add(solidoGruppo);
    const lineePV = new THREE.Group(), lineePO = new THREE.Group(), lineePL = new THREE.Group(), lineeRaggi = new THREE.Group();
    scene.add(lineePV);
    gruppoPO.add(lineePO);
    gruppoPL.add(lineePL);
    scene.add(lineeRaggi);
    const pulisci = (g: THREE.Group) => {
      g.children.forEach((c) => {
        const o = c as THREE.LineSegments | THREE.Mesh;
        o.geometry?.dispose();
        (o.material as THREE.Material)?.dispose?.();
      });
      g.clear();
    };
    const segmenti = (punti: number[], tratteggiato: boolean, colore = COLORI.inchiostro) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(punti, 3));
      const mat = tratteggiato ? new THREE.LineDashedMaterial({ color: colore, dashSize: 0.12, gapSize: 0.08 }) : new THREE.LineBasicMaterial({ color: colore });
      const l = new THREE.LineSegments(g, mat);
      if (tratteggiato) l.computeLineDistances();
      return l;
    };
    // le linee in vista stanno un po' più vicine a chi guarda di quelle nascoste
    const proietta = (lista: LineaVista[], f: (p: V3, d: number) => V3) => {
      const visibili: number[] = [], nascoste: number[] = [];
      lista.forEach((l) => (l.nascosta ? nascoste.push(...f(l.a, 0.006), ...f(l.b, 0.006)) : visibili.push(...f(l.a, 0.014), ...f(l.b, 0.014))));
      return [segmenti(visibili, false), segmenti(nascoste, true, 0x7a6a60)];
    };

    let animRibalta = { da: [0, 0], a: [0, 0], t0: 0 };
    let animCamera: { da: THREE.Vector3; a: THREE.Vector3; tda: THREE.Vector3; ta: THREE.Vector3; t0: number } | null = null;

    scena.current = {
      aggiorna: (v, opz) => {
        pulisci(solidoGruppo);
        [lineePV, lineePO, lineePL, lineeRaggi].forEach(pulisci);
        const pos: number[] = [];
        v.facce.forEach((f) => {
          for (let i = 1; i < f.length - 1; i++) [f[0], f[i], f[i + 1]].forEach((k) => pos.push(...v.vertici[k]));
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        // coordinate per la texture del legno: proiezione semplice sui lati
        const uv: number[] = [];
        for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] + pos[i + 2]) * 0.35, pos[i + 1] * 0.35);
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        const mesh = new THREE.Mesh(geo, creaMateriale(opz.materiale, legno));
        mesh.castShadow = true;
        solidoGruppo.add(mesh);
        ombrePiani.forEach((o) => (o.visible = opz.proiezioni));
        const vivi: number[] = [];
        spigoliVivi(v.vertici, v.facce).forEach((s) => vivi.push(...v.vertici[s.a], ...v.vertici[s.b]));
        solidoGruppo.add(segmenti(vivi, false));
        if (opz.proiezioni) {
          lineePV.add(...proietta(v.pv, (p, d) => [p[0], p[1], d]));
          lineePO.add(...proietta(v.po, (p, d) => [p[0], d, p[2]]));
          lineePL.add(...proietta(v.pl, (p, d) => [-d, p[1], p[2]]));
        }
        if (opz.raggi && v.pochiVertici) {
          const r: number[] = [];
          v.vertici.forEach((p) => r.push(...p, p[0], p[1], 0, ...p, p[0], 0, p[2], ...p, 0, p[1], p[2]));
          lineeRaggi.add(segmenti(r, false, 0xa3a9b1));
        }
      },
      ribalta: (n) => {
        // con i piani aperti il solido coprirebbe le viste: lo nascondiamo
        solidoGruppo.visible = n === 0;
        lineeRaggi.visible = n === 0;
        // le ombre valgono solo con i piani chiusi
        ombrePiani.forEach((o) => (o.visible = n === 0));
        animRibalta = { da: [gruppoPO.rotation.x, gruppoPL.rotation.y], a: [n >= 1 ? Math.PI / 2 : 0, n >= 2 ? Math.PI / 2 : 0], t0: performance.now() };
      },
      vista: (fr) => {
        animCamera = {
          da: camera.position.clone(),
          a: fr ? new THREE.Vector3(0, 0.2, 21) : PARTENZA.clone(),
          tda: controlli.target.clone(),
          ta: fr ? new THREE.Vector3(0, -0.6, 0) : BERSAGLIO.clone(),
          t0: performance.now(),
        };
      },
    };

    const ridimensiona = () => {
      const w = el.clientWidth || 600;
      const h = Math.round(w * 0.68);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    ridimensiona();
    const ro = new ResizeObserver(ridimensiona);
    ro.observe(el);

    let raf = 0;
    const ciclo = (ora: number) => {
      const t = Math.min(1, (ora - animRibalta.t0) / 1400);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      gruppoPO.rotation.x = animRibalta.da[0] + (animRibalta.a[0] - animRibalta.da[0]) * e;
      gruppoPL.rotation.y = animRibalta.da[1] + (animRibalta.a[1] - animRibalta.da[1]) * e;
      if (animCamera) {
        const tc = Math.min(1, (ora - animCamera.t0) / 1200);
        const ec = 1 - Math.pow(1 - tc, 3);
        camera.position.lerpVectors(animCamera.da, animCamera.a, ec);
        controlli.target.lerpVectors(animCamera.tda, animCamera.ta, ec);
        if (tc >= 1) animCamera = null;
      }
      controlli.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(ciclo);
    };
    raf = requestAnimationFrame(ciclo);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controlli.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      legno.dispose();
      ambiente.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
      scena.current = null;
    };
  }, [supportato, qualita]);

  useEffect(() => {
    scena.current?.aggiorna(viste, { proiezioni, raggi, materiale });
  }, [viste, proiezioni, raggi, materiale, qualita]);

  useEffect(() => {
    scena.current?.ribalta(ribalta);
    if (ribalta === 2) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ribalta]);

  useEffect(() => {
    scena.current?.vista(frontale);
  }, [frontale]);

  function pulsanteRibalta() {
    if (lim) setRibalta((r) => (r >= 2 ? 0 : r + 1));
    else setRibalta((r) => (r === 2 ? 0 : 2));
    if (ribalta < 2 && !frontale) setFrontale(true);
    if (ribalta >= 2) setFrontale(false);
  }
  const etichettaRibalta = ribalta === 2 ? S.chiudi : lim ? `${S.ribalta} (${ribalta + 1}/2)` : S.ribalta;

  return (
    <div className="solido3d">
      {attivita.solidi.length > 1 && (
        <label className="campo campo-riga">
          {S.scegli}
          <select value={solido} onChange={(e) => { setSolido(e.target.value as IdSolido); setAngolo(0); setInclinazione(0); }}>
            {attivita.solidi.map((s) => (
              <option key={s} value={s}>
                {SOLIDI_DISPONIBILI[s]().nome}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="riga">
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setAngolo((a) => a - Math.PI / 12)} aria-label={`${S.ruota} ⟲`}>
          <Icona nome="ruota" /> {S.ruota}
        </button>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setInclinazione((i) => (i ? 0 : -Math.PI / 9))} aria-pressed={inclinazione !== 0}>
          ↻ Inclina
        </button>
        <span className="gruppo-scelte" role="group" aria-label="Materiale">
          {(Object.keys(NOMI_MATERIALI) as Materiale[]).map((m) => (
            <button key={m} type="button" className="scelta" aria-pressed={materiale === m} onClick={() => setMateriale(m)}>
              {NOMI_MATERIALI[m]}
            </button>
          ))}
        </span>
        <label className="riga piccolo">
          <input type="checkbox" checked={proiezioni} onChange={(e) => setProiezioni(e.target.checked)} /> {S.proiezioni}
        </label>
        <label className="riga piccolo">
          <input type="checkbox" checked={raggi} onChange={(e) => setRaggi(e.target.checked)} /> {S.raggi}
        </label>
      </div>
      {supportato ? (
        <>
          <div ref={contenitore} className="solido-tela" />
          <div className="riga">
            {attivita.ribaltamento && (
              <button type="button" className="pulsante pulsante-primario" onClick={pulsanteRibalta}>
                {etichettaRibalta}
              </button>
            )}
            <button type="button" className="pulsante pulsante-piccolo" onClick={() => setFrontale((f) => !f)}>
              {frontale ? S.vistaLibera : S.vistaFronte}
            </button>
            <span className="tenue piccolo">{S.ruotaVista}</span>
          </div>
          <ul className="legenda-piani">
            <li><span style={{ background: '#9dbad6' }} />{S.pv}</li>
            <li><span style={{ background: '#e7c98b' }} />{S.po}</li>
            <li><span style={{ background: '#e3aaa2' }} />{S.pl}</li>
          </ul>
        </>
      ) : (
        <p className="avviso">{S.nonSupportato}</p>
      )}
      <h3>{S.foglio}</h3>
      <ZoomPan>
        <Foglio v={viste} raggi={raggi} />
      </ZoomPan>
      {!supportato && (
        <button type="button" className="pulsante" onClick={onCompletata}>
          {T.attivita.fatto}
        </button>
      )}
    </div>
  );
}
