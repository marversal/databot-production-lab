"use client";

import { useEffect, useLayoutEffect, useState } from "react";

const STAGE_W = 1604;
const STAGE_H = 986;

const LINKS = {
  stack: "https://databot-lovat.vercel.app/",
  link: "https://x.com/DATABOTSNFT",
  purpose: "https://x.com/DATABOTSNFT",
  data: "https://x.com/DATABOTSNFT",
  marversal: "https://x.com/DATABOTSNFT",
  trailer: "https://sites.google.com/view/thewhere2movie",
} as const;

const VIDEOS = {
  databot: "/videos/databot_360.mp4",
  loadbot: "/videos/loadbot_360.mp4",
  killabot: "/videos/killabot_360.mp4",
} as const;

type ModelId = "databot" | "loadbot" | "killabot";
type Pose = "idle" | "load";
type ViewId = "front" | "threequarter" | "side" | "back";
type Center = "video" | "sprite" | "cube" | "pad";
type CubeId = "green" | "gold";
type Purpose = "stack" | "link";

const VIEWS: { id: ViewId; label: string; face: string }[] = [
  { id: "front", label: "FRONT", face: "/view-buttons/front.png" },
  { id: "threequarter", label: "3/4", face: "/view-buttons/threequarter.png" },
  { id: "side", label: "SIDE", face: "/view-buttons/side.png" },
  { id: "back", label: "BACK", face: "/view-buttons/back.png" },
];

const VIEW_ART: Record<"databot" | "loadbot", Record<Pose, Record<ViewId, string>>> = {
  databot: {
    idle: {
      front: "/sprites/databot_front.png",
      threequarter: "/sprites/databot_34.png",
      side: "/sprites/databot_side.png",
      back: "/sprites/databot_back.png",
    },
    load: {
      front: "/sprites/databot_loadfront.png",
      threequarter: "/sprites/databot_load34.png",
      side: "/sprites/databot_load_side.png",
      back: "/sprites/databot_load_back.png",
    },
  },
  loadbot: {
    idle: {
      front: "/sprites/loadbot_front.png",
      threequarter: "/sprites/loadbot_34.png",
      side: "/sprites/loadbot_side.png",
      back: "/sprites/loadbot_back.png",
    },
    load: {
      front: "/sprites/loadbot_load_front.png",
      threequarter: "/sprites/loadbot_load_34.png",
      side: "/sprites/loadbot_load_side.png",
      back: "/sprites/loadbot_load_back.png",
    },
  },
};

function viewSrc(model: ModelId, pose: Pose, view: ViewId) {
  if (model === "killabot") return null;
  return VIEW_ART[model][pose][view];
}

const WAVE = [
  28, 46, 70, 40, 88, 54, 32, 76, 48, 92, 36, 64, 22, 80, 50, 96, 42, 68, 30,
  84, 58, 24, 74, 44, 90, 38, 62, 26, 82, 52, 34, 72, 46, 88, 40, 60,
];

const MODEL_COPY: Record<
  ModelId,
  { name: string; flavor: string; unit: string }
> = {
  databot: {
    name: "DATABOT",
    flavor: "NEON GREEN / MEDIUM DAMAGE",
    unit: "DATABOT-01",
  },
  loadbot: {
    name: "LOADBOT",
    flavor: "GOLD PLATED / LOW DAMAGE",
    unit: "LOADBOT-01",
  },
  killabot: {
    name: "KILLABOT",
    flavor: "DOING THE MOST",
    unit: "KILLABOT-01",
  },
};

const METER_LEVELS = [5, 7, 4, 6, 3, 7, 5, 2];

function useFitScale() {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const apply = () => {
      const next = Math.min(
        window.innerWidth / STAGE_W,
        window.innerHeight / STAGE_H,
      );
      setScale(next > 0 ? next : 1);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);
  return scale;
}

function ViewArt({ src }: { src: string }) {
  return <img className="stage-frame" src={src} alt="" />;
}

function SkullIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M32 4C18.2 4 8 15 8 29.2c0 8.4 4 15.2 9.2 19l.4 8.2h7.6V48h4.4v8.4h5v-8.4H39v8.4h7.6l.4-8.2C52 44.4 56 37.6 56 29.2 56 15 45.8 4 32 4zM22.2 28.2a5.4 5.4 0 1 0 .1 0zM41.6 28.2a5.4 5.4 0 1 0 .1 0zM28.2 40.5h7.6v7.2h-7.6z"
      />
    </svg>
  );
}

function Ban() {
  return (
    <span className="ban" aria-hidden="true">
      X
    </span>
  );
}

function Meters() {
  return (
    <div className="meters" aria-hidden="true">
      {METER_LEVELS.map((level, meter) => (
        <div className="meter" key={meter}>
          {Array.from({ length: 7 }, (_, index) => (
            <i key={index} className={index < level ? "lit" : ""} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function LabConsole() {
  const scale = useFitScale();
  const [model, setModel] = useState<ModelId>("databot");
  const [pose, setPose] = useState<Pose>("idle");
  const [purpose, setPurpose] = useState<Purpose>("stack");
  const [view, setView] = useState<ViewId | null>(null);
  const [cube, setCube] = useState<CubeId | null>(null);
  const [center, setCenter] = useState<Center>("video");
  const [videoOk, setVideoOk] = useState(false);
  const [popup, setPopup] = useState(false);

  const copy = MODEL_COPY[model];
  const classified = model === "killabot";

  useEffect(() => {
    if (center !== "video") return;
    const src = VIDEOS[model];
    const ac = new AbortController();
    let gone = false;
    fetch(src, { method: "HEAD", signal: ac.signal })
      .then((response) => {
        if (gone) return;
        if (!response.ok) {
          setVideoOk(false);
          if (model === "killabot") setCenter("pad");
          else {
            setCenter("sprite");
            setView("front");
            setPose("idle");
          }
          return;
        }
        setVideoOk(true);
      })
      .catch(() => {
        if (gone || ac.signal.aborted) return;
        setVideoOk(false);
        if (model === "killabot") setCenter("pad");
        else {
          setCenter("sprite");
          setView("front");
          setPose("idle");
        }
      });
    return () => {
      gone = true;
      ac.abort();
    };
  }, [center, model]);

  useEffect(() => {
    if (!popup) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPopup(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  function enterBot(next: "databot" | "loadbot") {
    setModel(next);
    setPose("idle");
    setPurpose(next === "databot" ? "stack" : "link");
    setView(null);
    setCube(null);
    setCenter("video");
    setVideoOk(false);
    setPopup(false);
  }

  function enterKillabot() {
    setModel("killabot");
    setView(null);
    setCube(null);
    setCenter("pad");
    setVideoOk(false);
    setPopup(false);
  }

  function selectView(next: ViewId) {
    if (classified) return;
    setView(next);
    setCenter("sprite");
  }

  function selectCube(next: CubeId) {
    if (classified) return;
    setCube(next);
    setCenter("cube");
  }

  function downloadStl() {
    const anchor = document.createElement("a");
    anchor.href = "/killab0t.stl";
    anchor.download = "killab0t.stl";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setCenter("video");
    setVideoOk(false);
    setPopup(true);
  }

  const shownView: ViewId = center === "sprite" && view ? view : "front";
  const shownArt =
    model === "killabot" ? null : viewSrc(model, pose, shownView);

  const showKillabot = classified && !(center === "video" && videoOk);

  let subjectLabel = "Empty pad";
  if (showKillabot) subjectLabel = "KILLABOT";
  else if (center === "video" && videoOk) subjectLabel = `${copy.name} 360 video`;
  else if (center === "sprite" && view) {
    subjectLabel = `${copy.name} ${pose} ${shownView}`;
  } else if (center === "cube" && cube) subjectLabel = `${cube} cube`;

  return (
    <div className="viewport">
      <div
        className="stage-slot"
        style={{ width: STAGE_W * scale, height: STAGE_H * scale }}
      >
        <div
          className={classified ? "stage is-kill" : "stage"}
          style={{ transform: `scale(${scale})` }}
          data-model={model}
          data-pose={pose}
          data-center={center}
          data-view={view ?? ""}
          data-cube={center === "cube" ? cube ?? "" : ""}
          data-popup={popup ? "open" : "closed"}
        >
          <aside className="rail-left">
            <section className="panel identity">
              <h1 className="lab-name">DATABOT</h1>
              <p className="lab-sub">PRODUCTION LAB</p>
              <div className="rule" />
              <p className="meta">BOTS ONLINE [ 3 ]</p>
              <p className="meta">POWER: 100% NOMINAL</p>
              <div className="loader">
                <span className="loader-label">LOADER:</span>
                <Meters />
              </div>
            </section>

            <section className="panel detail">
              <p className="panel-label">TECH</p>
              {classified ? (
                <button type="button" className="stl" onClick={downloadStl}>
                  0 /<br />
                  DOWNLOAD
                  <br />
                  KILLABOT
                  <br />
                  [STL]
                </button>
              ) : (
                <div className="tech-frame" aria-hidden="true">
                  <div className="tech-graphic" />
                  <span className="tech-scan" />
                </div>
              )}
            </section>

            <section className="panel">
              <p className="panel-label">MODEL SPEC</p>
              <div className="stats">
                <p className="stat">
                  <b>UNIT:</b> {copy.unit}
                </p>
                <p className="stat">
                  <b>STATUS:</b> ACTIVE
                </p>
                <p className="stat">
                  <b>TASK:</b>{" "}
                  {model === "databot" ? "STACK" : model === "loadbot" ? "LOAD" : "IDLE"}
                </p>
                <p className="stat">
                  <b>FRAME:</b> STANDARD
                </p>
                <p className="stat">
                  <b>LOADOUT:</b> NONE
                </p>
                <p className="stat">
                  <b>POS:</b> CENTER
                </p>
                <p className="stat">
                  <b>SYS:</b> OPTIMAL
                </p>
              </div>
              {classified ? <p className="stamp">CLASSIFIED</p> : null}
            </section>

            <section className="panel stream">
              <p className="panel-label">DATA STREAM</p>
              <div className="wave" aria-hidden="true">
                {WAVE.map((height, index) => (
                  <span
                    key={index}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${(index % 9) * 0.12}s`,
                    }}
                  />
                ))}
              </div>
              <div className="stream-foot">
                <p className="signal">&gt;_BEWARE: KILLABOT</p>
                <button
                  type="button"
                  className="skull"
                  onClick={enterKillabot}
                  aria-label="Open classified KILLABOT"
                >
                  <SkullIcon />
                </button>
              </div>
              <footer className="footer">
                <a
                  className="data-link"
                  href={LINKS.data}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  DATABOT: ACTIVE
                </a>
                <p className="footer-line">
                  DATABOT LAB CONSOLE //{" "}
                  <span className="footer-year">
                    <a
                      href={LINKS.marversal}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      MARVERSAL
                    </a>{" "}
                    2026
                  </span>
                </p>
              </footer>
              {classified ? <p className="stamp stamp-most">DOING THE MOST</p> : null}
            </section>
          </aside>

          <section className="center" aria-label={subjectLabel}>
            {center === "video" && videoOk ? (
              <video
                key={VIDEOS[model]}
                className="stage-frame"
                src={VIDEOS[model]}
                muted
                playsInline
                loop
                autoPlay
                ref={(node) => {
                  if (!node) return;
                  node.muted = true;
                  void node.play().catch(() => undefined);
                }}
                onError={() => {
                  setVideoOk(false);
                  if (model === "killabot") setCenter("pad");
                  else {
                    setCenter("sprite");
                    setView("front");
                    setPose("idle");
                  }
                }}
              />
            ) : null}
            {center === "sprite" && shownArt ? <ViewArt src={shownArt} /> : null}
            {showKillabot ? (
              <img className="stage-frame" src="/sprites/killabot_idle.png" alt="" />
            ) : null}
            {center === "cube" && cube ? (
              <div className="cube-stage">
                <img className="stage-frame" src={`/cubes/${cube}.png`} alt="" />
                <div className="cube-motion" aria-hidden="true">
                  <img className="stage-frame" src={`/cubes/${cube}.png`} alt="" />
                </div>
                <div className="cube-scan-clip" aria-hidden="true">
                  <span className="tech-scan" />
                </div>
              </div>
            ) : null}
          </section>

          <aside className="panel rail-right">
            <div>
              {center === "cube" && cube ? (
                <h2 className="model-name cube-label">
                  {cube === "green" ? "Model: DATA CUBE" : "Model: LINK CUBE"}
                </h2>
              ) : (
                <>
                  <p className="eyebrow">MODEL:</p>
                  <h2 className="model-name">{copy.name}</h2>
                </>
              )}
            </div>

            <div>
              <p className="k">COLOR</p>
              <div className="swatches">
                <button
                  type="button"
                  className={model === "databot" ? "swatch green on" : "swatch green"}
                  aria-label={classified ? "Return to DATABOT" : "Select DATABOT"}
                  aria-pressed={model === "databot"}
                  onClick={() => {
                    if (model !== "databot") enterBot("databot");
                  }}
                >
                  {classified ? <Ban /> : null}
                </button>
                <button
                  type="button"
                  className={model === "loadbot" ? "swatch gold on" : "swatch gold"}
                  aria-label={classified ? "Return to LOADBOT" : "Select LOADBOT"}
                  aria-pressed={model === "loadbot"}
                  onClick={() => {
                    if (model !== "loadbot") enterBot("loadbot");
                  }}
                >
                  {classified ? <Ban /> : null}
                </button>
              </div>
              <p className="flavor">{copy.flavor}</p>
            </div>

            <div>
              <p className="k">PURPOSE</p>
              {classified ? (
                <div className="row">
                  <button type="button" className="hud-btn danger inert">
                    KILL
                  </button>
                  <button type="button" className="hud-btn danger inert">
                    MAYHEM
                  </button>
                </div>
              ) : (
                <div className="row">
                  <a
                    className={purpose === "stack" ? "hud-btn on" : "hud-btn"}
                    href={LINKS.stack}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPurpose("stack")}
                  >
                    STACK
                  </a>
                  <a
                    className={purpose === "link" ? "hud-btn on" : "hud-btn"}
                    href={LINKS.purpose}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPurpose("link")}
                  >
                    LINK
                  </a>
                </div>
              )}
            </div>

            <div>
              <p className="k">POSE</p>
              {classified ? (
                <div className="row">
                  <button type="button" className="hud-btn danger inert">
                    CLEAN
                  </button>
                  <button type="button" className="hud-btn danger inert">
                    ROBITICAL
                  </button>
                </div>
              ) : (
                <div className="row">
                  <button
                    type="button"
                    className={pose === "idle" ? "hud-btn on" : "hud-btn"}
                    aria-pressed={pose === "idle"}
                    onClick={() => setPose("idle")}
                  >
                    IDLE
                  </button>
                  <button
                    type="button"
                    className={pose === "load" ? "hud-btn on" : "hud-btn"}
                    aria-pressed={pose === "load"}
                    onClick={() => setPose("load")}
                  >
                    LOAD
                  </button>
                </div>
              )}
            </div>

            <div>
              <p className="k">CUBE</p>
              <div className="cubes">
                <button
                  type="button"
                  className={
                    center === "cube" && cube === "green"
                      ? "cube-btn green on"
                      : "cube-btn green"
                  }
                  aria-label="Green cube"
                  aria-pressed={center === "cube" && cube === "green"}
                  onClick={() => selectCube("green")}
                >
                  {classified ? <Ban /> : null}
                </button>
                <button
                  type="button"
                  className={
                    center === "cube" && cube === "gold"
                      ? "cube-btn gold on"
                      : "cube-btn gold"
                  }
                  aria-label="Gold cube"
                  aria-pressed={center === "cube" && cube === "gold"}
                  onClick={() => selectCube("gold")}
                >
                  {classified ? <Ban /> : null}
                </button>
              </div>
            </div>

            {classified ? (
              <div className="kill-links">
                <a
                  className="hud-btn danger"
                  href="https://opensea.io/DATABOTS"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  DATA_LIST
                </a>
                <a
                  className="hud-btn danger"
                  href={LINKS.trailer}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WATCH TRAILER
                </a>
              </div>
            ) : null}

            <div>
              {classified ? (
                <button
                  type="button"
                  className="hud-btn danger home-btn"
                  onClick={() => enterBot("databot")}
                >
                  HOME
                </button>
              ) : (
                <>
                  <p className="k">VIEWS</p>
                  <div className="views">
                    {VIEWS.map((item) => {
                      const on = center === "sprite" && view === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={on ? "view on" : "view"}
                          aria-label={item.label}
                          aria-pressed={on}
                          onClick={() => selectView(item.id)}
                        >
                          <span
                            className="view-face"
                            style={{ backgroundImage: `url(${item.face})` }}
                          />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </aside>

          {popup ? (
            <div className="popup" role="dialog" aria-label="Follow DATAB0T">
              <div className="popup-card">
                <button
                  type="button"
                  className="popup-close"
                  onClick={() => setPopup(false)}
                >
                  CLOSE
                </button>
                <a
                  className="popup-link"
                  href={LINKS.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  FOLLOW DATAB0T ON X
                </a>
                <p className="popup-sub">FOR NFT DROP</p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
