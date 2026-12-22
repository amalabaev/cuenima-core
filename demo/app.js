/* Served directly from disk. Each waveform belongs to the matching WAV. */
(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const sounds = window.CUENIMA_AUDIO;
  const lang = new URLSearchParams(location.search).get("lang");
  let french = lang === "fr" || (!lang && location.hash === "#fr");
  const t = pair => pair[Number(french)];
  const choose = (en, fr) => french ? fr : en;
  const fmt = n => n.toFixed(2).replace(".", choose(".", ",")) + " s";
  const player = byId("player");
  const steering = ["Steering", "Direction"];
  const guided = ["+ audio guide", "+ guide audio"];
  const original = ["Qwen Base", "Qwen Base"];
  const chapters = [{
    tab: ["Word cue", "Mot pivot"],
    title: ["Change on one word.", "Tout change sur un mot."],
    script: [["Inès", "Chut, elle arrive. <em>Cache</em> le gâteau !", "Shh, here she comes. Hide the cake!"]],
    tracks: [
      ["pivot-a", original, ["Control", "Témoin"]],
      ["pivot-b", ["Secret → Fear", "Secret → Peur"], ["Core · 60", "Core · 60"]]
    ],
    question: ["Listen to her breath before “Cache”. Does she suddenly sound worried?", "Écoute sa respiration avant « Cache ». Entends-tu l’inquiétude arriver ?"],
    detail: ["A real Core run on Qwen3-TTS 1.7B Base. Same synthetic voice, seed 42, no guide. Tracking reported the word at 1.92 s. The CPU plan predicted 0.94 s. Listen before setting animation cues.", "Essai réel de Core sur Qwen3-TTS 1,7B Base. Même voix synthétique, graine 42, sans guide. Le suivi a signalé le mot à 1,92 s. Le calcul initial prévoyait 0,94 s. Vérifie à l’oreille avant de caler l’animation."]
  }, {
    tab: ["Smile", "Sourire"],
    title: ["A hint of a smile.", "Un soupçon de sourire."],
    script: [["Inès", "C’est toi qui as fait ça ?", "Did you do that?"]],
    tracks: [
      ["smile-a", original, ["Control", "Témoin"]],
      ["smile-b", ["Smiling", "Sourire"], ["Core · 68", "Core · 68"]]
    ],
    question: ["Is the change in the voice, the timing or both?", "Qu’est-ce qui change le plus, le timbre ou le rythme ?"],
    detail: ["Another real Core pair with the same prompt and seed. The direction stays constant. No guide or level adjustment. The change can be subtle.", "Autre paire générée par Core avec le même portrait et la même graine. L’intention reste constante, sans guide ni réglage du niveau. La différence peut être discrète."]
  }, {
    tab: ["Studio examples", "Exemples Studio"],
    title: ["One line, six readings.", "Une phrase, six intentions."],
    script: [["Inès", "C’est toi qui as fait ça ?", "Did you do that?"]],
    tracks: [
      ["base", ["Qwen3-TTS", "Qwen3-TTS"], ["Base · 1.7B", "Base · 1,7B"]],
      ["smile", ["Smile", "Sourire"], steering],
      ["fragile", ["Fragility", "Fragilité"], steering],
      ["anger", ["Irritation", "Agacement"], guided],
      ["laugh", ["Laughter", "Rire"], guided],
      ["tears", ["Sobbing", "Sanglot"], guided]
    ],
    question: [
      "Imagine the same question after a surprise birthday party, then after a betrayal. Which voice would you cast for each scene?",
      "Imagine la question après un anniversaire surprise, puis après une trahison. Quelle prise choisirais-tu pour chaque scène ?"
    ],
    detail: [
      "These Studio renders share a synthetic voice and a random seed. Compare the unsteered Qwen baseline with smile and fragility to hear steering alone. The final three takes also use audio guides outside the Core SDK. Levels were adjusted for listening.",
      "Le Studio utilise la même voix de synthèse et la même graine aléatoire. Compare Qwen sans direction au sourire et à la fragilité pour isoler la direction. Les trois dernières prises ajoutent un guide audio absent du SDK Core. Les niveaux ont été ajustés pour l’écoute."
    ]
  }];

  let chapter = 0;
  let current = -1;
  let queue = false;
  let animation;
  const rows = [];
  const active = () => chapters[chapter];
  const key = i => active().tracks[i][0];
  const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const status = () => {
    const busy = current !== -1;
    const label = busy ? choose("Stop", "Arrêter") : choose("Play all", "Tout écouter");
    byId("sequence").innerHTML = icon(busy ? "stop" : "play") + label;
    rows.forEach(({row, button}, i) => {
      const playing = i === current && !player.paused;
      const action = playing ? choose("Pause", "Pause") : choose("Play", "Écouter");
      const title = t(active().tracks[i][1]);
      row.classList.toggle("cued", current === i);
      button.querySelector(".circle").innerHTML = icon(playing ? "pause" : "play");
      button.setAttribute("aria-label", action + " · " + title);
    });
  };
  function progress(i, seconds) {
    const {wave, range} = rows[i];
    const duration = sounds[key(i)].time;
    const ratio = Math.min(1, seconds / duration);
    range.value = Math.round(ratio * 1000);
    range.setAttribute("aria-valuetext", fmt(seconds) + " / " + fmt(duration));
    wave.style.setProperty("--val", (ratio * 100).toFixed(1) + "%");
  }
  function tick() {
    if (current !== -1) progress(current, player.currentTime);
    if (!player.paused) animation = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(animation);
    player.pause();
    if (current !== -1) progress(current, 0);
    current = -1;
    queue = false;
    status();
  }
  function play(i, position, all = false) {
    byId("notice").textContent = "";
    if (current !== i) {
      stop();
      player.src = "audio/" + key(i) + ".wav";
      current = i;
    }
    queue = all;
    if (position !== undefined) player.currentTime = position;
    player.play().catch(error => {
      if (error.name === "AbortError" || current !== i) return;
      stop();
      byId("notice").textContent = choose(
        "Couldn’t play this clip. Check the audio folder or try a different browser.",
        "Lecture impossible. Vérifie le dossier audio ou essaie un autre navigateur."
      );
    });
    status();
  }
  player.addEventListener("play", () => {
    cancelAnimationFrame(animation);
    tick();
    status();
  });
  player.addEventListener("pause", () => {
    cancelAnimationFrame(animation);
    status();
  });
  player.addEventListener("ended", () => {
    if (queue && current + 1 < rows.length) play(current + 1, 0, true);
    else stop();
  });
  byId("sequence").onclick = () => current === -1 ? play(0, 0, true) : stop();

  function makeTrack([name, title, note], i) {
    const {time, amps} = sounds[name];
    const row = document.createElement("div");
    row.className = "take";
    const bars = amps.map((amp, j) => {
      const height = Math.max(4, amp * .94);
      return "M" + (j * 4 + 2) + " " + (50 - height / 2) + "v" + height;
    }).join("");
    const path = cls => '<svg aria-hidden="true" class="' + cls + '" viewBox="0 0 ' +
      amps.length * 4 + ' 100" preserveAspectRatio="none"><path stroke="currentColor" ' +
      'stroke-width="2.55" stroke-linecap="round" d="' + bars + '"/></svg>';
    row.innerHTML = '<button class="toggle" type="button"><span class="circle"></span>' +
      '<span>' + t(title) + '<small>' + t(note) + '</small></span></button>' +
      '<div class="wave">' + path("field") + path("ink") +
      '<input type="range" min="0" max="1000" value="0"></div>' +
      '<div class="time">' + fmt(time) + '</div>';
    byId("takes").append(row);
    const button = row.querySelector("button");
    const wave = row.querySelector(".wave");
    const range = row.querySelector("input");
    rows.push({row, button, wave, range});
    progress(i, i === current ? player.currentTime : 0);
    button.onclick = () => {
      if (current === i && !player.paused) player.pause();
      else play(i, undefined, current === i && queue);
    };
    range.setAttribute("aria-label", choose("Seek", "Position") + " · " + t(title));
    range.addEventListener("input", () => {
      const seconds = time * range.valueAsNumber / 1000;
      progress(i, seconds);
      play(i, seconds);
    });
    range.addEventListener("click", () => {
      if (current !== i) play(i, time * range.valueAsNumber / 1000);
    });
    range.addEventListener("keydown", event => {
      if (["ArrowRight", "ArrowUp", "ArrowDown", "ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        range.valueAsNumber += ["ArrowRight", "ArrowUp"].includes(event.key) ? 50 : -50;
        range.dispatchEvent(new Event("input"));
      }
    });
  }

  function changeChapter(i) {
    if (i === chapter) return;
    stop();
    chapter = i;
    render();
  }
  chapters.forEach((entry, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.onclick = () => changeChapter(i);
    byId("chapters").append(tab);
  });
  const notes = document.querySelector(".notes");
  function render() {
    const entry = active();
    document.documentElement.lang = choose("en", "fr");
    const edition = choose("Listening room", "Salle d’écoute");
    document.title = "Cuenima Core · " + edition;
    byId("edition").textContent = edition;
    byId("en").setAttribute("aria-pressed", !french);
    byId("fr").setAttribute("aria-pressed", french);
    byId("language").setAttribute("aria-label", choose("Language", "Langue"));
    byId("watch").innerHTML = "Film ↘";
    byId("title").textContent = t(entry.title);
    byId("chapters").setAttribute("aria-label", choose("Chapters", "Chapitres"));
    Array.from(byId("chapters").children).forEach((tab, i) => {
      tab.innerHTML = '<span>0' + (i + 1) + '</span>' + t(chapters[i].tab);
      if (i === chapter) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    byId("script").className = entry.script.length > 1 ? "dialogue" : chapter < 2 ? "long" : "";
    byId("script").innerHTML = entry.script.map(([role, line, translation]) =>
      '<div class="line"><div class="speaker">' + role + '</div>' +
      '<blockquote lang="fr">' + line.replaceAll(" ?", "\u202f?") + '</blockquote>' +
      (french ? "" : '<small lang="en">' + translation + '</small>') +
      '</div>'
    ).join("");
    const seconds = entry.tracks.reduce((sum, track) => sum + sounds[track[0]].time, 0);
    byId("count").textContent = entry.tracks.length + choose(" takes · ", " prises · ") + Math.round(seconds) + " s";
    rows.length = 0;
    byId("takes").replaceChildren();
    entry.tracks.forEach(makeTrack);
    byId("hint").textContent = choose(
      "Select a point on a waveform to listen from there.",
      "Clique sur une forme d’onde pour écouter à partir de ce point."
    );
    byId("listen").textContent = choose("Listen for", "À l’oreille");
    byId("question").textContent = t(entry.question);
    byId("method").textContent = choose("Behind the takes", "En coulisses");
    byId("detail").textContent = t(entry.detail);
    byId("notice").textContent = "";
    if (chapter < 2) document.querySelector(".mixer").append(notes);
    else document.querySelector(".deck").after(notes);
    byId("offline").textContent = choose(
      "Local playback · French synthetic voices · WAV 24 kHz",
      "Écoute locale · Voix de synthèse françaises · WAV 24 kHz"
    );
    status();
  }
  byId("en").onclick = () => { french = false; render(); };
  byId("fr").onclick = () => { french = true; render(); };
  render();
})();
