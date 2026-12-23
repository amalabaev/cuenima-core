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
  const frenchScenes = [{
    id: "word",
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
    id: "smile",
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
    id: "studio",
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

  const beforeAfter = [
    [["A · Before", "A · Avant"], ["Qwen Base", "Qwen Base"]],
    [["B · After", "B · Après"], ["Core 0.2", "Core 0.2"]]
  ];
  const audition = [
    [["A · First take", "A · Prise 1"], ["Directed", "Avec direction"]],
    [["B · Auto pick", "B · Sélection"], ["Core 0.2", "Core 0.2"]]
  ];
  function pair(id, tab, role, line, translation, labels, question, detail) {
    return {
      id, tab, script: [[role, line, translation]], question, detail,
      title: ["Same words, different delivery.", "Les mêmes mots, un autre ton."],
      tracks: labels.map(([title, note], i) => ["en/" + id + (i ? "-b" : "-a"), title, note])
    };
  }
  const english = [
    pair("haircut", ["Haircut", "Coiffure"], "Ben",
      "Bold haircut. <em>Wait,</em> you did it yourself?",
      "Sacrée coupe. Attends, c’est toi qui as fait ça ?", beforeAfter,
      ["How long does Ben let “Bold haircut” hang in the air? Listen for the breath before he tries to recover.",
       "Combien de temps Ben laisse-t-il planer sa remarque ? Écoute la respiration avant qu’il essaie de se rattraper."],
      ["A is Qwen3-TTS Base. In B, Core stresses “Bold” with dry irony, then retakes the ending with more embarrassment on “Wait”.",
       "A vient de Qwen3-TTS Base. En B, Core accentue « Bold » avec ironie, puis rejoue la fin avec plus de gêne à partir de « Wait »."]),
    pair("parking", ["Parking", "Parking"], "June",
      "Nice parking. <em>Wait,</em> is that your car?",
      "Joli créneau. Attends, c’est ta voiture ?", beforeAfter,
      ["Listen to the last syllable of “parking” and the intake of breath. When does June realize who she’s talking to?",
       "Écoute la fin de « parking », puis l’inspiration. À quel moment June comprend-elle à qui elle parle ?"],
      ["A is Qwen3-TTS Base. B is Core’s pick from several readings directed to move from dry irony to embarrassment at “Wait”.",
       "A vient de Qwen3-TTS Base. Pour B, Core a choisi parmi plusieurs prises qui passent de l’ironie à la gêne sur « Wait »."]),
    pair("ringtone", ["Ringtone", "Sonnerie"], "Leo",
      "Love the ringtone. <em>Oh,</em> that’s your band?",
      "J’adore la sonnerie. Oh, c’est ton groupe ?", beforeAfter,
      ["Compare the pitch of “Oh” with the confidence of “Love”. How easily does Leo get the next word out?",
       "Compare le ton de « Oh » à l’assurance du « Love ». Leo arrive-t-il à enchaîner facilement ?"],
      ["A is Qwen3-TTS Base. In B, Core emphasizes “Love” and retakes the reaction at “Oh” with stronger embarrassment.",
       "A vient de Qwen3-TTS Base. En B, Core appuie sur « Love » et rejoue la réaction à partir de « Oh » en renforçant la gêne."]),
    pair("plan", ["The plan", "Le plan"], "Ada",
      "Genius. <em>Wait,</em> that was your plan?",
      "Génial. Attends, c’était ton idée ?", audition,
      ["Try stopping after “Genius”. Which reading sounds more like a compliment? Now hear it with the question.",
       "Arrête-toi après « Genius ». Quelle prise ressemble le plus à un compliment ? Réécoute avec la question."],
      ["Both takes use Core. The first stresses “Genius”. Automatic selection favored a different direction profile with no extra word accent.",
       "Les deux prises utilisent Core. La première appuie sur « Genius ». La sélection automatique a retenu un autre profil, sans accent supplémentaire."]),
    pair("hardly", ["Hardly", "Patience"], "Maya",
      "I can <em>hardly</em> wait.",
      "J’ai vraiment hâte.", audition,
      ["Listen for the breath and the length of “wait”. Would you believe Maya is looking forward to it?",
       "Écoute le souffle et la durée de « wait ». À ton avis, Maya a vraiment hâte ?"],
      ["Both takes ask for dry irony throughout. B is Core’s automatic choice. Very short lines are tricky, so you may prefer A.",
       "Les deux prises visent une ironie constante. Core a choisi B. Sur les répliques très courtes, tu préféreras peut-être A."]),
    pair("wifi", ["Hotel Wi-Fi", "Wi-Fi"], "Maya",
      "I just love hotel Wi-Fi. <em>Oh,</em> you heard that?",
      "J’adore le Wi-Fi des hôtels. Oh, tu m’as entendue ?",
      [[["A · Mild", "A · Discret"], ["Reaction · 32", "Réaction · 32"]],
       [["B · Strong", "B · Intense"], ["Reaction · 96", "Réaction · 96"]]],
      ["The first 2.28 seconds are identical. Compare the pause and the catch in Maya’s voice on “Oh”. Does she still sound like herself?",
       "Les 2,28 premières secondes sont identiques. Compare la pause et le souffle sur « Oh ». Reconnais-tu toujours la voix de Maya ?"],
      ["Two retakes of the same Core recording. Only the reaction intensity changes, from 32 to 96. A stronger reaction can also affect the timbre.",
       "Deux reprises de la même prise Core. Seule l’intensité de la réaction passe de 32 à 96. Une réaction plus forte peut aussi changer le timbre."])
  ];

  const scenes = [...english, ...frenchScenes];
  const fromURL = () => {
    const id = location.hash.slice(1);
    if (id === "fr") return frenchScenes[0];
    return scenes.find(entry => entry.id === id) || english[0];
  };
  let scene = fromURL();
  const isEnglish = () => english.includes(scene);
  const collection = () => isEnglish() ? english : frenchScenes;
  const key = i => scene.tracks[i][0];
  let current = -1;
  let queue = "";
  let animation, delay;
  let request = 0;
  const rows = [];
  const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';

  function status() {
    const busy = current !== -1;
    const stopLabel = icon("stop") + choose("Stop", "Arrêter");
    byId("sequence").innerHTML = busy ? stopLabel : icon("play") +
      (scene.tracks.length === 2 ? choose("Play A then B", "Écouter A puis B") : choose("Play all", "Tout écouter"));
    byId("reel").innerHTML = queue === "all" ? stopLabel :
      icon("play") + choose("Play all 6 · 44 s", "Tout écouter · 44 s");
    rows.forEach(({row, button}, i) => {
      const playing = i === current && !player.paused;
      const action = playing ? "Pause" : choose("Play", "Écouter");
      const [, title, note] = scene.tracks[i];
      row.classList.toggle("cued", current === i);
      button.querySelector(".circle").innerHTML = icon(playing ? "pause" : "play");
      button.setAttribute("aria-label", action + " · " + t(title) + " · " + t(note));
    });
  }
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
    request++;
    clearTimeout(delay);
    cancelAnimationFrame(animation);
    player.pause();
    if (current !== -1) progress(current, 0);
    current = -1;
    queue = "";
    status();
  }
  function play(i, position, mode = "") {
    byId("notice").textContent = "";
    clearTimeout(delay);
    if (current !== i) {
      stop();
      player.src = "audio/" + key(i) + ".wav";
      current = i;
    }
    queue = mode;
    if (position !== undefined) player.currentTime = position;
    const token = ++request;
    player.play().catch(error => {
      if (error.name === "AbortError" || token !== request) return;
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
    if (!player.ended) return;
    const next = english[english.indexOf(scene) + 1];
    if (queue && current + 1 < rows.length) {
      delay = setTimeout(() => play(current + 1, 0, queue), 350);
    } else if (queue === "all" && next) {
      delay = setTimeout(() => {
        changeScene(next);
        play(0, 0, "all");
      }, 800);
    } else stop();
  });
  byId("sequence").onclick = () => current === -1 ? play(0, 0, "pair") : stop();
  byId("reel").onclick = () => {
    if (queue === "all") return stop();
    changeScene(english[0]);
    play(0, 0, "all");
  };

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
      else play(i, undefined, current === i ? queue : "");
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

  // Keep the current example shareable without adding six history entries during playback.
  function updateURL() {
    const url = new URL(location.href);
    url.hash = scene.id;
    url.searchParams.set("lang", choose("en", "fr"));
    try { history.replaceState(null, "", url); }
    catch { location.hash = scene.id; } // file:// may disallow query changes
  }
  function changeScene(entry) {
    if (entry === scene) return;
    stop();
    scene = entry;
    if (entry !== fromURL()) updateURL();
    render();
  }
  window.addEventListener("hashchange", () => {
    if (location.hash === "#fr") french = true;
    changeScene(fromURL());
  });
  const notes = document.querySelector(".notes");
  function render() {
    const entry = scene;
    const en = isEnglish();
    const chapters = collection();
    const studio = entry.id === "studio";
    document.documentElement.lang = choose("en", "fr");
    const edition = choose("Listening room", "Salle d’écoute");
    document.title = "Cuenima Core · " + t(entry.tab) + " · " + edition;
    byId("edition").textContent = "0.2 / " + edition;
    byId("en").setAttribute("aria-pressed", !french);
    byId("fr").setAttribute("aria-pressed", french);
    byId("language").setAttribute("aria-label", choose("Interface language", "Langue de l’interface"));
    byId("title").textContent = t(entry.title);
    byId("collection").setAttribute("aria-label", choose("Audio language", "Langue des voix"));
    byId("english").textContent = choose("English voices", "Voix anglaises");
    byId("french").textContent = choose("French voices", "Voix françaises");
    byId("collection").value = en ? "en" : "fr";
    byId("reel").hidden = !en;
    byId("chapters").setAttribute("aria-label", choose("Examples", "Extraits"));
    if (byId("chapters").childElementCount !== chapters.length) {
      byId("chapters").replaceChildren();
      chapters.forEach(item => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.onclick = () => changeScene(item);
        byId("chapters").append(tab);
      });
    }
    Array.from(byId("chapters").children).forEach((tab, i) => {
      tab.innerHTML = '<span>0' + (i + 1) + '</span>' + t(chapters[i].tab);
      if (chapters[i] === entry) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    byId("script").className = studio ? "" : "long";
    const spoken = en ? "en" : "fr";
    byId("script").innerHTML = entry.script.map(([role, line, translation]) =>
      '<div class="line"><div class="speaker">' + role + '</div>' +
      '<blockquote lang="' + spoken + '">' + line.replaceAll(" ?", "\u202f?").replace("Wi-Fi", "Wi‑Fi") + '</blockquote>' +
      (en === french ? '<small lang="' + choose("en", "fr") + '">' + translation + '</small>' : "") +
      '</div>'
    ).join("");
    const seconds = entry.tracks.reduce((sum, track) => sum + sounds[track[0]].time, 0);
    byId("count").textContent = en
      ? choose("Pair ", "Paire ") + (chapters.indexOf(entry) + 1) + " / 6"
      : entry.tracks.length + choose(" takes · ", " prises · ") + Math.round(seconds) + " s";
    rows.length = 0;
    byId("takes").replaceChildren();
    entry.tracks.forEach(makeTrack);
    byId("hint").textContent = en
      ? choose("Same text, voice prompt and seed. Click the waveform to jump ahead.",
               "Même texte, même voix et même graine. Clique sur l’onde pour avancer.")
      : choose("Select a point on a waveform to listen from there.",
               "Clique sur l’onde pour écouter à partir de ce point.");
    byId("listen").textContent = choose("Listen for", "À l’oreille");
    byId("question").textContent = t(entry.question);
    byId("method").textContent = choose("Behind the takes", "En coulisses");
    byId("detail").textContent = t(entry.detail);
    byId("notice").textContent = "";
    if (studio) document.querySelector(".deck").after(notes);
    else document.querySelector(".mixer").append(notes);
    byId("offline").textContent = en
      ? choose("5 synthetic voices · 6 selected pairs · English preview",
               "5 voix de synthèse · 6 comparaisons choisies · Anglais expérimental")
      : choose("French synthetic voice · WAV 24 kHz", "Voix française de synthèse · WAV 24 kHz");
    byId("credits").textContent = choose("Credits & method", "Crédits et méthode");
    byId("wav").hidden = !en;
    byId("wav").textContent = choose("Full English reel · WAV", "Montage anglais · WAV");
    if (location.protocol !== "file:") {
      byId("credits").href = "https://github.com/amalabaev/cuenima-core/blob/main/demo/README.md";
    }
    status();
  }
  byId("collection").onchange = e => changeScene(e.target.value === "en" ? english[0] : frenchScenes[0]);
  byId("en").onclick = () => { french = false; updateURL(); render(); };
  byId("fr").onclick = () => { french = true; updateURL(); render(); };
  render();
})();
