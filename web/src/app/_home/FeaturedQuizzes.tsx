"use client";

import { useRef } from "react";
import { ReferenceHeading } from "../_brand/ReferenceSite";
import { usePreviewCards } from "./usePreviewCards";
import suppliedQuizzes from "./owner-quizzes.json";
import "./owner-quizzes.css";

export default function FeaturedQuizzes() {
  const grid = useRef<HTMLDivElement>(null);
  usePreviewCards(grid, ".owner-quizzes-card");

  return <section id="quizzes" className="s7-wrap s7-quiz-section" aria-labelledby="featured-quizzes-heading">
    <h2 className="s7-h2" id="featured-quizzes-heading"><ReferenceHeading>Find your starting point.</ReferenceHeading></h2>
    <p className="ref-quiz-introduction">Not sure what would help? Try a short quiz to notice how you work, what gets in the way and where you could start. Explore a relevant tool or guide afterwards, at your own pace. These are reflections, not diagnoses.</p>
    <div className="owner-quizzes-quiz" ref={grid} role="region" aria-label="Quiz previews">

      {suppliedQuizzes.map((html,index)=><div className="owner-quiz-item" key={index} dangerouslySetInnerHTML={{__html:html}} />)}
  <a className="owner-quizzes-card" href="https://www.planetsorted.com/procrastination-animal">
    <span className="owner-quizzes-tag">PROCRASTINATION ANIMAL</span>
    <div className="owner-quizzes-art"><svg viewBox="0 0 300 260" aria-hidden="true">
      <circle cx="150" cy="130" r="86" fill="none" stroke="#111" strokeWidth="7" />
      <path d="M150 60v10M220 130h-10M150 200v-10M80 130h10" stroke="#111" strokeWidth="7" strokeLinecap="round" />
      <g className="owner-quizzes-clock-hand"><path d="M150 84v46l35 22" fill="none" stroke="#111" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></g>
      <circle cx="150" cy="130" r="7" fill="#111" />
    </svg></div>
    <h3 className="owner-quizzes-q">What keeps you waiting?</h3>
    <div className="owner-quizzes-foot"><span>Six questions. One small start.</span><span className="owner-quizzes-go"><span>Find out</span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFBA2E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></div>
  </a>

    </div>
  </section>;
}
