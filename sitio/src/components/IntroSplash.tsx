"use client";

import { useEffect, useState } from "react";

const SEEN_KEY = "terraglobal-intro-visto";
const WORD = "TERRAGLOBAL";

/** Animación de bienvenida: se muestra una vez por sesión del navegador. */
export default function IntroSplash() {
  const [state, setState] = useState<"hidden" | "show" | "leave">("hidden");

  function finish() {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    document.documentElement.style.overflow = "";
    setState("hidden");
  }

  function skip() {
    setState("leave");
    setTimeout(finish, 650);
  }

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState("show");
    document.documentElement.style.overflow = "hidden";
    const leave = setTimeout(() => setState("leave"), reduced ? 700 : 2900);
    const done = setTimeout(finish, reduced ? 1000 : 3700);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (state === "hidden") return null;

  return (
    <div className={"intro-splash" + (state === "leave" ? " is-leaving" : "")} role="presentation" onClick={skip}>
      <div className="intro-center">
        <svg
          className="intro-globe"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <h1 className="intro-word" aria-label={WORD}>
          {WORD.split("").map((letter, i) => (
            <span key={i} style={{ animationDelay: `${0.55 + 0.06 * i}s` }}>
              {letter}
            </span>
          ))}
        </h1>
        <div className="intro-line" />
        <p className="intro-tag">Propiedades · Subastas · Inversión</p>
      </div>
      <button
        className="intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        Saltar
      </button>
    </div>
  );
}
