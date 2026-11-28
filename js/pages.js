/**
 * JEJU, SLOWLY — Page-Specific Interactions
 * Handles Food, Places, and Course pages.
 */

(function () {
  'use strict';

  function initFoodPage() {
    const gridEl = document.getElementById('food-grid');
    if (!gridEl || !window.JEJU_DATA || !Array.isArray(window.JEJU_DATA.foodPlaces)) {
      return;
    }

    const places = window.JEJU_DATA.foodPlaces;
    const filterButtons = document.querySelectorAll('[data-filter]');
    const countEl = document.getElementById('food-count');
    const modal = document.getElementById('place-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalScrollArea = document.getElementById('modal-scroll-area');

    let currentFilter = 'all';
    let lastFocusedEl = null;

    function createCardImageHTML(place) {
      if (place.image) {
        return `
          <div class="img-frame aspect-[4/3] mb-4 relative">
            <img
              src="${place.image}"
              alt="${place.imageAlt}"
              loading="lazy"
              class="w-full h-full object-cover"
            />
            ${
              place.imageSource
                ? `<span class="absolute bottom-2 right-2 bg-linen/85 px-2 py-0.5 text-[10px] text-ash">${place.imageSource}</span>`
                : ''
            }
          </div>
        `;
      }

      return `
        <div class="aspect-[4/3] mb-4 bg-stone border border-limestone flex flex-col items-center justify-center p-6 text-center">
          <span class="font-editorial italic text-sm text-mist mb-1">Photo Archive · No. ${place.issueNo}</span>
          <span class="text-xs tracking-[0.14em] text-ash">사진 준비 중</span>
        </div>
      `;
    }

    function createCardHTML(place) {
      const tagsHTML = place.tags
        .map(
          (tag) =>
            `<span class="inline-block text-[11px] text-ash bg-stone px-2.5 py-1">${tag}</span>`
        )
        .join('');

      return `
        <article class="group flex flex-col border-b border-limestone pb-8">
          <button
            type="button"
            data-place-id="${place.id}"
            class="text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-moss"
          >
            ${createCardImageHTML(place)}

            <div class="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-ash mb-2">
              <span>No. ${place.issueNo} · ${place.neighborhood}</span>
              <span class="text-moss">${place.categoryLabel}</span>
            </div>

            <h2 class="font-serifkr text-xl text-basalt mb-2 group-hover:text-moss transition-colors">
              ${place.name}
            </h2>

            <p class="text-sm text-ash leading-relaxed mb-4 line-clamp-2">
              ${place.summary}
            </p>

            <div class="flex flex-wrap gap-1.5 mb-4">
              ${tagsHTML}
            </div>

            <span class="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase text-basalt border-b border-transparent group-hover:border-basalt pb-0.5 transition-colors">
              <span>자세히 보기</span>
              <span aria-hidden="true" class="group-hover:translate-x-1 transition-transform duration-300">→</span>
            </span>
          </button>
        </article>
      `;
    }

    function renderGrid(filterKey) {
      const filtered =
        filterKey === 'all'
          ? places
          : places.filter((item) => item.category === filterKey);

      if (countEl) {
        countEl.textContent = `총 ${filtered.length}곳`;
      }

      gridEl.innerHTML = filtered.map(createCardHTML).join('');

      gridEl.querySelectorAll('[data-place-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-place-id');
          const targetPlace = places.find((p) => p.id === id);
          if (targetPlace) {
            lastFocusedEl = btn;
            openModal(targetPlace);
          }
        });
      });
    }

    function updateFilterButtons(activeKey) {
      filterButtons.forEach((btn) => {
        const isTarget = btn.getAttribute('data-filter') === activeKey;
        btn.setAttribute('aria-pressed', isTarget ? 'true' : 'false');

        if (isTarget) {
          btn.classList.add('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.remove('text-ash', 'border-transparent');
        } else {
          btn.classList.remove('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.add('text-ash', 'border-transparent');
        }
      });
    }

    function renderModalMedia(place) {
      const mediaContainer = document.getElementById('modal-media');
      if (!mediaContainer) return;

      if (place.image) {
        mediaContainer.innerHTML = `
          <div class="img-frame h-44 sm:h-52 w-full relative">
            <img
              src="${place.image}"
              alt="${place.imageAlt}"
              class="w-full h-full object-cover"
            />
            ${
              place.imageSource
                ? `<span class="absolute bottom-2.5 right-3 bg-linen/90 px-2.5 py-0.5 text-[10px] text-ash">사진 출처: ${place.imageSource}</span>`
                : ''
            }
          </div>
        `;
      } else {
        mediaContainer.innerHTML = `
          <div class="h-28 sm:h-32 w-full bg-stone border-b border-limestone flex flex-col items-center justify-center px-6 text-center">
            <span class="font-editorial italic text-sm text-mist mb-1">Photo Archive · No. ${place.issueNo}</span>
            <span class="text-xs tracking-[0.14em] text-ash">사진 준비 중 — 실제 현장 사진 확보 후 업데이트됩니다</span>
          </div>
        `;
      }
    }

    function openModal(place) {
      if (!modal) return;

      renderModalMedia(place);

      document.getElementById('modal-header-meta').textContent = `No. ${place.issueNo} · ${place.categoryLabel} · ${place.neighborhood}`;
      document.getElementById('modal-title').textContent = place.name;
      document.getElementById('modal-summary').textContent = place.summary;
      document.getElementById('modal-address').textContent = place.address;
      document.getElementById('modal-hours').textContent = place.hours;
      document.getElementById('modal-menu').textContent = place.menu;
      document.getElementById('modal-note').textContent = place.soloNote;
      document.getElementById('modal-checked').textContent = place.lastChecked || '확인 필요';

      const tagsContainer = document.getElementById('modal-tags');
      tagsContainer.innerHTML = place.tags
        .map(
          (tag) =>
            `<span class="inline-block text-[11px] text-ash bg-stone px-2.5 py-1">${tag}</span>`
        )
        .join('');

      const sourcesContainer = document.getElementById('modal-sources');
      if (Array.isArray(place.sources) && place.sources.length) {
        sourcesContainer.innerHTML = place.sources
          .map(
            (src) =>
              `<a href="${src.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs text-basalt underline underline-offset-4 hover:text-moss transition-colors">${src.label}<span aria-hidden="true">↗</span></a>`
          )
          .join('<span class="text-mist mx-2">·</span>');
      } else {
        sourcesContainer.textContent = '출처 확인 필요';
      }

      const query = encodeURIComponent(`제주 ${place.name}`);
      const naverBtn = document.getElementById('modal-naver-map');
      const kakaoBtn = document.getElementById('modal-kakao-map');
      if (naverBtn) {
        naverBtn.href = `https://map.naver.com/p/search/${query}`;
      }
      if (kakaoBtn) {
        kakaoBtn.href = `https://map.kakao.com/link/search/${query}`;
      }

      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');

      if (modalScrollArea) {
        modalScrollArea.scrollTop = 0;
      }

      if (modalCloseBtn) {
        modalCloseBtn.focus();
      }
    }

    function closeModal() {
      if (!modal || modal.classList.contains('hidden')) return;

      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');

      if (lastFocusedEl) {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');
        if (!selected || selected === currentFilter) return;
        currentFilter = selected;
        updateFilterButtons(currentFilter);
        renderGrid(currentFilter);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', closeModal);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });

    updateFilterButtons(currentFilter);
    renderGrid(currentFilter);
  }

  function initPlacesPage() {
    const listEl = document.getElementById('places-list');
    if (!listEl || !window.JEJU_DATA || !Array.isArray(window.JEJU_DATA.quietPlaces)) {
      return;
    }

    const places = window.JEJU_DATA.quietPlaces;
    const filterButtons = document.querySelectorAll('[data-place-filter]');
    const moodButtons = document.querySelectorAll('[data-mood]');
    const moodResetBtn = document.getElementById('mood-reset');
    const moodBannerEl = document.getElementById('mood-banner');
    const countEl = document.getElementById('places-count');
    const modal = document.getElementById('place-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalScrollArea = document.getElementById('modal-scroll-area');

    const MOOD_MESSAGES = {
      sea: '바다를 바라보고 싶은 날 — 파도 소리와 도심의 노을이 가까운 해안 산책길을 추천합니다.',
      nature: '초록빛 자연이 그리운 날 — 도심에서 벗어나 조용히 숲 내음을 맡을 수 있는 오름입니다.',
      book: '책과 커피가 필요한 날 — 차분히 머물며 영감과 문장을 만날 수 있는 공간입니다.',
      alley: '오래된 골목을 걷고 싶은 날 — 제주 원도심의 옛길과 물길을 천천히 따라 걸어보세요.',
    };

    let currentFilter = 'all';
    let currentMood = null;
    let lastFocusedEl = null;

    function createSpreadMediaHTML(place) {
      if (place.image) {
        return `
          <div class="img-frame aspect-[16/10] w-full relative">
            <img
              src="${place.image}"
              alt="${place.imageAlt}"
              loading="lazy"
              class="w-full h-full object-cover"
            />
            ${
              place.imageSource
                ? `<span class="absolute bottom-2 right-2.5 bg-linen/90 px-2 py-0.5 text-[10px] text-ash">${place.imageSource}</span>`
                : ''
            }
          </div>
        `;
      }

      return `
        <div class="h-28 sm:h-32 w-full bg-stone border border-limestone flex flex-col items-center justify-center px-5 text-center">
          <span class="font-editorial italic text-xs text-mist mb-0.5">Field Note · No. ${place.issueNo}</span>
          <span class="text-[11px] tracking-[0.14em] text-ash">사진 준비 중</span>
        </div>
      `;
    }

    function createSpreadHTML(place, index) {
      const isEven = index % 2 === 1;
      const flexDirClass = isEven ? 'md:flex-row-reverse' : 'md:flex-row';

      const tagsHTML = place.tags
        .map(
          (tag) =>
            `<span class="inline-block text-[11px] text-ash bg-stone px-2.5 py-1">${tag}</span>`
        )
        .join('');

      return `
        <article class="py-7 sm:py-9 flex flex-col ${flexDirClass} md:items-center gap-6 md:gap-10 group">
          <div class="w-full md:w-[36%] lg:w-[34%] shrink-0">
            <button
              type="button"
              data-quiet-id="${place.id}"
              class="w-full block text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-moss"
              aria-label="${place.name} 상세 정보 보기"
            >
              ${createSpreadMediaHTML(place)}
            </button>
          </div>

          <div class="flex-1 min-w-0 flex flex-col justify-center">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.16em] uppercase text-ash mb-2">
              <span>No. ${place.issueNo} · ${place.categoryLabel} · ${place.neighborhood}</span>
              <span class="text-moss font-medium">추천 시간 · ${place.recommendedTime}</span>
            </div>

            <h2 class="font-serifkr text-xl sm:text-2xl font-light text-basalt mb-2.5">
              <button
                type="button"
                data-quiet-id="${place.id}"
                class="text-left hover:text-moss transition-colors focus:outline-none focus-visible:underline"
              >
                ${place.name}
              </button>
            </h2>

            <p class="text-sm text-ash leading-[1.8] mb-4 max-w-2xl">
              ${place.summary}
            </p>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-limestone/80">
              <div class="flex flex-wrap gap-1.5">
                ${tagsHTML}
              </div>

              <button
                type="button"
                data-quiet-id="${place.id}"
                class="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-basalt border-b border-basalt pb-0.5 hover:text-moss hover:border-moss transition-colors focus:outline-none"
              >
                <span>상세 정보</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderList() {
      let filtered = places;

      if (currentMood) {
        filtered = places.filter((item) => item.mood === currentMood);
      } else if (currentFilter !== 'all') {
        filtered = places.filter((item) => item.category === currentFilter);
      }

      if (countEl) {
        countEl.textContent = `총 ${filtered.length}곳`;
      }

      listEl.innerHTML = filtered.map((item, idx) => createSpreadHTML(item, idx)).join('');

      listEl.querySelectorAll('[data-quiet-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-quiet-id');
          const targetPlace = places.find((p) => p.id === id);
          if (targetPlace) {
            lastFocusedEl = btn;
            openModal(targetPlace);
          }
        });
      });
    }

    function updateFilterButtons(activeKey) {
      filterButtons.forEach((btn) => {
        const isTarget = !currentMood && btn.getAttribute('data-place-filter') === activeKey;
        btn.setAttribute('aria-pressed', isTarget ? 'true' : 'false');

        if (isTarget) {
          btn.classList.add('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.remove('text-ash', 'border-transparent');
        } else {
          btn.classList.remove('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.add('text-ash', 'border-transparent');
        }
      });
    }

    function updateMoodUI() {
      moodButtons.forEach((btn) => {
        const isTarget = btn.getAttribute('data-mood') === currentMood;
        btn.setAttribute('aria-pressed', isTarget ? 'true' : 'false');

        if (isTarget) {
          btn.classList.add('bg-basalt', 'text-linen', 'border-basalt');
          btn.classList.remove('bg-linen', 'text-basalt', 'border-limestone');
        } else {
          btn.classList.remove('bg-basalt', 'text-linen', 'border-basalt');
          btn.classList.add('bg-linen', 'text-basalt', 'border-limestone');
        }
      });

      if (moodResetBtn) {
        if (currentMood) {
          moodResetBtn.classList.remove('hidden');
        } else {
          moodResetBtn.classList.add('hidden');
        }
      }

      if (moodBannerEl) {
        if (currentMood && MOOD_MESSAGES[currentMood]) {
          moodBannerEl.textContent = MOOD_MESSAGES[currentMood];
          moodBannerEl.classList.remove('hidden');
        } else {
          moodBannerEl.textContent = '';
          moodBannerEl.classList.add('hidden');
        }
      }
    }

    function renderModalMedia(place) {
      const mediaContainer = document.getElementById('modal-media');
      if (!mediaContainer) return;

      if (place.image) {
        mediaContainer.innerHTML = `
          <div class="img-frame h-44 sm:h-52 w-full relative">
            <img
              src="${place.image}"
              alt="${place.imageAlt}"
              class="w-full h-full object-cover"
            />
            ${
              place.imageSource
                ? `<span class="absolute bottom-2.5 right-3 bg-linen/90 px-2.5 py-0.5 text-[10px] text-ash">사진 출처: ${place.imageSource}</span>`
                : ''
            }
          </div>
        `;
      } else {
        mediaContainer.innerHTML = `
          <div class="h-28 sm:h-32 w-full bg-stone border-b border-limestone flex flex-col items-center justify-center px-6 text-center">
            <span class="font-editorial italic text-sm text-mist mb-1">Field Note · No. ${place.issueNo}</span>
            <span class="text-xs tracking-[0.14em] text-ash">사진 준비 중 — 사용 권한이 확인된 현장 사진 확보 후 업데이트됩니다</span>
          </div>
        `;
      }
    }

    function openModal(place) {
      if (!modal) return;

      renderModalMedia(place);

      document.getElementById('modal-header-meta').textContent = `No. ${place.issueNo} · ${place.categoryLabel} · ${place.neighborhood}`;
      document.getElementById('modal-title').textContent = place.name;
      document.getElementById('modal-summary').textContent = place.summary;
      document.getElementById('modal-address').textContent = place.address;
      document.getElementById('modal-hours').textContent = place.hours;
      document.getElementById('modal-access').textContent = place.access;
      document.getElementById('modal-stay').textContent = place.stayTime;
      document.getElementById('modal-time').textContent = place.recommendedTime;
      document.getElementById('modal-checked').textContent = place.lastChecked || '확인 필요';

      const tagsContainer = document.getElementById('modal-tags');
      tagsContainer.innerHTML = place.tags
        .map(
          (tag) =>
            `<span class="inline-block text-[11px] text-ash bg-stone px-2.5 py-1">${tag}</span>`
        )
        .join('');

      const sourcesContainer = document.getElementById('modal-sources');
      if (Array.isArray(place.sources) && place.sources.length) {
        sourcesContainer.innerHTML = place.sources
          .map(
            (src) =>
              `<a href="${src.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs text-basalt underline underline-offset-4 hover:text-moss transition-colors">${src.label}<span aria-hidden="true">↗</span></a>`
          )
          .join('<span class="text-mist mx-2">·</span>');
      } else {
        sourcesContainer.textContent = '출처 확인 필요';
      }

      const query = encodeURIComponent(`제주 ${place.name}`);
      const naverBtn = document.getElementById('modal-naver-map');
      const kakaoBtn = document.getElementById('modal-kakao-map');
      if (naverBtn) {
        naverBtn.href = `https://map.naver.com/p/search/${query}`;
      }
      if (kakaoBtn) {
        kakaoBtn.href = `https://map.kakao.com/link/search/${query}`;
      }

      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');

      if (modalScrollArea) {
        modalScrollArea.scrollTop = 0;
      }

      if (modalCloseBtn) {
        modalCloseBtn.focus();
      }
    }

    function closeModal() {
      if (!modal || modal.classList.contains('hidden')) return;

      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');

      if (lastFocusedEl) {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-place-filter');
        if (!selected) return;
        currentMood = null;
        currentFilter = selected;
        updateMoodUI();
        updateFilterButtons(currentFilter);
        renderList();
      });
    });

    moodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedMood = btn.getAttribute('data-mood');
        if (!selectedMood) return;
        currentMood = currentMood === selectedMood ? null : selectedMood;
        if (!currentMood) {
          currentFilter = 'all';
        }
        updateMoodUI();
        updateFilterButtons(currentFilter);
        renderList();
      });
    });

    if (moodResetBtn) {
      moodResetBtn.addEventListener('click', () => {
        currentMood = null;
        currentFilter = 'all';
        updateMoodUI();
        updateFilterButtons(currentFilter);
        renderList();
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', closeModal);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });

    updateMoodUI();
    updateFilterButtons(currentFilter);
    renderList();
  }

  function initCoursePage() {
    const timelineEl = document.getElementById('course-timeline');
    if (
      !timelineEl ||
      !window.JEJU_DATA ||
      !Array.isArray(window.JEJU_DATA.courses)
    ) {
      return;
    }

    const STORAGE_KEY_CHECKS = 'jeju_slowly_course_checks_v1';
    const STORAGE_KEY_TAB = 'jeju_slowly_active_course_v1';

    const courses = window.JEJU_DATA.courses;
    const tabButtons = document.querySelectorAll('[data-course-tab]');
    const titleEl = document.getElementById('course-title');
    const themeEl = document.getElementById('course-theme');
    const durationEl = document.getElementById('course-duration');
    const transportEl = document.getElementById('course-transport');
    const dayTipEl = document.getElementById('course-day-tip');
    const progressTextEl = document.getElementById('checklist-progress-text');
    const progressBarEl = document.getElementById('checklist-progress-bar');
    const resetBtn = document.getElementById('checklist-reset');

    const modal = document.getElementById('place-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalScrollArea = document.getElementById('modal-scroll-area');

    let lastFocusedEl = null;

    function loadCheckedMap() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_CHECKS);
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    function saveCheckedMap(map) {
      try {
        localStorage.setItem(STORAGE_KEY_CHECKS, JSON.stringify(map));
      } catch (e) {
        // Ignore storage quota errors
      }
    }

    function loadActiveCourseId() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_TAB);
        if (saved && courses.some((c) => c.id === saved)) {
          return saved;
        }
      } catch (e) {
        // Ignore storage errors
      }
      return courses[0].id;
    }

    function saveActiveCourseId(courseId) {
      try {
        localStorage.setItem(STORAGE_KEY_TAB, courseId);
      } catch (e) {
        // Ignore storage errors
      }
    }

    let checkedMap = loadCheckedMap();
    let activeCourseId = loadActiveCourseId();

    function findPlaceData(sourceGroup, placeId) {
      const list = window.JEJU_DATA[sourceGroup];
      if (!Array.isArray(list)) return null;
      return list.find((item) => item.id === placeId) || null;
    }

    function updateProgress(course) {
      const total = course.stops.length;
      const doneCount = course.stops.filter((s) => Boolean(checkedMap[s.stopId])).length;
      const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

      if (progressTextEl) {
        progressTextEl.textContent = `${doneCount} / ${total} 곳 선택됨`;
      }
      if (progressBarEl) {
        progressBarEl.style.width = `${percent}%`;
      }
    }

    function updateTabButtons() {
      tabButtons.forEach((btn) => {
        const isTarget = btn.getAttribute('data-course-tab') === activeCourseId;
        btn.setAttribute('aria-pressed', isTarget ? 'true' : 'false');

        if (isTarget) {
          btn.classList.add('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.remove('text-ash', 'border-transparent');
        } else {
          btn.classList.remove('text-basalt', 'border-basalt', 'font-medium');
          btn.classList.add('text-ash', 'border-transparent');
        }
      });
    }

    function renderCourse() {
      const course = courses.find((c) => c.id === activeCourseId) || courses[0];

      if (titleEl) titleEl.textContent = course.title;
      if (themeEl) themeEl.textContent = course.theme;
      if (durationEl) durationEl.textContent = course.duration;
      if (transportEl) transportEl.textContent = course.transport;
      if (dayTipEl) dayTipEl.textContent = course.dayTip;

      const stopsHTML = course.stops
        .map((stop, index) => {
          const place = findPlaceData(stop.sourceGroup, stop.placeId);
          if (!place) return '';

          const isChecked = Boolean(checkedMap[stop.stopId]);
          const pageHref = stop.sourceGroup === 'foodPlaces' ? './food.html' : './places.html';
          const pageLabel = stop.sourceGroup === 'foodPlaces' ? 'Food 페이지' : 'Places 페이지';

          return `
            <li class="relative pl-8 sm:pl-12 pb-10 last:pb-0">
              ${
                index < course.stops.length - 1
                  ? '<span aria-hidden="true" class="absolute left-[11px] sm:left-[15px] top-6 bottom-0 w-px bg-limestone"></span>'
                  : ''
              }
              <span
                aria-hidden="true"
                class="absolute left-[6px] sm:left-[10px] top-2 w-[11px] h-[11px] rounded-full border transition-colors ${
                  isChecked ? 'bg-moss border-moss' : 'bg-linen border-basalt'
                }"
              ></span>

              <div class="bg-ivory/70 border ${
                isChecked ? 'border-moss/60 bg-stone/50' : 'border-limestone'
              } p-5 sm:p-6 transition-colors">
                <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div class="flex items-center gap-2.5 text-xs tracking-[0.14em] uppercase">
                    <span class="font-editorial text-base text-basalt font-medium">${stop.time}</span>
                    <span class="text-mist">·</span>
                    <span class="text-moss">${stop.period}</span>
                    <span class="text-mist">·</span>
                    <span class="text-ash">${place.categoryLabel}</span>
                  </div>

                  <label class="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-basalt">
                    <input
                      type="checkbox"
                      data-stop-check="${stop.stopId}"
                      ${isChecked ? 'checked' : ''}
                      class="w-4 h-4 accent-[#5E6B5A] cursor-pointer"
                    />
                    <span class="${isChecked ? 'text-moss font-medium' : 'text-ash'}">
                      ${isChecked ? '방문 체크됨' : '방문하고 싶은 곳'}
                    </span>
                  </label>
                </div>

                <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 class="font-serifkr text-xl sm:text-2xl font-light text-basalt ${
                    isChecked ? 'line-through decoration-moss/50 text-ash' : ''
                  }">
                    ${place.name}
                  </h3>
                  <span class="text-xs text-ash">${place.neighborhood}</span>
                </div>

                <p class="text-sm text-ash leading-relaxed mb-4">
                  ${place.summary}
                </p>

                <div class="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-limestone/80 text-xs">
                  <span class="text-ash">추천 체류: <strong class="font-medium text-basalt">${stop.stayDuration}</strong></span>

                  <div class="flex flex-wrap items-center gap-4">
                    <a
                      href="${pageHref}"
                      class="text-ash hover:text-basalt underline underline-offset-4 transition-colors"
                    >
                      ${pageLabel}
                    </a>
                    <button
                      type="button"
                      data-course-detail="${stop.sourceGroup}:${stop.placeId}"
                      class="inline-flex items-center gap-1 tracking-[0.1em] uppercase text-basalt border-b border-basalt pb-0.5 hover:text-moss hover:border-moss transition-colors focus:outline-none"
                    >
                      <span>장소 상세</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </div>

              <p class="mt-3 text-xs text-ash flex items-center gap-2">
                <span class="text-mist" aria-hidden="true">↳</span>
                <span>${stop.nextMove}</span>
              </p>
            </li>
          `;
        })
        .join('');

      timelineEl.innerHTML = stopsHTML;
      updateProgress(course);

      timelineEl.querySelectorAll('[data-stop-check]').forEach((checkbox) => {
        checkbox.addEventListener('change', (e) => {
          const id = e.target.getAttribute('data-stop-check');
          if (!id) return;
          if (e.target.checked) {
            checkedMap[id] = true;
          } else {
            delete checkedMap[id];
          }
          saveCheckedMap(checkedMap);
          renderCourse();
        });
      });

      timelineEl.querySelectorAll('[data-course-detail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const raw = btn.getAttribute('data-course-detail');
          if (!raw) return;
          const [group, id] = raw.split(':');
          const place = findPlaceData(group, id);
          if (place) {
            lastFocusedEl = btn;
            openModal(place, group);
          }
        });
      });
    }

    function renderModalMedia(place) {
      const mediaContainer = document.getElementById('modal-media');
      if (!mediaContainer) return;

      if (place.image) {
        mediaContainer.innerHTML = `
          <div class="img-frame h-44 sm:h-52 w-full relative">
            <img
              src="${place.image}"
              alt="${place.imageAlt}"
              class="w-full h-full object-cover"
            />
            ${
              place.imageSource
                ? `<span class="absolute bottom-2.5 right-3 bg-linen/90 px-2.5 py-0.5 text-[10px] text-ash">사진 출처: ${place.imageSource}</span>`
                : ''
            }
          </div>
        `;
      } else {
        mediaContainer.innerHTML = `
          <div class="h-28 sm:h-32 w-full bg-stone border-b border-limestone flex flex-col items-center justify-center px-6 text-center">
            <span class="font-editorial italic text-sm text-mist mb-1">Archive · No. ${place.issueNo}</span>
            <span class="text-xs tracking-[0.14em] text-ash">사진 준비 중 — 사용 권한이 확인된 현장 사진 확보 후 업데이트됩니다</span>
          </div>
        `;
      }
    }

    function openModal(place, sourceGroup) {
      if (!modal) return;

      renderModalMedia(place);

      document.getElementById('modal-header-meta').textContent = `No. ${place.issueNo} · ${place.categoryLabel} · ${place.neighborhood}`;
      document.getElementById('modal-title').textContent = place.name;
      document.getElementById('modal-summary').textContent = place.summary;
      document.getElementById('modal-address').textContent = place.address;
      document.getElementById('modal-hours').textContent = place.hours;

      const extraLabelEl = document.getElementById('modal-extra-label');
      const extraValueEl = document.getElementById('modal-extra-value');
      if (sourceGroup === 'foodPlaces') {
        extraLabelEl.textContent = '추천 메뉴';
        extraValueEl.textContent = place.menu || '현장 확인';
      } else {
        extraLabelEl.textContent = '접근 방법';
        extraValueEl.textContent = place.access || '현장 확인';
      }

      document.getElementById('modal-checked').textContent = place.lastChecked || '확인 필요';

      const tagsContainer = document.getElementById('modal-tags');
      tagsContainer.innerHTML = place.tags
        .map(
          (tag) =>
            `<span class="inline-block text-[11px] text-ash bg-stone px-2.5 py-1">${tag}</span>`
        )
        .join('');

      const sourcesContainer = document.getElementById('modal-sources');
      if (Array.isArray(place.sources) && place.sources.length) {
        sourcesContainer.innerHTML = place.sources
          .map(
            (src) =>
              `<a href="${src.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs text-basalt underline underline-offset-4 hover:text-moss transition-colors">${src.label}<span aria-hidden="true">↗</span></a>`
          )
          .join('<span class="text-mist mx-2">·</span>');
      } else {
        sourcesContainer.textContent = '출처 확인 필요';
      }

      const query = encodeURIComponent(`제주 ${place.name}`);
      const naverBtn = document.getElementById('modal-naver-map');
      const kakaoBtn = document.getElementById('modal-kakao-map');
      if (naverBtn) naverBtn.href = `https://map.naver.com/p/search/${query}`;
      if (kakaoBtn) kakaoBtn.href = `https://map.kakao.com/link/search/${query}`;

      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');

      if (modalScrollArea) modalScrollArea.scrollTop = 0;
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeModal() {
      if (!modal || modal.classList.contains('hidden')) return;

      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');

      if (lastFocusedEl) {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedId = btn.getAttribute('data-course-tab');
        if (!selectedId || selectedId === activeCourseId) return;
        activeCourseId = selectedId;
        saveActiveCourseId(activeCourseId);
        updateTabButtons();
        renderCourse();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const course = courses.find((c) => c.id === activeCourseId);
        if (!course) return;
        course.stops.forEach((stop) => {
          delete checkedMap[stop.stopId];
        });
        saveCheckedMap(checkedMap);
        renderCourse();
      });
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });

    updateTabButtons();
    renderCourse();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initFoodPage();
    initPlacesPage();
    initCoursePage();
  });
})();
