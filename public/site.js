(() => {
  "use strict";
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const projects = all(".projects article");
  const slides = all(".backdrop img");
  const featuredCases = slides.map(slide => projects.indexOf(document.getElementById(slide.dataset.case)));
  const menu = one(".menu");
  const navigation = one("#nav");
  const dialog = one("dialog");
  const feature = one("#feature");
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit"
  });
  const showTime = () => { one(".local-time").textContent = format.format(new Date()); };
  showTime();
  setInterval(showTime, 15000);
  one("#year").textContent = new Date().getFullYear();

  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navigation.classList.toggle("visible", open);
  }
  menu.addEventListener("click", event => {
    const open = !navigation.classList.contains("visible");
    toggleMenu(open);
    if (open && event.detail === 0) navigation.querySelector("a").focus();
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navigation.classList.contains("visible")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  one(".topbar").addEventListener("focusout", event => {
    if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
  });
  const mobile = window.matchMedia("(max-width: 760px)");
  mobile.addEventListener("change", () => toggleMenu(false));

  // Manual slides keep the cover still while visitors read.
  let featured = 0;
  const wrap = (i, count = projects.length) => (i + count) % count;
  function selectProject(i) {
    featured = wrap(i, slides.length);
    slides.forEach((slide, index) => slide.classList.toggle("current", index === featured));
    one("#number").textContent = String(featured + 1).padStart(2, "0");
    one(".track span").style.transform = "translateX(" + featured * 100 + "%)";
    feature.querySelector("span").textContent = projects[featuredCases[featured]].querySelector("h3").textContent;
  }
  one("#prev").addEventListener("click", () => selectProject(featured - 1));
  one("#next").addEventListener("click", () => selectProject(featured + 1));
  one(".slider").addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      selectProject(featured + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  let touch;
  one(".hero").addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  one(".hero").addEventListener("touchend", event => {
    if (!touch || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.8 * Math.abs(dy)) {
      selectProject(featured + (dx < 0 ? 1 : -1));
    }
    touch = null;
  }, {passive:true});

  const layout = all(".switch button");
  layout.forEach((button, index) => button.addEventListener("click", () => {
    one(".projects").classList.toggle("compact", index === 1);
    layout.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
  }));

  // Each article is also readable in place if JavaScript is unavailable.
  let active = 0;
  const originalTitle = document.title;
  function showCase(i, fromHistory = false) {
    active = wrap(i);
    const project = projects[active];
    one(".case-cover").src = project.querySelector("img").src;
    one(".case-inner .small").textContent = project.querySelector(".small").textContent;
    one("#case-title").textContent = project.querySelector("h3").textContent;
    const story = project.querySelector(".story").cloneNode(true);
    if (!fromHistory) {
      const hash = "#" + story.id;
      if (dialog.open) history.replaceState(history.state, "", hash);
      else history.pushState({ fromPortfolio: true }, "", hash);
    }
    document.title = one("#case-title").textContent + " — Abdelrahman Magdy";
    story.removeAttribute("id");
    one(".case-content").replaceChildren(story);
    one(".next-case").firstChild.textContent = "Next · " + projects[wrap(active+1)].querySelector("h3").textContent + " ";
    if (!dialog.open) dialog.showModal();
    clearTimeout(copyTimer);
    one(".share-case span").textContent = "Copy link";
    one(".case-scroll").scrollTop = 0;
    one(".close").focus({preventScroll:true});
  }
  all(".project, .sectors a").forEach(opener => {
    const index = projects.findIndex(project => project.querySelector("a").hash === opener.hash);
    if (index < 0 || typeof dialog.showModal !== "function") return;
    opener.setAttribute("aria-haspopup", "dialog");
    opener.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showCase(index);
    });
  });
  feature.addEventListener("click", () => showCase(featuredCases[featured]));
  one(".next-case").addEventListener("click", () => showCase(active + 1));
  one(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  // Back closes an open case. A link opened directly stays on the portfolio.
  function caseInURL() {
    return projects.findIndex(project => project.querySelector("a").hash === location.hash);
  }
  function readURL() {
    const index = caseInURL();
    if (index >= 0) showCase(index, true);
    else if (dialog.open) dialog.close();
  }
  dialog.addEventListener("close", () => {
    document.title = originalTitle;
    if (caseInURL() < 0) return;
    if (history.state?.fromPortfolio) history.back();
    else {
      history.replaceState(null, "", "#work");
      projects[active].querySelector("a").focus({preventScroll: true});
      projects[active].scrollIntoView({block: "center", behavior: "instant"});
    }
  });
  window.addEventListener("hashchange", readURL);

  let copyTimer;
  one(".share-case").addEventListener("click", async () => {
    const label = one(".share-case span");
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      if (location.href === url) label.textContent = "Link copied";
    } catch {
      window.prompt("Copy this case study link", url);
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { label.textContent = "Copy link"; }, 2600);
  });

  let noticeTimer;
  one("#copy-email").addEventListener("click", async () => {
    const link = one("#email");
    const notice = one(".copy-notice");
    try {
      await navigator.clipboard.writeText(link.textContent);
      notice.textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(link);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = "Email selected. Use Copy to save it.";
    }
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2800);
  });
  if (typeof dialog.showModal === "function") {
    document.body.classList.add("interactive");
    readURL();
  }
})();
