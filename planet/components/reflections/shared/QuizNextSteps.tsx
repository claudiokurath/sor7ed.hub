'use client'
import {usePublicPageCopy} from '@/components/page/PublicPageCopy'

const options = {
  starting:{tool:'brain-dump-sorter',toolTitle:'Brain Dump Sorter',toolReason:'Get the task out of your head and identify a smaller first step.',guide:'finish-projects-with-adhd',guideTitle:'Finishing projects with ADHD',guideReason:'Explore why starting and finishing can need different kinds of support.'},
  focus:{tool:'brain-dump-sorter',toolTitle:'Brain Dump Sorter',toolReason:'Park the side ideas and choose what needs your attention now.',guide:'adhd-phone-addiction-scrolling-loop',guideTitle:'Breaking the scrolling loop',guideReason:'Look at practical ways to interrupt attention traps.'},
  choices:{tool:'decision-paralysis-solver',toolTitle:'Decision Paralysis Solver',toolReason:'Compare the options and make the next decision smaller.',guide:'decision-fatigue-brain-quits',guideTitle:'When decision fatigue takes over',guideReason:'Understand why choosing gets harder when your brain is tired.'},
  reflection:{tool:'decision-paralysis-solver',toolTitle:'Decision Paralysis Solver',toolReason:'Turn what you noticed into a practical choice about what to try next.',guide:'when-you-dont-know-what-you-want',guideTitle:'When you don’t know what you want',guideReason:'Explore preferences and uncertainty without needing a perfect answer.'},
} as const
export function QuizNextSteps({topic='starting',includeTool=true}:{topic?:keyof typeof options;includeTool?:boolean}) {
 const copy=usePublicPageCopy(), next=options[topic]
 const tool=includeTool && copy.publishedTools?.includes(next.tool)
 const guide=copy.publishedGuides?.includes(next.guide)
 return <section className="quiz-next-steps" aria-label="Your next useful step">
   <h2>Try one useful next step</h2><p>These suggestions are a starting point, not a diagnosis or a prescription. Choose what feels useful.</p>
   <div className="quiz-next-grid">
    {tool ? <a href={`/tools/${next.tool}`}><span>Try a tool</span><h3>{next.toolTitle}</h3><p>{next.toolReason}</p></a> : null}
    {guide ? <a href={`/guidebooks/${next.guide}`}><span>Read a guide</span><h3>{next.guideTitle}</h3><p>{next.guideReason}</p></a> : null}
    {!tool && !guide ? <a href="/tools"><h3>Explore the Toolbox</h3><p>Choose a practical tool for what you need help with today.</p></a> : null}
   </div>
 </section>
}
