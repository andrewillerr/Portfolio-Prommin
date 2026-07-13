(function(){
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    var fillIndex = 0;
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
          if (prefersReduced){ cell.style.opacity = 1; cell.style.transform = 'scale(1)'; }
          else { cell.style.animationDelay = (fillIndex * 45) + 'ms'; }
          fillIndex++;
        }
        gridEl.appendChild(cell);
      }
    }
  }

  var revealEls = document.querySelectorAll('.reveal, .project-card, .cert-card');
  var modal = document.getElementById('image-modal');
  var expandedImg = document.getElementById('expanded-img');
  var modalCounter = document.getElementById('modal-counter');
  var spanClose = document.getElementsByClassName('modal-close')[0];
  var modalPrev = document.querySelector('.modal-nav.prev');
  var modalNext = document.querySelector('.modal-nav.next');
  var certImages = document.querySelectorAll('.cert-card .cert-media-main, .cert-card > img');
  var modalImages = [];
  var activeModalIndex = 0;

  if ('IntersectionObserver' in window && !prefersReduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in-view'); });
  }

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
          card.classList.add('in-view');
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
  var dict = {
    'nav-about':    { th:'ประวัติ', en:'Profile' },
    'nav-projects': { th:'ผลงานและโครงงาน', en:'Works & Projects' },
    'nav-certs':    { th:'รางวัล', en:'Awards' },
    'nav-activities': { th:'กิจกรรม', en:'Activities' },
    'nav-contact':  { th:'ติดต่อ', en:'Contact Info' },

    'hero-eyebrow': { th:' · .', en:' · Kasetsart University' },
    'hero-h1': {
      th:'พรหมมินทร์<span class="accent"> บัวพันธ์</span> - CPE',
      en:'Prommin <span class="accent">Buaphan</span> - CPE'
    },
    'hero-lede': {
      th:'นิสิตหลักสูตรวิศวกรรมคอมพิวเตอร์ ภาควิชาวิศวกรรมไฟฟ้าและคอมพิวเตอร์ คณะวิทยาศาสตร์และวิศวกรรมศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตเฉลิมพระเกียรติ จังหวัดสกลนคร',
      en:"Computer Engineering student, Department of Electrical and Computer Engineering, Faculty of Science and Engineering, Kasetsart University, Chalermphrakiat Sakon Nakhon Campus."
    },
    'cta-projects': { th:'ดูผลงานและโครงงาน', en:'View Works & Projects' },
    'cta-contact':  { th:'ติดต่อ', en:'Contact Info' },

    'about-eyebrow': { th:'ประวัติส่วนตัว', en:'Profile' },
    'about-h2': { th:'ประวัติ', en:'Profile' },
    'about-p1': {
      th:'สนใจการเปรียบเทียบสถาปัตยกรรมโครงข่ายประสาทเทียมเชิงประจักษ์ — ไม่ใช่แค่ว่าโมเดลไหน "แม่นกว่า" แต่คือ<strong>โมเดลไหนเสื่อมประสิทธิภาพช้าที่สุดเมื่อความซับซ้อนของปัญหาเพิ่มขึ้น</strong> งานวิจัยหลักใช้ชุดข้อมูลซูโดกุที่เก็บเอง 5 ระดับความยาก เพื่อวิเคราะห์ per-difficulty degradation ข้ามสถาปัตยกรรม CNN, GNN และ Transformer ซึ่งเป็นช่องว่างที่งานวิจัยส่วนใหญ่ยังไม่ได้ศึกษาอย่างเป็นระบบ',
      en:"Focused on empirical comparison of neural network architectures — not just which model is 'more accurate,' but <strong>which one degrades the slowest as problem complexity increases</strong>. The core thesis uses a self-collected Sudoku dataset spanning five difficulty levels to analyze per-difficulty degradation across CNN, GNN, and Transformer architectures — a gap most existing research hasn't studied systematically."
    },
    'about-p2': {
      th:'นอกเหนือจากงานวิทยานิพนธ์ ยังมีความสนใจต่อเนื่องด้าน<strong>การคำนวณเชิงวิวัฒนาการ</strong> (Genetic Algorithm) สำหรับปัญหาหลายวัตถุประสงค์ ตั้งแต่การออกแบบโจทย์ซูโดกุ ไปจนถึงการวางเส้นทางรถรับส่งในมหาวิทยาลัยและระบบมหาวิทยาลัยอัจฉริยะ',
      en:"Beyond the thesis, there's an ongoing interest in <strong>evolutionary computation</strong> (Genetic Algorithms) for multi-objective problems — from designing Sudoku puzzle variants to routing university shuttle buses and building smart-campus systems."
    },
    'edu-h3': { th:'ประวัติการศึกษา', en:'Education' },
    'edu-degree-bachelor': { th:'ปริญญาตรี — มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตเฉลิมพระเกียรติ จังหวัดสกลนคร (มก.ฉกส.)', en:"Bachelor's Degree — Kasetsart University, Chalermphrakiat Sakon Nakhon Campus" },
    'edu-note-bachelor': { th:'หลักสูตร วศ.บ. วิศวกรรมคอมพิวเตอร์ · 2566 – ปัจจุบัน', en:'Bachelor of Engineering (Computer Engineering) · 2023 – Present' },
    'edu-degree-master': { th:'ปริญญาโท — มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตเฉลิมพระเกียรติ จังหวัดสกลนคร (มก.ฉกส.)', en:"Master's Degree — Kasetsart University, Chalermphrakiat Sakon Nakhon Campus" },
    'edu-note-master': { th:'หลักสูตร วศ.ม. วิศวกรรมไฟฟ้าและคอมพิวเตอร์ · 2569 – ปัจจุบัน', en:'Master of Engineering (Electrical and Computer Engineering) · 2026 – Present' },

    'projects-eyebrow': { th:'ผลงานและโครงงาน', en:'Works & Projects' },
    'projects-h2': { th:'งานวิจัยและโปรเจกต์', en:'Research & Projects' },
    'projects-sub': { th:'จากวิทยานิพนธ์หลักด้าน Deep Learning ไปจนถึงเครื่องมือออกแบบด้วยการคำนวณเชิงวิวัฒนาการ และงานประยุกต์กับปัญหาจริง', en:'From the core Deep Learning thesis to tools built with evolutionary computation, and applications to real-world problems.' },

    'featured-tag': { th:'วิทยานิพนธ์ปริญญาโท', en:"Master's Thesis" },
    'featured-h3': { th:'เปรียบเทียบ CNN, GNN และ LSTM สำหรับการแก้โจทย์ซูโดกุ', en:'Comparing CNN, GNN, and LSTM Architectures for Sudoku Solving' },
    'featured-p': {
      th:'งานวิจัยหลักที่เปรียบเทียบสถาปัตยกรรมโครงข่ายประสาทเทียมสามแบบบนชุดข้อมูลซูโดกุที่เก็บเอง 5 ระดับความยาก เน้นวิเคราะห์ per-difficulty degradation ของแต่ละสถาปัตยกรรมเมื่อข้อจำกัดของปัญหาเข้มงวดขึ้น ต่อยอดจากโครงสร้างงานของ Jana et al. (2025) และอ้างอิงงานร่วมสมัยอย่าง ConsFormer และ HRM',
      en:'The core thesis comparing three neural network architectures on a self-collected Sudoku dataset spanning five difficulty levels. Focuses on per-difficulty degradation analysis across architectures as problem constraints tighten — extending the structural approach of Jana et al. (2025) and engaging with recent work like ConsFormer and HRM.'
    },

    'card1-h': { th:'ConstraintDesignerGA — ออกแบบโจทย์ซูโดกุด้วย ILP+GA', en:'ConstraintDesignerGA — Designing Sudoku Puzzles with ILP+GA' },
    'card1-p': { th:'เครื่องมือออกแบบโจทย์แบบหลายวัตถุประสงค์ด้วย GA ผ่าน DEAP', en:'A multi-objective Sudoku puzzle designer built with GA via DEAP' },
    
    'card3-h': { th:'GeoAI ตรวจจับจุดความร้อนด้วย GEE + ML', en:'GeoAI Hotspot Detection with GEE + ML' },
    'card3-p': { th:'ดึงข้อมูลผ่าน Google Earth Engine → โมเดล ML → แดชบอร์ดบนเว็บ', en:'Data extraction via Google Earth Engine → ML model → Web dashboard.' },
    
    'card4-h': { th:'วัดขีดจำกัดของ Classical ML บนโจทย์ซูโดกุ', en:'Testing the Limits of Classical ML on Sudoku' },
    'card4-p': { th:'เปรียบเทียบ Random Forest, SVM และ k-NN บนโจทย์ซูโดกุ เพื่อตั้งเป็นเส้นฐานเชิงประจักษ์ก่อนต่อยอดสู่โมเดล Deep Learning', en:'Comparing Random Forest, SVM, and k-NN on Sudoku to establish an empirical baseline before moving to deep learning models.' },
    
    'card6-h': { th:'ออกแบบเครือข่าย LoRaWAN และปรับปรุงประสิทธิภาพด้วย AI สำหรับติดตามรถบัสในมหาวิทยาลัย', en:'Designing a LoRaWAN Network and AI Optimization for University Bus Tracking' },
    'card6-p': { th:'ออกแบบเครือข่าย LoRaWAN สำหรับระบบติดตามรถรับส่งภายในมหาวิทยาลัย ส่วนหนึ่งของแนวคิด Smart Campus ที่ มก.ฉกส.', en:'Designed a LoRaWAN network for a university shuttle-tracking system, part of a broader smart-campus initiative.' },

    'cert-eyebrow': { th:'ใบรับรอง & รางวัล', en:'Certifications & Awards' },
    'cert-h2': { th:'Certifications & Awards', en:'Certifications & Awards' },
    'cert-sub': { th:'รางวัลจากการแข่งขันทางวิชาการและการรับรองทักษะทางเทคโนโลยี (คลิกเพื่อขยายรูปภาพ)', en:'Academic competition awards and technology skill certifications. (Click to enlarge)' },
    
    'cert1-h': { th:'Super AI Engineer Season 5', en:'Super AI Engineer Season 5' },
    'cert1-p': { th:'Foundation AI (Theory) Level — Artificial Intelligence Association of Thailand', en:'Foundation AI (Theory) Level — Artificial Intelligence Association of Thailand' },
    
    'cert2-h': { th:'Certificate of Competency (AI Literacy)', en:'Certificate of Competency (AI Literacy)' },
    'cert2-p': { th:'AI Literacy for Power Users — TPQI &amp; Huawei Technologies', en:'AI Literacy for Power Users — TPQI &amp; Huawei Technologies' },
    
    'cert3-h': { th:'Certificate of Competency (AI Literacy)', en:'Certificate of Competency (AI Literacy)' },
    'cert3-p': { th:'AI Literacy for Power Users — TPQI &amp; Huawei Technologies', en:'AI Literacy for Power Users — TPQI &amp; Huawei Technologies' },
    
    'cert4-h': { th:'First Honour Award', en:'First Honour Award' },
    'cert4-p': { th:'KUSE AI Hackathon 2025 — Faculty of Science and Engineering, Kasetsart University', en:'KUSE AI Hackathon 2025 — Faculty of Science and Engineering, Kasetsart University' },
    
    'cert5-h': { th:'Finalist: Certificate of Achievement', en:'Finalist: Certificate of Achievement' },
    'cert5-p': { th:'KU AIdeation Challenge 2024 — Kasetsart University &amp; SEAMEO STEM-ED', en:'KU AIdeation Challenge 2024 — Kasetsart University &amp; SEAMEO STEM-ED' },

    'act-eyebrow': { th:'ภาพทั้งหมด', en:'All Gallery' },
    'act-h2': { th:'ภาพทั้งหมดตามหมวดหมู่', en:'Gallery by Categories' },
    'act-sub': { 
      th:'ภาพจากงานวิจัย การแข่งขัน ค่ายฝึกอบรม ชีวิตนักศึกษา และรางวัล ถูกจัดกลุ่มให้เห็นภาพรวมของเส้นทางการเรียนและการทำงานอย่างเป็นระบบ', 
      en:'Images from research, competitions, training camps, student life, and awards are systematically grouped to showcase the learning and working journey.' 
    },
    
    'filter-all': { th:'ทั้งหมด', en:'All' },
    'filter-research': { th:'งานวิจัย', en:'Research' },
    'filter-competition': { th:'การแข่งขัน', en:'Competitions' },
    'filter-training': { th:'ค่าย/ฝึกอบรม', en:'Training/Camps' },
    'filter-life': { th:'ชีวิตนักศึกษา', en:'Student Life' },
    'filter-award': { th:'รางวัล', en:'Awards' },

    'act1-h': { th:'iEECON2026 International Conference', en:'iEECON2026 International Conference' },
    'act1-p': { 
      th:'เข้าร่วมงานประชุมวิชาการนานาชาติทางวิศวกรรมไฟฟ้า ณ โรงแรม Brighton Grand พัทยา เพื่ออัปเดตเทคโนโลยีและพูดคุยกับผู้เชี่ยวชาญในอุตสาหกรรม (มีนาคม 2569)', 
      en:'Attended the International Electrical Engineering Congress at Brighton Grand Hotel, Pattaya, to explore emerging technologies and network with industry experts (March 2026).' 
    },
    
    'act2-h': { th:'KUSE AI Hackathon 2025', en:'KUSE AI Hackathon 2025' },
    'act2-p': { 
      th:'บรรยากาศการระดมสมองและทำงานร่วมกับทีม ภายใต้ความกดดันเพื่อพัฒนาระบบ AI ภายในเวลาที่จำกัด จนได้รับรางวัล First Honour', 
      en:'Brainstorming and collaborating under pressure to develop an AI solution within a tight timeframe, leading to the First Honour Award.' 
    },
    
    'act3-h': { th:'Senior Project / Research Presentation', en:'Senior Project / Research Presentation' },
    'act3-p': { 
      th:'นำเสนอความคืบหน้าโครงงานวิจัยด้านอัลกอริทึม (Metaheuristic & Genetic Algorithm) สำหรับการสร้างโจทย์ซูโดกุ', 
      en:'Presenting research progress on Metaheuristic and Genetic Algorithms applied to multi-objective Sudoku puzzle generation.' 
    },

    'contact-eyebrow': { th:'ที่อยู่ติดต่อ', en:'Contact Info' },
    'contact-h2': { th:'สนใจร่วมงานวิจัยหรือพูดคุยเรื่องโปรเจกต์?', en:'Interested in collaborating or discussing a project?' },
    'contact-lede': { th:'เปิดรับการพูดคุยเรื่องงานวิจัย ความร่วมมือ หรือโอกาสด้าน AI/ML — ส่งข้อความหรือติดต่อผ่านช่องทางด้านล่างได้เลยครับ', en:'Open to conversations about research, collaboration, or AI/ML opportunities — feel free to reach out via the channels below.' },
    'contact-phone': { th:'083-773-5493', en:'+66 83-773-5493' },
    'contact-address': { 
      th:'มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตเฉลิมพระเกียรติ จังหวัดสกลนคร<br>59 หมู่ 1 ถ.วปรอ 366 ตำบลเชียงเครือ อำเภอเมือง จังหวัดสกลนคร 47000', 
      en:'Kasetsart University, Chalermphrakiat Sakon Nakhon Province Campus<br>59 Moo 1, Vor Por Ror Or 366 Rd., Chiang Khruea, Mueang, Sakon Nakhon 47000' 
    }
  };

  function applyLang(lang){
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if (dict[key] && dict[key][lang] !== undefined){ el.innerHTML = dict[key][lang]; }
    });
    document.querySelectorAll('.lang-toggle button').forEach(function(btn){
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  document.querySelectorAll('.lang-toggle button').forEach(function(btn){
    btn.addEventListener('click', function(){ applyLang(btn.getAttribute('data-lang')); });
  });
})();
