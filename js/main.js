(function(){
  var solved = [
    [5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]
  ];
  var given = [
    [1,0,0,1,0,0,1,0,0],[0,1,0,0,1,0,0,1,0],[0,0,1,0,0,1,0,0,1],
    [1,0,0,0,1,0,0,0,1],[0,1,0,1,0,1,0,1,0],[1,0,0,0,1,0,0,0,1],
    [0,0,1,0,0,1,0,0,1],[0,1,0,0,1,0,0,1,0],[1,0,0,1,0,0,1,0,0]
  ];
  var gridEl = document.getElementById('sudoku-grid');
  if (gridEl){
    for (var r=0; r<9; r++){
      for (var c=0; c<9; c++){
        var cell = document.createElement('div');
        cell.className = 'cell';
        if (c===2 || c===5) cell.className += ' b3n';
        if (r===2 || r===5) cell.className += ' b3s';
        if (given[r][c] === 1){
          cell.className += ' given';
          cell.textContent = solved[r][c];
        } else {
          cell.className += ' filled';
          cell.textContent = solved[r][c];
        }
        gridEl.appendChild(cell);
      }
    }
  }

  var modal = document.getElementById('image-modal');
  var expandedImg = document.getElementById('expanded-img');
  var modalCounter = document.getElementById('modal-counter');
  var spanClose = document.getElementsByClassName('modal-close')[0];
  var modalPrev = document.querySelector('.modal-nav.prev');
  var modalNext = document.querySelector('.modal-nav.next');
  var certImages = document.querySelectorAll('.cert-card .cert-media-main, .cert-card > img');
  var modalImages = [];
  var activeModalIndex = 0;

  function initCardMedia(){
    var cards = document.querySelectorAll('.cert-card');
    cards.forEach(function(card){
      if (card.querySelector('.cert-media')) return;

      var images = [];
      var dataImages = card.getAttribute('data-images');
      if (dataImages) {
        images = dataImages.split(',').map(function(value){ return value.trim(); }).filter(Boolean);
      }

      var existingImg = card.querySelector('img');
      if (!existingImg && !images.length) return;
      if (!images.length) {
        images = [existingImg.getAttribute('src')].filter(Boolean);
      }
      if (!images.length) return;

      var media = document.createElement('div');
      media.className = 'cert-media';
      var mainImg = document.createElement('img');
      mainImg.className = 'cert-media-main';
      mainImg.src = images[0];
      mainImg.alt = existingImg ? existingImg.getAttribute('alt') || 'Activity photo' : 'Activity photo';
      mainImg.loading = 'lazy';
      mainImg.addEventListener('click', function(){
        openModalFromImage(this);
      });
      media.appendChild(mainImg);

      if (images.length > 1) {
        var thumbs = document.createElement('div');
        thumbs.className = 'cert-media-thumbs';
        images.forEach(function(src, index){
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'thumb-btn' + (index === 0 ? ' active' : '');
          btn.setAttribute('aria-label', 'ดูภาพที่ ' + (index + 1));
          var thumbImg = document.createElement('img');
          thumbImg.src = src;
          thumbImg.alt = 'ภาพที่ ' + (index + 1);
          thumbImg.loading = 'lazy';
          btn.appendChild(thumbImg);
          btn.addEventListener('click', function(){
            mainImg.src = src;
            Array.from(thumbs.querySelectorAll('.thumb-btn')).forEach(function(item){ item.classList.remove('active'); });
            btn.classList.add('active');
          });
          thumbs.appendChild(btn);
        });
        media.appendChild(thumbs);
      }

      if (existingImg) {
        existingImg.remove();
      }

      var info = card.querySelector('.cert-info');
      if (info) {
        card.insertBefore(media, info);
      } else {
        card.appendChild(media);
      }

      if (images.length > 1) {
        card.classList.add('multi-media');
      }
    });
  }

  /* ============ FILTER TABS LOGIC ============ */
  var filterBtns = document.querySelectorAll('.filter-btn');

  initCardMedia();

  filterBtns.forEach(function(btn) {
    // Hide categories that have no cards yet
    var f = btn.getAttribute('data-filter');
    var grid = document.getElementById(btn.getAttribute('data-target'));
    btn.hidden = f !== 'all' && !!grid && !grid.querySelector('[data-category="' + f + '"]');

    btn.addEventListener('click', function() {
      var filterGroup = this.closest('.filter-tabs');
      if (!filterGroup) return;

      var groupBtns = filterGroup.querySelectorAll('.filter-btn');
      groupBtns.forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');

      var filterValue = this.getAttribute('data-filter');
      var targetId = this.getAttribute('data-target');
      var targetGrid = targetId ? document.getElementById(targetId) : null;
      var cards = targetGrid ? targetGrid.querySelectorAll('.cert-card') : [];

      cards.forEach(function(card) {
        if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* ============ IMAGE MODAL LOGIC ============ */
  function updateModalCounter() {
    if (modalCounter) {
      var total = modalImages.length || 1;
      modalCounter.textContent = (activeModalIndex + 1) + ' / ' + total;
    }
  }

  function openModalFromImage(img) {
    var card = img.closest('.cert-card');
    var images = [];
    if (card) {
      var dataImages = card.getAttribute('data-images');
      if (dataImages) {
        images = dataImages.split(',').map(function(value){ return value.trim(); }).filter(Boolean);
      }
      if (!images.length) {
        var directImg = card.querySelector('img');
        if (directImg) images = [directImg.getAttribute('src')].filter(Boolean);
      }
    }
    if (!images.length) {
      images = [img.getAttribute('src')].filter(Boolean);
    }

    modalImages = images;
    activeModalIndex = images.indexOf(img.getAttribute('src'));
    if (activeModalIndex < 0) activeModalIndex = 0;

    modal.style.display = 'flex';
    setTimeout(function(){ modal.classList.add('show'); }, 10);
    expandedImg.src = modalImages[activeModalIndex];
    updateModalCounter();
  }

  function showModalImage(index) {
    if (!modalImages.length) return;
    activeModalIndex = (index + modalImages.length) % modalImages.length;
    expandedImg.src = modalImages[activeModalIndex];
    updateModalCounter();
  }

  function closeModal() {
    modal.classList.remove('show');
    setTimeout(function() {
      modal.style.display = 'none';
      expandedImg.src = '';
      modalImages = [];
      activeModalIndex = 0;
      updateModalCounter();
    }, 300);
  }

  certImages.forEach(function(img) {
    img.addEventListener('click', function() {
      openModalFromImage(this);
    });
  });

  if (modalPrev) {
    modalPrev.addEventListener('click', function(){ showModalImage(activeModalIndex - 1); });
  }
  if (modalNext) {
    modalNext.addEventListener('click', function(){ showModalImage(activeModalIndex + 1); });
  }

  spanClose.addEventListener('click', closeModal);
  
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', function(e) {
    if (!modal.classList.contains('show')) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'ArrowLeft') {
      showModalImage(activeModalIndex - 1);
    } else if (e.key === 'ArrowRight') {
      showModalImage(activeModalIndex + 1);
    }
  });

  /* ============ SWIPE TO NAVIGATE (MOBILE) ============ */
  (function(){
    var touchStartX = 0;
    var touchStartY = 0;
    var touchDX = 0;
    var touchDY = 0;
    var swiping = false;
    var SWIPE_THRESHOLD = 40;

    function onTouchStart(e){
      if (!modal.classList.contains('show')) return;
      var t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchDX = 0;
      touchDY = 0;
      swiping = true;
    }
    function onTouchMove(e){
      if (!swiping) return;
      var t = e.touches[0];
      touchDX = t.clientX - touchStartX;
      touchDY = t.clientY - touchStartY;
      // Only claim the gesture (block page scroll) once it's clearly horizontal
      if (Math.abs(touchDX) > Math.abs(touchDY) && Math.abs(touchDX) > 10){
        e.preventDefault();
      }
    }
    function onTouchEnd(){
      if (!swiping) return;
      swiping = false;
      if (Math.abs(touchDX) > Math.abs(touchDY) && Math.abs(touchDX) > SWIPE_THRESHOLD){
        if (touchDX < 0){
          showModalImage(activeModalIndex + 1); // swipe left -> next
        } else {
          showModalImage(activeModalIndex - 1); // swipe right -> prev
        }
      }
      touchDX = 0;
      touchDY = 0;
    }

    modal.addEventListener('touchstart', onTouchStart, { passive: true });
    modal.addEventListener('touchmove', onTouchMove, { passive: false });
    modal.addEventListener('touchend', onTouchEnd, { passive: true });
    modal.addEventListener('touchcancel', onTouchEnd, { passive: true });
  })();

  /* ============ TH / EN TOGGLE ============ */
  // English text only. Thai lives in the HTML: applyLang() restores it from there,
  // and any key missing here simply keeps its original text in both languages.
  var dict = {
    'nav-about': { en:'Profile' },
    'nav-projects': { en:'Works & Projects' },
    'nav-certs': { en:'Awards' },
    'nav-activities': { en:'Activities' },
    'nav-contact': { en:'Contact Info' },

    'hero-eyebrow': { en:'Kasetsart University · CPE' },
    'hero-lede': { en:'Computer Engineering student, Department of Electrical and Computer Engineering, Faculty of Science and Engineering, Kasetsart University, Chalermphrakiat Sakon Nakhon Campus.' },
    'hero-h1': { en:'Prommin Buaphan' },

    'cta-projects': { en:'View Works & Projects' },
    'cta-contact': { en:'Contact Info' },

    'edu-degree-bachelor': { en:'Bachelor\'s Degree — Kasetsart University, Chalermphrakiat Sakon Nakhon Campus' },
    'edu-note-bachelor': { en:'Bachelor of Engineering (Computer Engineering) · 2023 – Present' },
    'edu-degree-master': { en:'Master\'s Degree — Kasetsart University, Chalermphrakiat Sakon Nakhon Campus' },
    'edu-note-master': { en:'Master of Engineering (Electrical and Computer Engineering) · 2026 – Present' },
    'edu-degree-school': { en:'High School — Patumthep Witthayakarn School' },
    'edu-note-school': { en:'Graduated in academic year 2022' },
    'edu-h3': { en:'Education' },

    'projects-sub': { en:'Deep learning publications, tools built with evolutionary computation, and applications to real-world problems.' },
    'projects-h2': { en:'Research & Projects' },
    'proj-h2': { en:'Projects' },

    'skill-h2': { en:'Skills' },
    'skill-iot': { en:'IoT & Hardware' },
    'skill-lang': { en:'Programming Languages' },
    'skill-tools': { en:'Web, Data & AI' },

    'pub-h2': { en:'Publications' },
    'pub-all': { en:'View all 8' },
    'pub-sub': { en:'Deep learning research on forecasting and classification, from solar energy and crop prices to medicine and network security.' },
    'pub-journal': { en:'Journal' },
    'pub-conference': { en:'Conference' },

    'card1-h': { en:'ConstraintDesignerGA — Designing Sudoku Puzzles with ILP+GA' },
    'card1-p': { en:'A multi-objective Sudoku puzzle designer built with GA via DEAP. Click to watch on YouTube.' },
    'card3-h': { en:'GeoAI Hotspot Detection with GEE + ML' },
    'card3-p': { en:'Data extraction via Google Earth Engine → ML model → Web dashboard. Click to watch on YouTube.' },
    'card4-h': { en:'Testing the Limits of Classical ML on Sudoku' },
    'card4-p': { en:'Comparing Random Forest, SVM, and k-NN on Sudoku to establish an empirical baseline before moving to deep learning models.' },
    'card6-h': { en:'Designing a LoRaWAN Network and AI Optimization for University Bus Tracking' },
    'card6-p': { en:'Designed a LoRaWAN network for a university shuttle-tracking system, part of a broader smart-campus initiative. Click to watch on YouTube.' },

    'cert-sub': { en:'Academic competition awards and technology skill certifications. (Click to enlarge)' },
    'cert1-h': { en:'Super AI Engineer Season 5' },
    'cert1-p': { en:'Foundation AI (Theory) Level — Artificial Intelligence Association of Thailand' },
    'cert-h2': { en:'Certifications & Awards' },
    'cert2-h': { en:'Certificate of Competency (AI Literacy)' },
    'cert2-p': { en:'AI Literacy for Power Users — TPQI &amp; Huawei Technologies' },
    'cert3-h': { en:'Shoe Heating System for Eliminating Musty Odor' },
    'cert3-p': { en:'Bronze Medal, I-New Gen Award 2024 — National Research Council of Thailand (NRCT)' },
    'cert4-h': { en:'First Honour Award' },
    'cert4-p': { en:'KUSE AI Hackathon 2025 — Faculty of Science and Engineering, Kasetsart University' },
    'cert5-h': { en:'Finalist: Certificate of Achievement' },
    'cert5-p': { en:'KU AIdeation Challenge 2024 — Kasetsart University &amp; SEAMEO STEM-ED' },
    'cert6-h': { en:'Smart Bus System for Rural Areas' },
    'cert6-p': { en:'Silver Medal, I-New Gen Award 2025 — National Research Council of Thailand (NRCT)' },
    'cert7-h': { en:'Academic Affairs Assistant, Student Club of the Faculty of Science and Engineering' },
    'cert7-p': { en:'Kasetsart University' },
    'cert8-h': { en:'Executive Committee Member, Student Club of the Faculty of Science and Engineering' },
    'cert8-p': { en:'Kasetsart University' },
    'cert9-h': { en:'KU Startup BOOTCAMP for Entrepreneur 2025 Workshop' },
    'cert9-p': { en:'Kasetsart University, Sriracha Campus' },
    'cert11-h': { en:'KU Startup BOOTCAMP for Entrepreneur 2024' },
    'cert11-p': { en:'Kasetsart University, Kamphaeng Saen Campus' },
    'cert12-h': { en:'Student with Outstanding Work in Creativity and Innovation, Second Semester, Academic Year 2024' },
    'cert12-p': { en:'Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus' },
    'cert13-h': { en:'Outstanding Student in Creativity and Innovation, First Semester, Academic Year 2025' },
    'cert13-p': { en:'Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus' },
    'cert14-h': { en:'Academic Excellence, Cumulative GPA above 3.5, Academic Year 2023' },
    'cert14-p': { en:'Kasetsart University' },
    'cert15-h': { en:'Academic Excellence, Cumulative GPA above 3.5, Academic Year 2024' },
    'cert15-p': { en:'Kasetsart University' },
    'cert16-h': { en:'Honorable Mention — SDKU Best Practice Forum 2025, the Kasetsart University student affairs conference' },
    'cert16-p': { en:'Applying STEAM4INNOVATOR principles with members of the Young Innovator Club, Student Club of the Faculty of Science and Engineering, Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus' },
    'cert17-h': { en:'Founded the Young Innovator Club, Student Club of the Faculty of Science and Engineering (click)' },
    'cert17-p': { en:'Faculty of Science and Engineering, Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus' },
    'cert18-h': { en:'2nd Runner-up, Logo Design — NCSI : RSP Northeast 1 The Cyber Security Innovations' },
    'cert18-p': { en:'Regional Science Park, Northeast 1 (Khon Kaen)' },
    'cert19-p': { en:'“Gear Talent” 2023, an academic and modern-innovation competition organized by the Faculty of Engineering, Mahidol University, with the Council of Engineering Deans of Thailand and the national federation of engineering students' },
    'cert20-h': { en:'Entry in the Sustainability category, Kasetsart University Sustainability (SDGs) Contest 2025 (click)' },
    'cert20-p': { en:'Project: “SCISIAM” Remote Laboratory' },
    'cert21-h': { en:'University Song Teaching and Creative Freshman Welcome Activities, Academic Year 2025 (click)' },
    'cert21-p': { en:'First Prize (10,000 THB) — Student Club of the Faculty of Science and Engineering, Chalermphrakiat Sakon Nakhon Province Campus' },
    'cert22-h': { en:'1st Runner-up, Innovation Pitching Competition (University Level) — FutureEd Fest 2025 (click)' },
    'cert22-p': { en:'Team SciSiam · The Future of Learning: AI-Driven, Human-Centered, and Equitable for All' },
    'cert23-h': { en:'Best of Track Award, Computational Intelligence — AUCC2025 (click)' },
    'cert23-p': { en:'Research poster rated “Very Good” at the 13th Asia Undergraduate Conference on Computing, Uttaradit Rajabhat University' },
    'cert-news': { en:'Read the faculty news' },
    'cert24-h': { en:'Bronze Medal, Oral Presentation — UAMC2025 (click)' },
    'cert24-p': { en:'“Applying AI and Comparing Models for Forecasting People Counts from Sensor Data in Public Transport for Smart Cities” — The 13th Undergraduate in Applied Mathematics Conference' },
    'cert25-h': { en:'2nd Runner-up, SDGs-KUSE Challenge 2025 — Upgrading for SDGs and Popular Vote categories' },
    'cert25-p': { en:'Project: “SCISIAM” Remote Laboratory — Faculty of Science and Engineering, KU CSC' },

    'act-eyebrow': { en:'All Gallery' },
    'act-sub': { en:'Images from research and academic conferences, competitions, training camps, student life, and awards are systematically grouped to showcase the learning and working journey.' },
    'act1-h': { en:'iEECON2026 International Conference' },
    'act1-p': { en:'Attended the International Electrical Engineering Congress at Brighton Grand Hotel, Pattaya, to explore emerging technologies and network with industry experts (March 2026).' },
    'act-h2': { en:'Gallery by Categories' },
    'act2-h': { en:'KUSE AI Hackathon 2025' },
    'act2-p': { en:'Brainstorming and collaborating under pressure to develop an AI solution within a tight timeframe, leading to the First Honour Award.' },
    'act3-h': { en:'I-New Gen Award 2024' },
    'act3-p': { en:'Exhibition booth presenting the shoe heating system for eliminating musty odor' },
    'act4-p': { en:'“Gear Talent” 2023, an academic and modern-innovation competition organized by the Faculty of Engineering, Mahidol University, with the Council of Engineering Deans of Thailand and the national federation of engineering students' },
    'act5-p': { en:'Best of Track Award in Computational Intelligence, poster presentation' },
    'act6-p': { en:'Bronze Medal for an oral presentation on applying AI and comparing models that forecast people counts from public transport sensor data, at the 13th Undergraduate in Applied Mathematics Conference, King Mongkut\'s Institute of Technology Ladkrabang (March 2025).' },
    'act7-h': { en:'Kasetsart University Student Affairs Conference 2025 (click)' },
    'act7-p': { en:'Applying STEAM4INNOVATOR principles with members of the Young Innovator Club, Student Club of the Faculty of Science and Engineering' },
    'act8-p': { en:'1st Runner-up (university level) in the innovation pitching competition at FutureEd Fest 2025, themed EduTech for Tomorrow, with SciSiam, an online laboratory for Thai education (September 2025).' },
    'act9-p': { en:'A club founded in 2024 to bring together students interested in innovation, giving them a space to learn together, build inventions, and enter competitions. Photos cover workshops, lab work, team meetings, and award ceremonies.' },
    'act10-h': { en:'Student Club of the Faculty of Science and Engineering (click)' },
    'act10-p': { en:'Served as an executive committee member and academic affairs assistant of the student club in academic year 2025. Group photos from activities with fellow students and faculty members.' },
    'act11-p': { en:'Presented the “SCISIAM” Remote Laboratory at the SDGs-KUSE Challenge 2025, earning 2nd Runner-up in both the Upgrading for SDGs and Popular Vote categories (August 2025).' },
    'act12-h': { en:'AI & Automation Workshop (click)' },
    'act12-p': { en:'KUSE Young Innovator Club supported a workshop on transforming basic physics labs with AI and automation for teachers and high school students, covering real-time temperature logging with ESP32 and neural network analysis of collision experiments (September 2025).' },
    'act13-h': { en:'Workshop at Nakhon Phanom University (click)' },
    'act13-p': { en:'A KUSE Young Innovator Club workshop on microcontrollers and IoT at Nakhon Phanom University, introducing ESP32, Raspberry Pi, and Arduino boards, sensor selection, and hands-on wiring in small groups.' },

    'act14-h': { en:'Master\'s Thesis Progress Report' },
    'act14-p': { en:'Presented “Generating Sudoku Puzzles via Linear Programming and Optimizing Special Rules Placement” to the committee of the M.Eng. in Electrical and Computer Engineering, through a program that lets undergraduates study for a master\'s degree at the same time (November 2026).' },
    'act15-p': { en:'Joined a National Innovation Agency (NIA) program, practicing the innovation process with the STEAM4INNOVATOR curriculum, brainstorming with a team, and presenting ideas (April 2026).' },
    'act16-h': { en:'Assistant Trainer, AI for Teaching Materials' },
    'act16-p': { en:'Assisted Asst. Prof. Dr. Keerati Maneesai, the lead trainer, at a training session on using AI to create teaching materials, held at the Secondary Educational Service Area Office Sakon Nakhon (July 2026).' },

    'filter-all': { en:'All' },
    'filter-research': { en:'Conferences & Research' },
    'filter-competition': { en:'Competitions' },
    'filter-training': { en:'Training/Camps' },
    'filter-life': { en:'Student Organizations' },
    'filter-award': { en:'Awards' },

    'contact-lede': { en:'Open to conversations about research and collaboration — feel free to reach out via the channels below.' },
    'contact-phone': { en:'+66 83-773-5493' },
    'contact-address': { en:'Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus<br>59 Moo 1, Vor Por Ror Or 366 Rd., Chiang Khruea, Mueang, Sakon Nakhon 47000' },
    'contact-h2': { en:'Interested in collaborating or discussing a project?' },
  };

  var i18nEls = Array.from(document.querySelectorAll('[data-i18n]')).map(function(el){
    return { el: el, th: el.innerHTML, entry: dict[el.getAttribute('data-i18n')] };
  });

  function applyLang(lang){
    document.documentElement.lang = lang;
    i18nEls.forEach(function(item){
      item.el.innerHTML = (lang === 'en' && item.entry) ? item.entry.en : item.th;
    });
    document.querySelectorAll('.lang-toggle button').forEach(function(btn){
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  document.querySelectorAll('.lang-toggle button').forEach(function(btn){
    btn.addEventListener('click', function(){ applyLang(btn.getAttribute('data-lang')); });
  });
})();
