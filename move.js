/* ย้าย Map Editor จาก GitHub Pages ไป Cloudflare
   Purpose : งานที่บันทึกอัตโนมัติอยู่ใน localStorage ซึ่งผูกกับที่อยู่เว็บ จึงต้องส่งข้ามไปเอง
   How     : ที่อยู่เดิมแสดงแถบ "ย้ายงาน" → เปิดที่อยู่ใหม่ (?move=1) → ส่งงานที่เปิดอยู่ด้วย postMessage
             ที่อยู่ใหม่รับงาน ใส่ลงแอป แล้วบันทึกลงเครื่อง; ตรวจ origin ทั้งสองฝั่ง
             ถ้าส่งไม่ได้ ใช้ปุ่ม "บันทึก" ได้ไฟล์ .json แล้วเปิดไฟล์นั้นที่ที่อยู่ใหม่แทน
   Uses    : state, startCourse, saveState, STORE_KEY, DEFAULT_TRACK, toast จาก index.html */
(function () {
  "use strict";
  const OLD_ORIGIN = "https://patsin1981.github.io";
  const NEW_ORIGIN = "https://mapeditor.trackgridstudio.com";
  const HIDE_KEY = "course-builder-moveHide";   // กด "ภายหลัง" = ซ่อนแถบ 1 วัน

  const isProject = (d) => !!d && Array.isArray(d.track) && d.track.length >= 2;
  // มีงานที่ผู้ใช้ทำไว้จริงไหม (ไม่ใช่สนามตัวอย่างที่ยังไม่แก้)
  function hasWork(d) {
    return JSON.stringify(d.track) !== JSON.stringify(DEFAULT_TRACK) || d.sections.length > 0 ||
      d.items.some((i) => i.type !== "start") || Object.keys(d.adjL).length > 0 || Object.keys(d.adjR).length > 0;
  }

  function bar(text) {
    const d = document.createElement("div");
    d.id = "move-bar";
    d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:20000;max-width:560px;margin:0 auto;background:#fff;color:#1d2321;" +
      "border:1px solid #d6311f;border-radius:10px;padding:12px 14px;font-size:15px;line-height:1.5;box-shadow:0 4px 18px rgba(0,0,0,.3)";
    const p = document.createElement("div");
    p.textContent = text;
    d.appendChild(p);
    document.body.appendChild(d);
    return { el: d, say: (t) => { p.textContent = t; } };
  }
  function button(label, primary, onClick) {
    const b = document.createElement("button");
    b.type = "button"; b.className = primary ? "btn primary" : "btn"; b.textContent = label;
    b.style.cssText = "min-height:44px;margin:10px 8px 0 0";
    b.addEventListener("click", onClick);
    return b;
  }

  // ---------- ที่อยู่เดิม (github.io) ----------
  function oldSide() {
    if ((+localStorage.getItem(HIDE_KEY) || 0) > Date.now()) return;
    const b = bar("Map Editor ย้ายไปที่ mapeditor.trackgridstudio.com แล้ว กด \"ย้ายงาน\" เพื่อส่งงานที่เปิดอยู่ไปที่อยู่ใหม่");
    const go = button("ย้ายงาน", true, () => {
      const w = window.open(NEW_ORIGIN + "/?move=1", "_blank");
      if (!w) { b.say("เปิดหน้าใหม่ไม่ได้ ให้กด \"บันทึก\" แล้วเปิดไฟล์นั้นที่ mapeditor.trackgridstudio.com แทน"); return; }
      b.say("กำลังส่งงานไปที่อยู่ใหม่...");
      const timer = setTimeout(() => {
        b.say("หน้าใหม่ไม่ตอบ ให้เปิดที่อยู่เดิมในเบราว์เซอร์แล้วลองอีกครั้ง หรือกด \"บันทึก\" แล้วเปิดไฟล์นั้นที่ mapeditor.trackgridstudio.com");
      }, 20000);
      const onMsg = (e) => {
        if (e.origin !== NEW_ORIGIN || e.source !== w || !e.data) return;
        if (e.data.t === "me-move-ready") {
          w.postMessage({ t: "me-move-data", v: 1, data: JSON.parse(JSON.stringify(state)) }, NEW_ORIGIN);
        } else if (e.data.t === "me-move-done" || e.data.t === "me-move-cancel") {
          clearTimeout(timer);
          window.removeEventListener("message", onMsg);
          if (e.data.t === "me-move-done") {
            b.say("ย้ายงานเรียบร้อย ใช้ต่อที่ mapeditor.trackgridstudio.com ได้เลย ถ้าติดตั้งแอปไว้ ให้ติดตั้งใหม่จากที่อยู่ใหม่");
            go.remove();
          } else b.say("ยกเลิกแล้ว งานที่ที่อยู่ใหม่ไม่เปลี่ยน");
        }
      };
      window.addEventListener("message", onMsg);
    });
    b.el.append(go, button("ภายหลัง", false, () => {
      try { localStorage.setItem(HIDE_KEY, String(Date.now() + 864e5)); } catch (e) { /* แค่จำการซ่อนไม่ได้ */ }
      b.el.remove();
    }));
  }

  // ---------- ที่อยู่ใหม่ (Cloudflare) ----------
  function newSide() {
    if (new URLSearchParams(location.search).get("move") !== "1") return;
    history.replaceState(null, "", location.pathname);
    const from = window.opener;
    if (!from) return;
    const b = bar("กำลังรับงานจากที่อยู่เดิม...");
    const timer = setTimeout(() => b.el.remove(), 20000);
    const onMsg = (e) => {
      if (e.origin !== OLD_ORIGIN || e.source !== from || !e.data || e.data.t !== "me-move-data") return;
      window.removeEventListener("message", onMsg);
      clearTimeout(timer);
      b.el.remove();
      const data = e.data.data;
      if (e.data.v !== 1 || !isProject(data) ||
          (hasWork(state) && !confirm(`ที่นี่มีงาน "${state.name}" อยู่แล้ว แทนที่ด้วย "${data.name}" จากที่อยู่เดิมไหม`))) {
        from.postMessage({ t: "me-move-cancel" }, OLD_ORIGIN);
        return;
      }
      saveState();
      Object.assign(state, data);
      startCourse(true);
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, data: state }));
      } catch (err) {
        console.warn("move: save failed", err);
        toast("รับงานแล้ว แต่บันทึกลงเครื่องไม่สำเร็จ ให้กดบันทึกเป็นไฟล์");
        from.postMessage({ t: "me-move-cancel" }, OLD_ORIGIN);
        return;
      }
      toast("รับงานจากที่อยู่เดิมแล้ว");
      from.postMessage({ t: "me-move-done" }, OLD_ORIGIN);
    };
    window.addEventListener("message", onMsg);
    from.postMessage({ t: "me-move-ready" }, OLD_ORIGIN);
  }

  if (location.origin === OLD_ORIGIN) oldSide();
  else if (location.origin === NEW_ORIGIN) newSide();
})();
