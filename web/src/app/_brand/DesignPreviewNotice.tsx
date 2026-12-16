"use client";
import { useLayoutEffect, useState } from "react";
export function DesignPreviewNotice() {
  const [message,setMessage] = useState("Review only. Saving, sign-in, payments and messaging are disabled.");
  useLayoutEffect(() => {
    const original = window.fetch;
    window.fetch = (input,init) => {
      const method = init?.method ?? (input instanceof Request ? input.method : "GET");
      if (!["GET","HEAD"].includes(method.toUpperCase())) return Promise.reject(new Error("This design preview cannot save data or send messages."));
      return original(input,init);
    };
    const stop = (event:Event) => {
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest("a");
      const external = anchor && new URL(anchor.href,location.href).origin !== location.origin;
      const action = target?.closest("button") && !target.closest(".s7-video-hero-toggle,.hd-btn,[data-preview-local]");
      if (event.type === "submit" || external || action || target?.closest(".sb")) {
        event.preventDefault();event.stopImmediatePropagation();setMessage("Preview only: this action is disabled. Nothing was saved or sent.");
      }
    };
    document.addEventListener("click",stop,true);document.addEventListener("submit",stop,true);
    return () => { window.fetch=original;document.removeEventListener("click",stop,true);document.removeEventListener("submit",stop,true); };
  },[]);
  return <aside aria-label="Design preview" style={{padding:"12px 20px",background:"#FDBA2F",color:"#000",font:"400 14px/1.5 system-ui,sans-serif",textAlign:"center"}}><strong>DESIGN PREVIEW — NOT LIVE.</strong> <span role="status">{message}</span></aside>;
}
