{
  const $ = (id) => document.getElementById(id);
  const PER_PLAY = 10; // 1回に出す問題数
  let genre, questions, index, score, missed;

  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const label = (g) => g.name.replace("\n", "・");

  const show = (id) => {
    for (const s of ["home", "quiz", "result"]) $(s).hidden = s !== id;
    scrollTo(0, 0);
  };

  // あめのうずまき模様
  const SWIRL = `<svg viewBox="-50 -50 100 100" aria-hidden="true">${
    [0, 60, 120, 180, 240, 300].map((r) =>
      `<path d="M0 0C14-14 16-36 0-52L30-52C36-30 24-8 0 0" fill="#fff" opacity=".13" transform="rotate(${r})"/>`
    ).join("")
  }<path d="M-38-14A41 41 0 0 1-14-38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`;

  const goHome = () => {
    show("home");
    document.querySelector("h1").focus();
  };

  const start = (g) => {
    genre = g;
    questions = shuffle(g.questions).slice(0, PER_PLAY);
    index = 0;
    score = 0;
    missed = [];
    $("genre-name").textContent = label(g);
    $("dots").replaceChildren(...questions.map(() => el("i")));
    show("quiz");
    ask();
  };

  const ask = () => {
    const [text, choices] = questions[index];
    $("count").textContent = `${index + 1} / ${questions.length}`;
    $("dots").children[index].className = "now";
    $("question").textContent = text;
    $("feedback").replaceChildren();
    $("next").hidden = true;
    $("choices").replaceChildren(...shuffle(choices).map((choice) => {
      const b = el("button");
      b.type = "button";
      b.dataset.choice = choice;
      b.append(el("span", choice));
      b.onclick = () => answer(choice);
      return b;
    }));
    scrollTo(0, 0);
    $("question").focus();
  };

  const answer = (picked) => {
    const [, [correct], note] = questions[index];
    const ok = picked === correct;
    if (ok) score++;
    else missed.push(questions[index]);

    for (const b of $("choices").children) {
      b.disabled = true;
      if (b.dataset.choice === correct) {
        b.className = "ok";
        b.append(el("b", "正解"));
      } else if (b.dataset.choice === picked) {
        b.className = "ng";
        b.append(el("b", "あなたの答え"));
      }
    }
    $("dots").children[index].className = ok ? "ok" : "ng";
    $("feedback").replaceChildren(
      el("strong", ok ? "正解!" : `残念! 正解は「${correct}」`),
      el("span", note),
    );
    $("next").textContent = index + 1 < questions.length ? "次の問題へ" : "結果を見る";
    $("next").hidden = false;
    $("next").focus();
  };

  const finish = () => {
    const rate = score / questions.length;
    $("result-genre").textContent = label(genre);
    $("score").textContent = `${score} / ${questions.length}`;
    $("message").textContent =
      rate === 1 ? "全問正解! すばらしい!" :
      rate >= 0.7 ? "よくできました!" :
      rate >= 0.4 ? "あと少し!" : "もう一度チャレンジしてみよう!";
    $("review").replaceChildren(...(missed.length ? [el("h3", "まちがえた問題")] : []),
      ...missed.map(([text, [correct], note]) => {
        const a = el("article");
        a.append(el("p", text), el("p", `正解: ${correct}`, "answer"), el("p", note));
        return a;
      }));
    show("result");
    $("score").focus();
  };

  $("genres").append(...GENRES.map((g) => {
    const b = el("button", "", "candy");
    b.type = "button";
    b.style.setProperty("--c", g.color);
    b.setAttribute("aria-label", label(g));
    const face = el("span", g.name);
    face.insertAdjacentHTML("beforeend", SWIRL);
    b.append(face);
    b.onclick = () => start(g);
    return b;
  }));

  $("next").onclick = () => {
    index++;
    if (index < questions.length) ask();
    else finish();
  };
  $("quit").onclick = goHome;
  $("to-home").onclick = goHome;
  $("retry").onclick = () => start(genre);
}
