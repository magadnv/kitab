let state = {
  view: 'home',
  rootIndex: 0,
  data: null,
  alignMode: 'native' // 'native' | 'rtl'
};

const app = document.getElementById('app');
let rootTL = null;
let homeTL = null;

function render() {
  if (!state.data) return;

  app.innerHTML = '';

  switch (state.view) {
    case 'home':
      renderHome();
      animateHome();
      break;

    case 'root':
      renderRoot();
      animateRoot();
      break;
  }
}

fetch('/data.json')
  .then(res => res.json())
  .then(json => {
    state.data = json;
    render();
  });

function renderHome() {
  app.innerHTML = `
    <h1 class="home-title">
      <span class="line">Von null Ahnung,</span><br>
      <span class="line">zu etwas <a class="italic home-link" onclick="openRoot()">Arabisch.</a></span>
    </h1>
  `;
}

function renderRoot() {
  const r = state.data.roots[state.rootIndex];
  const current = state.rootIndex + 1;
  const total = state.data.roots.length;  

  const pairs = r.consonants.arabic.map((ar, i) => {
    const lat = r.consonants.latin[i];
    return `
      <div class="pair">
        <span class="ar">${ar}</span>
        <span class="lat">${lat}</span>
      </div>
    `;
  }).join('');

  app.innerHTML = `
    <div class="view-root ${state.alignMode === 'rtl' ? 'is-rtl' : ''}">

      <div class="meta">
        <span class="meta-type">Wortwurzel</span>
        <span class="meta-sep">·</span>
        <span class="meta-progress">${current}/${total}</span>
        <span class="meta-sep">·</span>
        <span>Sure ${state.data.sura}</span>
        <span>Vers ${state.data.vers}</span>
      </div>

      <button class="toggle-align" onclick="toggleAlign()">RTL</button>

      <div class="root-center">
        <div class="pairs">${pairs}</div>
      </div>

      <div class="nav">
        <button onclick="goBack()">Zurück</button>
      </div>

    </div>
  `;
}

function openRoot() {
  if (homeTL) {
    homeTL.reverse();
    homeTL.eventCallback("onReverseComplete", () => {
      state.view = 'root';
      homeTL = null;
      render();
    });
  } else {
    state.view = 'root';
    render();
  }
}

function goBack() {
  if (!rootTL) return;

  rootTL.reverse();

  rootTL.eventCallback("onReverseComplete", () => {
    state.view = 'home';
    rootTL = null;
    render();
  });
}

function animateRoot() {
  rootTL = gsap.timeline({
    defaults: { ease: "power2.out" }
  });

  rootTL
    .to(".meta", {
      opacity: 0.6,
      y: 0,
      duration: 0.6
    })
    .to(".root-arabic", {
      opacity: 1,
      y: -6,
      duration: 0.9
    }, "-=0.3")
    .to(".root-latin", {
      opacity: 0.5,
      y: -4,
      duration: 0.6
    }, "-=0.5")
    .to(".nav", {
      opacity: 0.6,
      duration: 0.5
    }, "-=0.4");
}

function animateHome() {
  homeTL = gsap.timeline({
    defaults: { ease: "power2.out" }
  });

  homeTL
    .to(".home-title .line", {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.15
    })
    .to(".home-link", {
      opacity: 1,
      y: 0,
      duration: 0.6
    }, "-=0.3");
}

function toggleAlign() {
  state.alignMode = state.alignMode === 'native' ? 'rtl' : 'native';
  document.querySelector('.view-root')
    .classList.toggle('is-rtl', state.alignMode === 'rtl');
}