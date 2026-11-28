function detectAndApplyTheme() {
  var savedTheme = localStorage.getItem('saloon_theme');
  var themeToggle = document.getElementById('theme-toggle');
  var icon = themeToggle ? themeToggle.querySelector('i') : null;

  if (savedTheme === 'dark') {
    document.body.classList.add('theme-dark');
    if (icon) icon.className = 'fa-solid fa-sun';
    return;
  } else if (savedTheme === 'light') {
    document.body.classList.remove('theme-dark');
    if (icon) icon.className = 'fa-solid fa-moon';
    return;
  }

  // Auto-dark detection: render a white box off-screen and see if browser inverts it
  var testDiv = document.createElement('div');
  testDiv.style.position = 'absolute';
  testDiv.style.left = '-9999px';
  testDiv.style.width = '1px';
  testDiv.style.height = '1px';
  testDiv.style.backgroundColor = '#ffffff';
  document.body.appendChild(testDiv);

  var computedBg = window.getComputedStyle(testDiv).backgroundColor;
  document.body.removeChild(testDiv);

  var isForced = computedBg !== 'rgb(255, 255, 255)' &&
    computedBg !== '#ffffff' &&
    computedBg !== 'white' &&
    computedBg !== 'rgba(0, 0, 0, 0)' &&
    computedBg !== 'transparent';

  if (isForced) {
    document.body.classList.add('theme-dark');
    if (icon) icon.className = 'fa-solid fa-sun';
  } else {
    document.body.classList.remove('theme-dark');
    if (icon) icon.className = 'fa-solid fa-moon';
  }
}

function toggleTheme() {
  vibrate();
  var body = document.body;
  var isDark = body.classList.toggle('theme-dark');
  localStorage.setItem('saloon_theme', isDark ? 'dark' : 'light');

  var icon = document.querySelector('#theme-toggle i');
  if (icon) {
    icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
}

// Run immediately since script is at the bottom of the body
detectAndApplyTheme();

function vibrate() {
  if (navigator.vibrate) navigator.vibrate(15);
}

function navigateToOffers(e) {
  if (e.target.closest('.announce-dismiss')) return;
  vibrate();
  var currentMode = localStorage.getItem('saloon_mode') || 'food';
  var targetId = currentMode === 'food' ? 's_temp' : 'd2';
  var btn = currentMode === 'food'
    ? document.querySelector('.nav-btn-food[onclick*="s_temp"]') || document.querySelector('.nav-btn-food[onclick*="s0"]')
    : document.querySelector('.nav-btn-drinks[onclick*="d2"]') || document.querySelector('.nav-btn-drinks[onclick*="s0"]');
  if (btn) showCategory(targetId, btn, currentMode);
}

function showCategory(id, btn, mode, direction = 'none') {
  vibrate();
  var modeClass = mode === 'food' ? '.nav-btn-food' : '.nav-btn-drinks';
  var container = mode === 'food' ? document.getElementById('food-sections') : document.getElementById('drinks-sections');

  if (container) container.classList.add('sec-wrapper');

  var currentActive = container.querySelector('.sec.active');
  var target = document.getElementById(id);

  if (currentActive && currentActive.id === id && direction === 'none') {
    currentActive.style.display = 'block';
  } else if ((direction === 'next' || direction === 'prev') && currentActive && currentActive.id !== id) {
    currentActive.classList.remove('slide-out-left', 'slide-out-right', 'slide-in-left', 'slide-in-right');
    if (target) target.classList.remove('slide-out-left', 'slide-out-right', 'slide-in-left', 'slide-in-right');

    void currentActive.offsetWidth;
    if (target) void target.offsetWidth;

    if (direction === 'next') {
      currentActive.classList.add('slide-out-left');
      if (target) target.classList.add('slide-in-right');
    } else if (direction === 'prev') {
      currentActive.classList.add('slide-out-right');
      if (target) target.classList.add('slide-in-left');
    }

    var oldActive = currentActive;
    setTimeout(function () {
      oldActive.classList.remove('active', 'slide-out-left', 'slide-out-right');
      oldActive.style.display = 'none';
    }, 300);

    if (target) {
      target.style.display = 'block';
      target.classList.add('active');
      setTimeout(() => target.classList.remove('slide-in-left', 'slide-in-right'), 350);
    }
  } else {
    var secs = container.querySelectorAll('.sec');
    secs.forEach(function (s) {
      s.style.display = 'none';
      s.style.animation = '';
      s.classList.remove('active', 'slide-out-left', 'slide-out-right', 'slide-in-left', 'slide-in-right');
    });
    if (target) {
      target.style.display = 'block';
      target.classList.add('active');
      if (direction === 'swipe-done') {
        target.style.animation = 'none';
      } else if (direction === 'none') {
        // Allow stagger animation if directly tapped from top nav
        target.classList.remove('no-stagger');
      }
    }
  }

  var btns = document.querySelectorAll(modeClass);
  btns.forEach(function (b) { b.classList.remove('active'); });
  btn.classList.add('active');

  var foodLegend = document.getElementById('food-legend');
  if (foodLegend) {
    foodLegend.style.display = (mode === 'food' && id !== 's0') ? 'flex' : 'none';
  }
  if (id === 's_temp' && typeof updateFoodStickyOffset === 'function') {
    updateFoodStickyOffset();
  }

  // Removed window.scrollTo to preserve vertical scroll position per user request
  localStorage.setItem('saloon_category', id);
  localStorage.setItem('saloon_mode', mode);
}

function switchMode(mode, btn) {
  vibrate();
  clearSearch(false);

  var modeBtns = document.querySelectorAll('.mode-btn');
  modeBtns.forEach(function (b) { b.classList.remove('active'); });
  btn.classList.add('active');

  var navFood = document.getElementById('nav-food');
  var navDrinks = document.getElementById('nav-drinks');
  var secFood = document.getElementById('food-sections');
  var secDrinks = document.getElementById('drinks-sections');
  var foodLegend = document.getElementById('food-legend');

  if (mode === 'drinks') {
    navFood.classList.add('hidden');
    secFood.style.display = 'none';
    navDrinks.classList.remove('hidden');
    secDrinks.style.display = 'block';

    var s0 = document.getElementById('s0');
    if (s0) secDrinks.insertBefore(s0, secDrinks.firstChild);

    if (foodLegend) foodLegend.style.display = 'none';

    var activeDrink = document.querySelector('.nav-btn-drinks.active');
    if (activeDrink) { showCategory(activeDrink.getAttribute('onclick').match(/'([^']+)'/)[1], activeDrink, 'drinks'); }
    else { showCategory('s0', document.querySelector('.nav-btn-drinks'), 'drinks'); }

  } else {
    navDrinks.classList.add('hidden');
    secDrinks.style.display = 'none';
    navFood.classList.remove('hidden');
    secFood.style.display = 'block';

    var s0 = document.getElementById('s0');
    if (s0) secFood.insertBefore(s0, secFood.firstChild);

    var activeFood = document.querySelector('.nav-btn-food.active');
    if (activeFood) { showCategory(activeFood.getAttribute('onclick').match(/'([^']+)'/)[1], activeFood, 'food'); }
  }
}

function changeLanguage(newLang) {
  vibrate();
  var body = document.body;
  body.setAttribute('data-lang', newLang);

  var searchInput = document.getElementById('searchInput');
  if (searchInput) {
    if (newLang === 'el') {
      searchInput.placeholder = 'Αναζήτηση μενού...';
    } else if (newLang === 'de') {
      searchInput.placeholder = 'Menü durchsuchen...';
    } else if (newLang === 'fr') {
      searchInput.placeholder = 'Rechercher...';
    } else if (newLang === 'it') {
      searchInput.placeholder = 'Cerca...';
    } else {
      searchInput.placeholder = 'Search menu...';
    }
  }

  localStorage.setItem('preferred_lang', newLang);
}

// Helper for accent/diacritic-insensitive matching (Greek & Latin accents normalization)
function normalizeStr(str) {
  if (!str) return '';
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Advanced Search Logic
function handleSearch() {
  var inputSearch = document.getElementById('searchInput');
  if (!inputSearch) return;
  var rawInput = inputSearch.value.trim();
  var input = normalizeStr(rawInput);
  var clearBtn = document.getElementById('searchClear');
  var currentMode = localStorage.getItem('saloon_mode') || 'food';
  var container = currentMode === 'food' ? document.getElementById('food-sections') : document.getElementById('drinks-sections');
  var resContainer = document.getElementById('search-results-container');
  var navWrap = currentMode === 'food' ? document.getElementById('nav-food') : document.getElementById('nav-drinks');
  var currentLang = document.body.getAttribute('data-lang') || 'el';

  if (input.length > 0) {
    clearBtn.style.display = 'block';
    if (navWrap) navWrap.style.display = 'none';

    container.style.display = 'none';
    resContainer.style.display = 'block';
    resContainer.innerHTML = '';

    var elements = container.querySelectorAll('.item, .pinsa-item, .main-course-item, .burger-item, .ice-card, .platter-card, .sig-card, .promo-card, .happy-hour-card, .info-card');
    var matches = 0;

    elements.forEach(function (el) {
      var parentSec = el.closest('.sec');
      if (parentSec && parentSec.hasAttribute('data-hidden')) return;
      var textContent = el.textContent || el.innerText;
      var catLabel = '';
      var fullCatText = '';
      var labels = parentSec.querySelectorAll('.cat-label, .sec-title, .spirit-acc-title');
      var bestLabel = parentSec.querySelector('.sec-title');
      for (var i = 0; i < labels.length; i++) {
        if (labels[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
          bestLabel = labels[i];
        }
      }

      if (bestLabel) {
        fullCatText = bestLabel.innerText;
        // Prefer displaying only the current language version
        var langNode = bestLabel.querySelector('[lang-' + currentLang + ']');
        if (langNode) {
          catLabel = langNode.innerText.trim();
        } else {
          catLabel = bestLabel.innerText.replace(/V =.*?$/, '').trim();
        }
      }

      // Enhanced keywords detection (e.g. Vegetarian)
      var isVegQuery = (input === 'veg' || input === 'vegetarian' || input === 'vegeterian' || input === 'χορτοφαγικο');
      var isVegItem = el.querySelector('.vbadge') !== null;

      var normText = normalizeStr(textContent);
      var normCatText = normalizeStr(fullCatText);

      // Match against item text OR category text OR vegetarian keyword
      if (normText.includes(input) || normCatText.includes(input) || (isVegQuery && isVegItem)) {
        matches++;

        var clone = el.cloneNode(true);

        // Highlight text nodes inside item
        var searchTargets = clone.querySelectorAll('.item-title, .item-desc, .ice-title, .ice-flavors, .ice-p, .platter-title, .platter-p, [lang-el], [lang-en]');
        if (searchTargets.length > 0) {
          searchTargets.forEach(t => highlightNode(t, input));
        } else {
          // Fallback
          highlightNode(clone, input);
        }

        var catDiv = document.createElement('div');
        catDiv.style.fontSize = '12.5px';
        catDiv.style.color = 'var(--sub)';
        catDiv.style.fontWeight = '600';
        catDiv.style.textTransform = 'uppercase';
        catDiv.style.marginTop = '4px';
        catDiv.style.letterSpacing = '1.5px';
        catDiv.innerText = "— " + catLabel + " —";

        // Also highlight category directly!
        if (normalizeStr(catLabel).includes(input)) {
          highlightNode(catDiv, input);
        }

        // Insert label dynamically based on card type
        if (clone.classList.contains('item') || clone.classList.contains('sig-card')) {
          var header = clone.querySelector('.item-header') || clone.querySelector('.sig-card-name');
          if (header) {
            if (clone.classList.contains('sig-card')) {
              header.parentNode.insertBefore(catDiv, header);
            } else {
              header.parentNode.insertBefore(catDiv, header.nextSibling);
            }
          } else {
            clone.insertBefore(catDiv, clone.firstChild);
          }
        } else {
          clone.insertBefore(catDiv, clone.firstChild);
        }

        clone.style.display = 'block';
        clone.style.opacity = '1';
        clone.style.transform = 'translateY(0)';
        clone.style.animation = 'none';

        resContainer.appendChild(clone);
      }
    });

    if (matches === 0) {
      var noResText = '';
      if (currentLang === 'el') {
        var menuName = currentMode === 'food' ? 'Μενού Φαγητού' : 'Μενού Ποτών';
        noResText = 'Δεν βρέθηκε "' + rawInput + '" στο ' + menuName;
      } else if (currentLang === 'de') {
        var menuName = currentMode === 'food' ? 'Speisekarte' : 'Getränkekarte';
        noResText = 'Kein "' + rawInput + '" in der ' + menuName + ' gefunden';
      } else if (currentLang === 'fr') {
        var menuName = currentMode === 'food' ? 'Menu Cuisine' : 'Carte des Boissons';
        noResText = 'Aucun résultat pour "' + rawInput + '" dans le ' + menuName;
      } else if (currentLang === 'it') {
        var menuName = currentMode === 'food' ? 'Menu Cucina' : 'Carta delle Bevande';
        noResText = 'Nessun risultato per "' + rawInput + '" nel ' + menuName;
      } else {
        var menuName = currentMode === 'food' ? 'Food Menu' : 'Drinks Menu';
        noResText = 'No "' + rawInput + '" was found in the ' + menuName;
      }

      resContainer.innerHTML = '<div style="text-align:center; padding: 40px 20px; color:var(--muted); font-style:italic;">' + noResText + '</div>';
    }

  } else {
    clearSearch(true);
  }
}

function highlightNode(node, query) {
  if (node.nodeType === 3) {
    var val = node.nodeValue;
    if (!val.trim()) return;
    var normVal = normalizeStr(val);
    var normQuery = normalizeStr(query);
    var index = normVal.indexOf(normQuery);
    if (index >= 0 && normQuery.length > 0) {
      var span = document.createElement('span');
      var before = val.substring(0, index);
      var match = val.substring(index, index + normQuery.length);
      var after = val.substring(index + normQuery.length);

      span.appendChild(document.createTextNode(before));
      var mark = document.createElement('mark');
      mark.className = 'highlight';
      mark.appendChild(document.createTextNode(match));
      span.appendChild(mark);

      var afterNode = document.createTextNode(after);
      span.appendChild(afterNode);

      node.parentNode.replaceChild(span, node);
      highlightNode(afterNode, query);
    }
  } else if (node.nodeType === 1 && node.childNodes && !/(script|style|mark)/i.test(node.tagName)) {
    // Must convert to array because we might be adding spanning nodes
    var children = Array.from(node.childNodes);
    for (var i = 0; i < children.length; i++) {
      highlightNode(children[i], query);
    }
  }
}

function clearSearch(restoreCategory = true) {
  var clearBtn = document.getElementById('searchClear');
  var inputEl = document.getElementById('searchInput');
  if (inputEl) inputEl.value = '';
  if (clearBtn) clearBtn.style.display = 'none';

  var resContainer = document.getElementById('search-results-container');
  if (resContainer) {
    resContainer.style.display = 'none';
    resContainer.innerHTML = '';
  }

  var currentMode = localStorage.getItem('saloon_mode') || 'food';
  var container = currentMode === 'food' ? document.getElementById('food-sections') : document.getElementById('drinks-sections');
  if (!container) return;

  var navWrap = currentMode === 'food' ? document.getElementById('nav-food') : document.getElementById('nav-drinks');
  if (navWrap) navWrap.style.display = '';

  container.style.display = 'block';

  if (restoreCategory) {
    var savedCat = localStorage.getItem('saloon_category') || 's0';
    var btnClass = currentMode === 'food' ? '.nav-btn-food' : '.nav-btn-drinks';
    var catBtn = document.querySelector(btnClass + '[onclick*="' + savedCat + '"]');
    if (catBtn) {
      showCategory(savedCat, catBtn, currentMode);
    }
  }
}

function initSplash() {
  var splash = document.getElementById('splash-screen');
  if (!splash) {
    if (typeof checkAndRunTour === 'function') checkAndRunTour();
    return;
  }
  if (sessionStorage.getItem('saloon_splash_seen')) {
    splash.style.display = 'none';
    if (typeof checkAndRunTour === 'function') checkAndRunTour();
  } else {
    // Wait for fonts to be ready before showing splash content to avoid partial rendering
    var showContent = function () {
      var content = splash.querySelector('.splash-content');
      if (content) content.classList.add('ready');
    };

    if (document.fonts) {
      document.fonts.ready.then(showContent).catch(showContent);
      // Safety backup timeout
      setTimeout(showContent, 850);
    } else {
      showContent();
    }

    setTimeout(function () {
      splash.style.opacity = '0';
      setTimeout(() => {
        splash.style.display = 'none';
        sessionStorage.setItem('saloon_splash_seen', 'true');
        if (typeof checkAndRunTour === 'function') checkAndRunTour();
      }, 600);
    }, 2500);
  }
}

var foodCategories = ['s0', 's_temp'];
var drinksCategories = ['s0', 'd2', 'd3', 'd4', 'd5', 'd6'];

var touchStartX = 0;
var touchStartY = 0;
var touchCurrentX = 0;
var swipeActiveSec = null;
var swipePrevSec = null;
var swipeNextSec = null;
var isHorizontalSwipe = false;
var isSwipeLocked = false;
var swipeCategories = [];
var swipeCurrentIdx = -1;
var swipeNavWrap = null;
var swipeCurrentBtnTarget = 0;
var swipeNextBtnTarget = 0;
var swipePrevBtnTarget = 0;

function cleanUpSwipeStyles(tA, tP, tN) {
  if (tA) { tA.style.transform = ''; tA.style.transition = ''; tA.style.animation = 'none'; }
  if (tP) { tP.style.transform = ''; tP.style.transition = ''; tP.style.position = ''; tP.style.top = ''; tP.style.width = ''; tP.style.display = ''; tP.style.animation = 'none'; }
  if (tN) { tN.style.transform = ''; tN.style.transition = ''; tN.style.position = ''; tN.style.top = ''; tN.style.width = ''; tN.style.display = ''; tN.style.animation = 'none'; }
}

function resetSwipeGlobals() {
  swipeActiveSec = null;
  swipePrevSec = null;
  swipeNextSec = null;
  isHorizontalSwipe = false;
  swipeNavWrap = null;
}

document.addEventListener('touchstart', function (e) {
  if (isSwipeLocked) return;
  // Only allow swipe if the interaction starts inside the menu content areas
  if (!e.target.closest('#food-sections') && !e.target.closest('#drinks-sections')) return;

  // Specific exclusions (like modals) just in case they overlap
  if (e.target.closest('.chef-modal-content') || e.target.closest('.vescovi-modal-content')) return;
  var inputSearch = document.getElementById('searchInput');
  if (inputSearch && inputSearch.value.length > 0) return;

  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchCurrentX = 0;
  isHorizontalSwipe = false;

  var currentMode = localStorage.getItem('saloon_mode') || 'food';
  swipeCategories = currentMode === 'food' ? foodCategories : drinksCategories;
  var currentCat = localStorage.getItem('saloon_category') || swipeCategories[0];
  swipeCurrentIdx = swipeCategories.indexOf(currentCat);
  swipeActiveSec = document.getElementById(currentCat);

  var prevCat = swipeCurrentIdx > 0 ? swipeCategories[swipeCurrentIdx - 1] : null;
  var nextCat = swipeCurrentIdx < swipeCategories.length - 1 ? swipeCategories[swipeCurrentIdx + 1] : null;

  swipePrevSec = prevCat ? document.getElementById(prevCat) : null;
  swipeNextSec = nextCat ? document.getElementById(nextCat) : null;

  swipeNavWrap = document.getElementById(currentMode === 'food' ? 'nav-food' : 'nav-drinks');
  if (swipeNavWrap) {
    var sBtnClass = currentMode === 'food' ? '.nav-btn-food' : '.nav-btn-drinks';
    var cBtn = swipeNavWrap.querySelector(sBtnClass + '[onclick*="' + currentCat + '"]');
    var pBtn = prevCat ? swipeNavWrap.querySelector(sBtnClass + '[onclick*="' + prevCat + '"]') : null;
    var nBtn = nextCat ? swipeNavWrap.querySelector(sBtnClass + '[onclick*="' + nextCat + '"]') : null;

    var w2 = window.innerWidth / 2;
    if (cBtn) swipeCurrentBtnTarget = cBtn.offsetLeft - w2 + (cBtn.offsetWidth / 2);
    swipePrevBtnTarget = pBtn ? pBtn.offsetLeft - w2 + (pBtn.offsetWidth / 2) : swipeCurrentBtnTarget;
    swipeNextBtnTarget = nBtn ? nBtn.offsetLeft - w2 + (nBtn.offsetWidth / 2) : swipeCurrentBtnTarget;
  }

  if (swipeActiveSec) {
    swipeActiveSec.style.transition = 'none';
    swipeActiveSec.style.animation = 'none';
  }
  if (swipePrevSec) {
    swipePrevSec.style.display = 'block';
    swipePrevSec.style.position = 'absolute';
    swipePrevSec.style.top = '0';
    swipePrevSec.style.width = '100%';
    swipePrevSec.style.transition = 'none';
    swipePrevSec.style.animation = 'none';
    swipePrevSec.style.transform = 'translateX(-100%)';
  }
  if (swipeNextSec) {
    swipeNextSec.style.display = 'block';
    swipeNextSec.style.position = 'absolute';
    swipeNextSec.style.top = '0';
    swipeNextSec.style.width = '100%';
    swipeNextSec.style.transition = 'none';
    swipeNextSec.style.animation = 'none';
    swipeNextSec.style.transform = 'translateX(100%)';
  }
}, { passive: true });

document.addEventListener('touchmove', function (e) {
  if (!swipeActiveSec) return;

  var x = e.touches[0].clientX;
  var y = e.touches[0].clientY;
  var dx = x - touchStartX;
  var dy = y - touchStartY;

  if (!isHorizontalSwipe) {
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
      isHorizontalSwipe = true;
    } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      cleanUpSwipeStyles(swipeActiveSec, swipePrevSec, swipeNextSec);
      resetSwipeGlobals();
      return;
    }
  }

  if (isHorizontalSwipe) {
    if (e.cancelable) e.preventDefault();

    touchCurrentX = dx;
    var w = window.innerWidth;

    // Rubber-band effect at limits
    if ((swipeCurrentIdx === 0 && dx > 0) || (swipeCurrentIdx === swipeCategories.length - 1 && dx < 0)) {
      dx = dx * 0.3;
    }

    swipeActiveSec.style.transform = 'translateX(' + dx + 'px)';
    if (swipePrevSec) swipePrevSec.style.transform = 'translateX(' + (dx - w) + 'px)';
    if (swipeNextSec) swipeNextSec.style.transform = 'translateX(' + (dx + w) + 'px)';

    if (swipeNavWrap) {
      var percentage = Math.abs(dx) / w;
      if (percentage > 1) percentage = 1;
      var scrollTrg = swipeCurrentBtnTarget;
      if (dx < 0 && swipeNextSec) {
        scrollTrg = swipeCurrentBtnTarget + percentage * (swipeNextBtnTarget - swipeCurrentBtnTarget);
      } else if (dx > 0 && swipePrevSec) {
        scrollTrg = swipeCurrentBtnTarget + percentage * (swipePrevBtnTarget - swipeCurrentBtnTarget);
      }
      swipeNavWrap.scrollLeft = scrollTrg;
    }
  }
}, { passive: false });

document.addEventListener('touchend', function (e) {
  if (!swipeActiveSec || !isHorizontalSwipe) {
    cleanUpSwipeStyles(swipeActiveSec, swipePrevSec, swipeNextSec);
    resetSwipeGlobals();
    return;
  }

  isSwipeLocked = true;

  var dx = touchCurrentX;
  var absDx = Math.abs(dx);
  var currentMode = localStorage.getItem('saloon_mode') || 'food';
  var threshold = Math.min(window.innerWidth * 0.25, 90);

  var transitionStr = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  swipeActiveSec.style.transition = transitionStr;
  if (swipePrevSec) swipePrevSec.style.transition = transitionStr;
  if (swipeNextSec) swipeNextSec.style.transition = transitionStr;

  if (absDx > threshold) {
    var isNext = dx < 0;
    var nextIdx = swipeCurrentIdx + (isNext ? 1 : -1);

    if (nextIdx >= 0 && nextIdx < swipeCategories.length) {
      var nextCat = swipeCategories[nextIdx];
      var btnClass = currentMode === 'food' ? '.nav-btn-food' : '.nav-btn-drinks';
      var catBtn = document.querySelector(btnClass + '[onclick*="' + nextCat + '"]');

      if (catBtn) {
        // Complete the drag animation natively in JS
        swipeActiveSec.style.transform = isNext ? 'translateX(-100%)' : 'translateX(100%)';
        var incomingSec = isNext ? swipeNextSec : swipePrevSec;
        if (incomingSec) incomingSec.style.transform = 'translateX(0)';

        var tA = swipeActiveSec, tP = swipePrevSec, tN = swipeNextSec;
        setTimeout(function () {
          if (tA) tA.style.display = 'none'; // Prevent flicker before stripping inline transform
          cleanUpSwipeStyles(tA, tP, tN);
          showCategory(nextCat, catBtn, currentMode, 'swipe-done');
          catBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          setTimeout(function () { isSwipeLocked = false; }, 50);
        }, 300);

        resetSwipeGlobals();
        return;
      }
    }
  }

  // Snap back (revert)
  swipeActiveSec.style.transform = 'translateX(0)';
  if (swipePrevSec) swipePrevSec.style.transform = 'translateX(-100%)';
  if (swipeNextSec) swipeNextSec.style.transform = 'translateX(100%)';

  if (swipeNavWrap) {
    swipeNavWrap.scrollTo({ left: swipeCurrentBtnTarget, behavior: 'smooth' });
  }

  var tA = swipeActiveSec, tP = swipePrevSec, tN = swipeNextSec;
  setTimeout(function () {
    cleanUpSwipeStyles(tA, tP, tN);
    isSwipeLocked = false;
  }, 300);

  resetSwipeGlobals();
}, { passive: true });

function initWinterSnow() {
  var layer = document.getElementById('winter-snow-layer');
  var btn = document.getElementById('snow-toggle');
  if (!layer) return;

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saved = localStorage.getItem('saloon_snow');
  var isEnabled = saved !== null ? saved === 'on' : !prefersReduced;

  if (!isEnabled) {
    document.body.classList.add('snow-off');
    if (btn) btn.classList.remove('active');
  } else {
    document.body.classList.remove('snow-off');
    if (btn) btn.classList.add('active');
  }

  if (layer.children.length > 0) return;

  var flakeCount = 16;
  for (var i = 0; i < flakeCount; i++) {
    var flake = document.createElement('span');
    var isDot = i % 2 === 1;
    flake.className = isDot ? 'winter-flake flake-dot' : 'winter-flake';

    var leftPct = ((i * 100 / flakeCount) + (Math.sin(i * 3.1) * 3 + 3)).toFixed(1);
    var fallDur = (11 + (i % 5) * 2.1).toFixed(1) + 's';
    var fallDelay = (-((i * 1.9) % 15)).toFixed(1) + 's';
    var swayX = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 6)) + 'px';
    var opacity = (0.20 + (i % 4) * 0.03).toFixed(2);

    flake.style.left = leftPct + '%';
    flake.style.setProperty('--fall-dur', fallDur);
    flake.style.setProperty('--fall-delay', fallDelay);
    flake.style.setProperty('--sway-x', swayX);
    flake.style.setProperty('--flake-op', opacity);

    if (isDot) {
      var dotSize = (3 + (i % 3) * 1.4).toFixed(1) + 'px';
      flake.style.width = dotSize;
      flake.style.height = dotSize;
    } else {
      flake.textContent = '❄';
      flake.style.fontSize = (9 + (i % 3) * 2) + 'px';
    }

    layer.appendChild(flake);
  }
}

function toggleSnow() {
  vibrate();
  var isOff = document.body.classList.toggle('snow-off');
  var btn = document.getElementById('snow-toggle');
  if (btn) btn.classList.toggle('active', !isOff);
  localStorage.setItem('saloon_snow', isOff ? 'off' : 'on');
}

function lockLeafPosition() {
  // Kept for backwards compatibility; palm leaves replaced by winter frost glow frame
}

function startBannerRotation() {
  var slides = document.querySelectorAll('.announce-slide');
  if (slides.length === 0) return;
  var current = 0;
  setInterval(function () {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 4000);
}

window.onload = function () {
  detectAndApplyTheme();
  var savedLang = localStorage.getItem('preferred_lang');
  if (!savedLang) {
    var browserLang = navigator.language || navigator.userLanguage || 'el';
    browserLang = browserLang.toLowerCase();
    if (browserLang.startsWith('el')) {
      savedLang = 'el';
    } else if (browserLang.startsWith('de')) {
      savedLang = 'de';
    } else if (browserLang.startsWith('fr')) {
      savedLang = 'fr';
    } else if (browserLang.startsWith('it')) {
      savedLang = 'it';
    } else {
      savedLang = 'en';
    }
    localStorage.setItem('preferred_lang', savedLang);
  }

  document.body.setAttribute('data-lang', savedLang);

  var searchInput = document.getElementById('searchInput');
  if (searchInput) {
    if (savedLang === 'el') {
      searchInput.placeholder = 'Αναζήτηση μενού...';
    } else if (savedLang === 'de') {
      searchInput.placeholder = 'Menü durchsuchen...';
    } else if (savedLang === 'fr') {
      searchInput.placeholder = 'Rechercher...';
    } else if (savedLang === 'it') {
      searchInput.placeholder = 'Cerca...';
    } else {
      searchInput.placeholder = 'Search menu...';
    }
  }

  initSplash();
  initWinterSnow();
  initFoodJumpBar();

  var chefContent = document.querySelector('.chef-modal-content');
  if (chefContent) {
    var chefStartY = 0;
    var chefCurrentY = 0;
    chefContent.addEventListener('touchstart', function (e) {
      chefStartY = e.touches[0].clientY;
      chefContent.style.transition = 'none';
    }, { passive: true });
    chefContent.addEventListener('touchmove', function (e) {
      var y = e.touches[0].clientY;
      var dy = y - chefStartY;
      if (dy > 0) {
        chefCurrentY = dy;
        chefContent.style.transform = 'translateY(' + dy + 'px) translateZ(0)';
      }
    }, { passive: false });
    chefContent.addEventListener('touchend', function (e) {
      chefContent.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
      if (chefCurrentY > 150) {
        if (typeof closeChefModal === 'function') closeChefModal();
      } else {
        chefContent.style.transform = 'translateY(0) translateZ(0)';
      }
      chefCurrentY = 0;
    });
  }
  startBannerRotation();

  var savedMode = localStorage.getItem('saloon_mode') || 'food';
  var savedCat = localStorage.getItem('saloon_category') || 's0';
  if (savedCat === 'd1') savedCat = 's0';

  var modeBtns = document.querySelectorAll('.mode-btn');
  modeBtns.forEach(function (b) { b.classList.remove('active'); });
  var modeBtnSelector = savedMode === 'drinks' ? '.mode-btn:nth-child(2)' : '.mode-btn:nth-child(1)';
  var activeModeBtn = document.querySelector(modeBtnSelector);
  if (activeModeBtn) activeModeBtn.classList.add('active');

  var navFood = document.getElementById('nav-food');
  var secFood = document.getElementById('food-sections');
  var navDrinks = document.getElementById('nav-drinks');
  var secDrinks = document.getElementById('drinks-sections');
  var s0 = document.getElementById('s0');

  if (savedMode === 'drinks') {
    navFood.classList.add('hidden');
    secFood.style.display = 'none';
    navDrinks.classList.remove('hidden');
    secDrinks.style.display = 'block';
    if (s0) secDrinks.insertBefore(s0, secDrinks.firstChild);
  } else {
    navDrinks.classList.add('hidden');
    secDrinks.style.display = 'none';
    navFood.classList.remove('hidden');
    secFood.style.display = 'block';
    if (s0) secFood.insertBefore(s0, secFood.firstChild);
  }

  var catBtn = document.querySelector(`[onclick*="'${savedCat}'"]`);
  if (catBtn) {
    showCategory(savedCat, catBtn, savedMode);
  }

  // Back to Top visibility on scroll
  window.addEventListener('scroll', function () {
    var btt = document.getElementById('backToTop');
    if (btt) {
      if (window.scrollY > 500) {
        btt.classList.add('visible');
      } else {
        btt.classList.remove('visible');
      }
    }
  });
};

/* =========================================
   AMBIENT SOUND TOGGLE
========================================= */
function toggleAmbientSound() {
  const waves = document.getElementById('ambient-waves');
  const music = document.getElementById('ambient-music');
  const btn = document.getElementById('ambient-toggle');

  if (!waves || !music || !btn) return;

  if (waves.paused) {
    // Set relative volumes (Waves slightly louder for immersion)
    waves.volume = 0.6;
    music.volume = 0.4;

    // Play both together
    Promise.all([waves.play(), music.play()]).then(() => {
      btn.classList.add('playing');
    }).catch(err => {
      console.log('Audio playback failed', err);
    });
  } else {
    waves.pause();
    music.pause();
    btn.classList.remove('playing');
  }
}

/* =========================================
   COCKTAIL QUIZ LOGIC
========================================= */
const quizQuestions = [
  {
    en: "What taste are you in the mood for?",
    el: "Για τι είδους γεύση έχετε όρεξη;",
    de: "Worauf haben Sie Geschmack?",
    fr: "De quelle saveur avez-vous envie ?",
    it: "Che tipo di gusto hai voglia di provare?",
    options: [
      { id: "sweet", en: "Sweet", el: "Γλυκιά", de: "Süß", fr: "Sucré", it: "Dolce" },
      { id: "sour", en: "Sour & citrusy", el: "Ξινή & κιτρώδης", de: "Sauer & zitrisch", fr: "Acide & acidulé", it: "Aspro e agrumato" },
      { id: "bitter", en: "Bitter & dry", el: "Πικρή & ξηρή", de: "Bitter & trocken", fr: "Amer & sec", it: "Amaro e secco" }
    ]
  },
  {
    en: "How strong do you want it?",
    el: "Πόσο δυνατό το θέλετε;",
    de: "Wie stark soll es sein?",
    fr: "Quelle intensité préférez-vous ?",
    it: "Quanto lo desideri forte?",
    options: [
      { id: "light", en: "Light & refreshing", el: "Ελαφρύ & δροσιστικό", de: "Leicht & erfrischend", fr: "Léger & rafraîchissant", it: "Leggero e rinfrescante" },
      { id: "medium", en: "Medium", el: "Μέτριο", de: "Mittel", fr: "Moyen", it: "Medio" },
      { id: "strong", en: "Strong & bold", el: "Δυνατό & έντονο", de: "Stark & charaktervoll", fr: "Fort & corsé", it: "Forte e intenso" }
    ]
  },
  {
    en: "Any spirit you prefer to avoid?",
    el: "Ποιο ποτό προτιμάτε να αποφύγετε;",
    de: "Gibt es eine Spirituose, die Sie vermeiden möchten?",
    fr: "Un alcool que vous préférez éviter ?",
    it: "C'è qualche superalcolico che preferisci evitare?",
    options: [
      { id: "vodka", en: "Vodka", el: "Βότκα", de: "Wodka", fr: "Vodka", it: "Vodka" },
      { id: "rum", en: "Rum", el: "Ρούμι", de: "Rum", fr: "Rhum", it: "Rum" },
      { id: "gin", en: "Gin", el: "Τζιν", de: "Gin", fr: "Gin", it: "Gin" },
      { id: "tequila", en: "Tequila", el: "Τεκίλα", de: "Tequila", fr: "Tequila", it: "Tequila" },
      { id: "none", en: "None", el: "Κανένα", de: "Keine", fr: "Aucun", it: "Nessuno" }
    ]
  }
];

const cocktailsList = [
  { id: 'behind_her_eyes', name: 'Behind Her Eyes', taste: ['sweet'], strength: ['strong', 'medium'], spirit: ['rum'], tagEn: 'Sweet & Tropical', tagEl: 'Γλυκό & Τροπικό', tagDe: 'Süß & Tropisch', tagFr: 'Doux & Tropical', tagIt: 'Dolce e tropicale', price: '12.00', ingredientsEn: 'Black Rum • Lime • Pineapple Juice • Passion Fruit Puree • Orgeat Syrup • Angostura Bitters', ingredientsEl: 'Μαύρο Ρούμι • Λάιμ • Χυμός Ανανά • Πουρές Φρούτων Πάθους • Σιρόπι Πικραμύγδαλο • Angostura Bitters', ingredientsDe: 'Schwarzer Rum • Limette • Ananassaft • Passionsfruchtpüree • Mandelsirup • Angostura Bitter', ingredientsFr: 'Rhum brun • Lime • Jus d\'ananas • Purée de fruits de la passion • Sirop d\'orgeat • Angostura Bitters', ingredientsIt: 'Rum scuro • Lime • Succo d\'ananas • Purea di frutto della passione • Sciroppo d\'orzata • Angostura Bitters' },
  { id: 'truth_or_dare', name: 'Truth or Dare', taste: ['bitter', 'sour', 'both'], strength: ['light', 'medium'], spirit: ['tequila'], tagEn: 'Bittersweet & Citrusy', tagEl: 'Γλυκόπικρο & Κιτρώδες', tagDe: 'Bittersüß & Zitrusartig', tagFr: 'Doux-amer & Acidulé', tagIt: 'Dolceamaro e agrumato', price: '10.00', ingredientsEn: 'Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Pink Grapefruit Soda', ingredientsEl: 'Τεκίλα Λευκή • Aperol • Αγαύη • Λάιμ • Grapefruit Bitters • Ροζ Σόδα Grapefruit', ingredientsDe: 'Tequila Blanco • Aperol • Agavendicksaft • Limette • Grapefruit Bitter • Pink Grapefruit Soda', ingredientsFr: 'Tequila Blanco • Aperol • Agave • Lime • Bitters de pamplemousse • Soda au pamplemousse rose', ingredientsIt: 'Tequila Blanco • Aperol • Agave • Lime • Grapefruit Bitters • Soda al pompelmo rosa' },
  { id: 'white_ohara', name: "White O'Hara", taste: ['sweet', 'both'], strength: ['light'], spirit: ['gin'], tagEn: 'Floral & Light', tagEl: 'Ανθικό & Ελαφρύ', tagDe: 'Blumig & Leicht', tagFr: 'Floral & Léger', tagIt: 'Floreale e leggero', price: '10.00', ingredientsEn: 'Gin • Lime • Rose • Mandarin • Bergamot Bitters', ingredientsEl: 'Τζιν • Λάιμ • Τριαντάφυλλο • Μανταρίνι • Bitters Περγαμόντο', ingredientsDe: 'Gin • Limette • Rose • Mandarine • Bergamotte Bitter', ingredientsFr: 'Gin • Lime • Rose • Mandarine • Bitters de bergamote', ingredientsIt: 'Gin • Lime • Rosa • Mandarino • Bergamot Bitters' },
  { id: 'netflix_n_chill', name: "Netflix N' Chill", taste: ['sweet'], strength: ['medium', 'strong'], spirit: ['vodka'], tagEn: 'Sweet & Creamy', tagEl: 'Γλυκό & Κρεμώδες', tagDe: 'Süß & Cremig', tagFr: 'Doux & Crémeux', tagIt: 'Dolce e cremoso', price: '11.00', ingredientsEn: 'Vodka • Salted Caramel • Popcorn • Pineapple', ingredientsEl: 'Βότκα • Αλατισμένη Καραμέλα • Ποπκόρν • Ανανάς', ingredientsDe: 'Wodka • Salziges Karamell • Popcorn • Ananas', ingredientsFr: 'Vodka • Caramel salé • Popcorn • Ananas', ingredientsIt: 'Vodka • Caramello salato • Popcorn • Ananas' },
  { id: 'new_zealand', name: 'New Zealand', taste: ['both', 'sour'], strength: ['medium'], spirit: ['gin'], tagEn: 'Fresh & Botanical', tagEl: 'Δροσερό & Βοτανικό', tagDe: 'Frisch & Kräuterig', tagFr: 'Frais & Herbacé', tagIt: 'Fresco e botanico', price: '11.00', ingredientsEn: 'Gin • Kiwi • Cucumber • Lavender • Lime • Egg White • Celery Bitters', ingredientsEl: 'Τζιν • Ακτινίδιο • Αγγούρι • Λεβάντα • Λάιμ • Ασπράδι Αυγού • Bitters Σέλινο', ingredientsDe: 'Gin • Kiwi • Gurke • Lavendel • Limette • Eiweiß • Sellerie Bitter', ingredientsFr: 'Gin • Kiwi • Concombre • Lavande • Lime • Blanc d\'œuf • Bitters de céleri', ingredientsIt: 'Gin • Kiwi • Cetriolo • Lavanda • Lime • Albume • Celery Bitters' },
  { id: 'light_it_up', name: 'Light It Up', taste: ['sweet', 'both'], strength: ['strong'], spirit: ['whiskey'], tagEn: 'Rich & Smoky', tagEl: 'Πλούσιο & Καπνιστό', tagDe: 'Kräftig & Rauchig', tagFr: 'Riche & Fumé', tagIt: 'Ricco e affumicato', price: '11.00', ingredientsEn: 'Bourbon Whiskey • Fresh Peach • Tia Maria • Vanilla Syrup', ingredientsEl: 'Ουίσκι Bourbon • Φρέσκο Ροδάκινο • Tia Maria • Σιρόπι Βανίλια', ingredientsDe: 'Bourbon Whiskey • Frischer Pfirsich • Tia Maria • Vanillesirup', ingredientsFr: 'Bourbon Whiskey • Pêche fraîche • Tia Maria • Sirop de vanille', ingredientsIt: 'Bourbon Whiskey • Pesca fresca • Tia Maria • Sciroppo di vaniglia' },
  { id: 'feels_like_summer', name: 'Feels Like Summer', taste: ['sweet'], strength: ['light', 'medium'], spirit: ['gin'], tagEn: 'Light & Fruity', tagEl: 'Ελαφρύ & Φρουτώδες', tagDe: 'Leicht & Fruchtig', tagFr: 'Léger & Fruité', tagIt: 'Leggero e fruttato', price: '11.00', ingredientsEn: 'Gin • Watermelon • Lime • Agave • Honey', ingredientsEl: 'Τζιν • Καρπούζι • Λάιμ • Αγαύη • Μέλι', ingredientsDe: 'Gin • Wassermelone • Limette • Agavendicksaft • Honig', ingredientsFr: 'Gin • Pastèque • Lime • Agave • Miel', ingredientsIt: 'Gin • Anguria • Lime • Agave • Miele' },
  { id: '50_shades_of_green', name: '50 Shades of Green', taste: ['both', 'bitter'], strength: ['light', 'medium'], spirit: ['any', 'vodka', 'rum', 'gin', 'tequila', 'whiskey'], tagEn: 'Fresh & Balanced', tagEl: 'Δροσερό & Ισορροπημένο', tagDe: 'Frisch & Ausgewogen', tagFr: 'Frais & Équilibré', tagIt: 'Fresco e bilanciato', price: '10.00', ingredientsEn: 'Midori • Aperol • Lime • Sugar • Orange Bitters', ingredientsEl: 'Midori • Aperol • Λάιμ • Ζάχαρη • Bitters Πορτοκάλι', ingredientsDe: 'Midori • Aperol • Limette • Zucker • Orangen Bitter', ingredientsFr: 'Midori • Aperol • Lime • Sucre • Bitters d\'orange', ingredientsIt: 'Midori • Aperol • Lime • Zucchero • Orange Bitters' },
  { id: 'bite_my_cookie', name: 'Bite My Cookie', taste: ['sweet'], strength: ['strong', 'medium'], spirit: ['rum'], tagEn: 'Sweet & Dessert', tagEl: 'Γλυκό & Επιδόρπιο', tagDe: 'Süß & Dessertartig', tagFr: 'Doux & Gourmand', tagIt: 'Dolce e dessert', price: '12.00', ingredientsEn: 'Dark Rum • Tia Maria • Salted Caramel • Choco Cookie • Espresso • Choco Bitters', ingredientsEl: 'Μαύρο Ρούμι • Tia Maria • Αλατισμένη Καραμέλα • Μπισκότο Σοκολάτας • Espresso • Bitters Σοκολάτας', ingredientsDe: 'Dunkler Rum • Tia Maria • Salziges Karamell • Schokokeks • Espresso • Schoko Bitter', ingredientsFr: 'Rhum brun • Tia Maria • Caramel salé • Cookie au chocolat • Espresso • Bitters de chocolat', ingredientsIt: 'Rum scuro • Tia Maria • Caramello salato • Biscotto al cioccolato • Espresso • Choco Bitters' },
  { id: 'teddy_bear', name: 'Teddy Bear', taste: ['sweet'], strength: ['light', 'medium'], spirit: ['vodka'], tagEn: 'Sweet & Velvety', tagEl: 'Γλυκό & Βελούδινο', tagDe: 'Süß & Samtig', tagFr: 'Doux & Velouté', tagIt: 'Dolce e vellutato', price: '11.00', ingredientsEn: 'Vodka • Chambord • Lime • Cranberry • Bubblegum • Egg White', ingredientsEl: 'Βότκα • Chambord • Λάιμ • Cranberry • Τσιχλόφουσκα • Ασπράδι Αυγού', ingredientsDe: 'Wodka • Chambord • Limette • Cranberry • Kaugummi • Eiweiß', ingredientsFr: 'Vodka • Chambord • Lime • Canneberge • Bubblegum • Blanc d\'œuf', ingredientsIt: 'Vodka • Chambord • Lime • Mirtillo rosso • Bubblegum • Albume' },
  { id: 'mastiha_ri', name: 'Mastiha-Ri', taste: ['sweet', 'both'], strength: ['medium'], spirit: ['vodka'], tagEn: 'Aromatic & Fresh', tagEl: 'Αρωματικό & Δροσερό', tagDe: 'Aromatisch & Frisch', tagFr: 'Aromatique & Frais', tagIt: 'Aromatico e fresco', price: '11.00', ingredientsEn: 'Vodka • Masticha • Lime • Coconut • Falernum • Mint', ingredientsEl: 'Βότκα • Μαστίχα • Λάιμ • Καρύδα • Falernum • Δυόσμος', ingredientsDe: 'Wodka • Mastiha • Limette • Kokosnuss • Falernum • Minze', ingredientsFr: 'Vodka • Mastiha • Lime • Noix de coco • Falernum • Menthe', ingredientsIt: 'Vodka • Mastiha • Lime • Cocco • Falernum • Menta' },
  { id: 'spicy_gentleman', name: 'Spicy Gentleman', taste: ['both', 'sour'], strength: ['medium', 'strong'], spirit: ['tequila'], tagEn: 'Spicy & Exotic', tagEl: 'Πικάντικο & Εξωτικό', tagDe: 'Pikant & Exotisch', tagFr: 'Épicé & Exotique', tagIt: 'Speziato ed esotico', price: '11.00', ingredientsEn: 'Tequila Blanco • Lime • Italicus • Pineapple • Passion Fruit • Chili • Tabasco', ingredientsEl: 'Τεκίλα Λευκή • Λάιμ • Italicus • Ανανάς • Φρούτα του Πάθους • Τσίλι • Tabasco', ingredientsDe: 'Tequila Blanco • Limette • Italicus • Ananas • Passionsfrucht • Chili • Tabasco', ingredientsFr: 'Tequila Blanco • Lime • Italicus • Ananas • Fruits de la passion • Piment • Tabasco', ingredientsIt: 'Tequila Blanco • Lime • Italicus • Ananas • Frutto della passione • Peperoncino • Tabasco' }
];

let currentQuizStep = 0;
let quizAnswers = {};

function openQuizModal() {
  currentQuizStep = 0;
  quizAnswers = {};

  // Show dots initially
  const progressContainer = document.getElementById('quiz-progress');
  if (progressContainer) progressContainer.style.display = 'flex';

  updateProgressDots();
  renderQuizStep();
  document.getElementById('quiz-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeQuizModal() {
  document.getElementById('quiz-modal').classList.remove('active');
  document.body.style.overflow = '';
}

function updateProgressDots() {
  for (let i = 0; i < 3; i++) {
    const dot = document.getElementById(`quiz-dot-${i}`);
    if (dot) {
      if (i < currentQuizStep) {
        dot.style.background = 'var(--accent)';
        dot.style.opacity = '1';
      } else if (i === currentQuizStep) {
        dot.style.background = 'var(--br)';
        dot.style.opacity = '1';
      } else {
        dot.style.background = 'var(--muted)';
        dot.style.opacity = '0.5';
      }
    }
  }
}

function renderQuizStep() {
  const container = document.getElementById('quiz-step-container');
  const lang = document.body.getAttribute('data-lang') || 'el';
  container.innerHTML = '';

  if (currentQuizStep < quizQuestions.length) {
    const q = quizQuestions[currentQuizStep];
    const questionText = q[lang] || q.el || q.en;

    let html = `<div class="quiz-step active" style="animation: fadeInStep 0.3s ease forwards;">
                  <div class="quiz-question">${questionText}</div>
                  <div class="quiz-options">`;

    q.options.forEach(opt => {
      const optText = opt[lang] || opt.el || opt.en;
      // Added data-id to highlight the chosen option
      html += `<div class="quiz-option" data-id="${opt.id}" onclick="selectQuizOption('${opt.id}', this)">${optText}</div>`;
    });

    html += `</div></div>`;
    container.innerHTML = html;
  } else {
    // Hide dots for results
    const progressContainer = document.getElementById('quiz-progress');
    if (progressContainer) progressContainer.style.display = 'none';

    // Show loading
    let loadingText = 'Ετοιμάζουμε το αποτέλεσμα...';
    if (lang === 'en') loadingText = 'Shaking your cocktail...';
    else if (lang === 'de') loadingText = 'Ihr Cocktail wird geschüttelt...';
    else if (lang === 'fr') loadingText = 'Votre cocktail est en cours de préparation...';
    else if (lang === 'it') loadingText = 'Il tuo cocktail è in preparazione...';

    container.innerHTML = `
      <div class="quiz-loading" style="animation: fadeInStep 0.3s ease forwards;">
        <i class="fa-solid fa-cocktail quiz-loading-icon"></i>
        <div style="font-weight:600; color:var(--dark); margin-top: 15px;">${loadingText}</div>
      </div>
    `;

    setTimeout(showQuizResult, 1200);
  }
}

function selectQuizOption(value, el) {
  vibrate();
  // Highlight selection temporarily
  el.style.background = 'var(--accent)';
  el.style.color = '#fff';
  el.style.borderColor = 'var(--accent)';

  quizAnswers[`step${currentQuizStep}`] = value;

  setTimeout(() => {
    currentQuizStep++;
    updateProgressDots();
    renderQuizStep();
  }, 200);
}

function showQuizResult() {
  const lang = document.body.getAttribute('data-lang') || 'el';
  const container = document.getElementById('quiz-step-container');

  const selectedTaste = quizAnswers.step0;
  const selectedStrength = quizAnswers.step1;
  const avoidedSpirit = quizAnswers.step2;

  // Filter out avoided spirit
  let filteredCocktails = cocktailsList;
  if (avoidedSpirit && avoidedSpirit !== 'none') {
    filteredCocktails = cocktailsList.filter(cocktail => !cocktail.spirit.includes(avoidedSpirit));
  }

  // Scoring logic
  filteredCocktails.forEach(cocktail => {
    let score = 0;
    if (cocktail.taste.includes(selectedTaste)) score += 3;
    if (cocktail.strength.includes(selectedStrength)) score += 2;
    cocktail._score = score;
  });

  // Sort by score descending
  filteredCocktails.sort((a, b) => b._score - a._score);

  // Get Top 3
  const topMatches = filteredCocktails.slice(0, 3);

  let headerText = 'Τα Κορυφαία για Εσάς';
  if (lang === 'en') headerText = 'Your Top Matches';
  else if (lang === 'de') headerText = 'Ihre Top-Treffer';
  else if (lang === 'fr') headerText = 'Vos cocktails idéaux';
  else if (lang === 'it') headerText = 'I tuoi cocktail ideali';

  let btnText = 'Επανεκκίνηση';
  if (lang === 'en') btnText = 'Start Over';
  else if (lang === 'de') btnText = 'Neu starten';
  else if (lang === 'fr') btnText = 'Recommencer';
  else if (lang === 'it') btnText = 'Ricomincia';

  let html = `<div style="animation: fadeInStep 0.5s ease forwards;">
    <div style="font-size: 16px; color: var(--muted); margin-bottom: 15px; text-align: center;">
      ${headerText}
    </div>
    <div style="display: flex; flex-direction: column; gap: 15px;">`;

  topMatches.forEach((match, index) => {
    const langSuffix = lang.charAt(0).toUpperCase() + lang.slice(1);
    const tagName = match[`tag${langSuffix}`] || match.tagEl || match.tagEn;
    const ingredients = match[`ingredients${langSuffix}`] || match.ingredientsEl || match.ingredientsEn;

    html += `
      <div style="border: 1px solid rgba(212, 169, 106, 0.3); border-radius: 12px; padding: 15px; background: rgba(255, 255, 255, 0.5); box-shadow: 0 4px 10px rgba(0,0,0,0.03); position: relative; overflow: hidden;">
        ${index === 0 ? `<div style="position: absolute; top: 12px; right: 12px; background: var(--accent); color: white; padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; letter-spacing: 1px;">#1 MATCH</div>` : ''}
        <div style="font-size: 10px; font-weight: 700; color: var(--br); letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 4px;">${tagName}</div>
        <div style="font-family: 'Literata', serif; font-size: 18px; font-weight: 700; color: var(--dark); margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
          ${match.name}
          <span style="font-family: 'Jost', sans-serif; font-size: 16px; color: var(--accent);">€${match.price}</span>
        </div>
        <div style="font-size: 12.5px; color: var(--muted); line-height: 1.4;">${ingredients}</div>
      </div>
    `;
  });

  html += `</div>
    <button onclick="openQuizModal()" style="display:block; width:100%; margin-top:20px; padding:12px; background: transparent; border: 1.5px solid var(--accent); border-radius: 25px; color:var(--accent); font-weight:600; font-size:15px; cursor:pointer; text-transform: uppercase; letter-spacing: 1px;">
      ${btnText}
    </button>
  </div>`;

  container.innerHTML = html;
}

/* =========================================
   WINTER NAVIGATION & DRINK FINDER (OPTION A & B)
========================================= */
function jumpToFoodCategory(targetId) {
  vibrate();
  var foodBtn = document.querySelector('.mode-btn:nth-child(1)');
  if (foodBtn) switchMode('food', foodBtn);
  var menuTab = document.querySelector('.nav-btn-food[onclick*="s_temp"]');
  if (menuTab) showCategory('s_temp', menuTab, 'food');

  setTimeout(function () {
    updateFoodStickyOffset();
    var el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 120);
}

function jumpToSectionPill(targetId, pillEl) {
  vibrate();
  updateFoodStickyOffset();
  var pills = document.querySelectorAll('.food-jump-pill');
  pills.forEach(function (p) { p.classList.remove('active'); });
  if (pillEl) {
    pillEl.classList.add('active');
    pillEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
  var target = document.getElementById(targetId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateFoodStickyOffset() {
  var navFood = document.getElementById('nav-food');
  if (navFood && navFood.offsetHeight > 0) {
    document.documentElement.style.setProperty('--nav-h', navFood.offsetHeight + 'px');
  }
}

function initFoodJumpBar() {
  updateFoodStickyOffset();
  window.addEventListener('resize', updateFoodStickyOffset);

  var catIds = ['cat-appetizers', 'cat-salads', 'cat-pasta', 'cat-pizzas', 'cat-mains', 'cat-psomakia', 'cat-burgers', 'cat-desserts'];
  var ticking = false;

  window.addEventListener('scroll', function () {
    var sTemp = document.getElementById('s_temp');
    if (!sTemp || !sTemp.classList.contains('active')) return;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var navFood = document.getElementById('nav-food');
      var jumpBar = document.getElementById('foodJumpBar');
      var offset = (navFood ? navFood.offsetHeight : 54) + (jumpBar ? jumpBar.offsetHeight : 52) + 24;

      var activeId = catIds[0];
      for (var i = 0; i < catIds.length; i++) {
        var el = document.getElementById(catIds[i]);
        if (el) {
          var top = el.getBoundingClientRect().top;
          if (top <= offset) {
            activeId = catIds[i];
          }
        }
      }

      var pills = document.querySelectorAll('.food-jump-pill');
      pills.forEach(function (p) {
        var isMatch = p.getAttribute('data-cat') === activeId;
        if (isMatch && !p.classList.contains('active')) {
          p.classList.add('active');
          if (jumpBar) {
            var left = p.offsetLeft - (jumpBar.clientWidth / 2) + (p.offsetWidth / 2);
            jumpBar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
          }
        } else if (!isMatch) {
          p.classList.remove('active');
        }
      });
      ticking = false;
    });
  }, { passive: true });
}

function jumpToDrinkCategory(catId) {
  vibrate();
  closeWinterQuiz();
  var drinksBtn = document.querySelector('.mode-btn:nth-child(2)');
  if (drinksBtn) switchMode('drinks', drinksBtn);
  var tabBtn = document.querySelector(`.nav-btn-drinks[onclick*="'${catId}'"]`);
  if (tabBtn) showCategory(catId, tabBtn, 'drinks');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const winterQuizQuestions = [
  {
    el: "Τι διάθεση έχετε σήμερα;",
    en: "What kind of vibe are you in the mood for?",
    de: "Worauf haben Sie heute Lust?",
    fr: "De quoi avez-vous envie aujourd'hui ?",
    it: "Che atmosfera preferisci oggi?",
    options: [
      { id: "wine", el: "Εκλεκτό κρασί για την παρέα", en: "Fine Greek wine", de: "Erlesener griechischer Wein", fr: "Un bon vin grec", it: "Vino greco selezionato" },
      { id: "warm", el: "Ζεστό & βελούδινο ρόφημα καφέ", en: "Warm & cozy coffee", de: "Warmer & gemütlicher Kaffee", fr: "Un café chaud et réconfortant", it: "Un caffè caldo e avvolgente" },
      { id: "sparkling", el: "Αφρώδες ή πιο γλυκό ποτήρι", en: "Sparkling or semi-sweet", de: "Prickelnd oder lieblich", fr: "Pétillant ou doux", it: "Frizzante o amabile" }
    ]
  },
  {
    el: "Τι γευστικό προφίλ προτιμάτε;",
    en: "Which flavor profile sounds best?",
    de: "Welches Geschmacksprofil gefällt Ihnen?",
    fr: "Quel profil de saveur préférez-vous ?",
    it: "Quale profilo di gusto preferisci?",
    options: [
      { id: "rich", el: "Πλούσιο & έντονο", en: "Rich & full-bodied", de: "Kräftig & vollmundig", fr: "Riche & corsé", it: "Ricco e corposo" },
      { id: "crisp", el: "Αρωματικό & ισορροπημένο", en: "Aromatic & balanced", de: "Aromatisch & ausgewogen", fr: "Aromatique & équilibré", it: "Aromatico ed equilibrato" },
      { id: "sweet", el: "Γλυκό & απαλό", en: "Sweet & velvety", de: "Süß & samtig", fr: "Doux & velouté", it: "Dolce e vellutato" }
    ]
  },
  {
    el: "Με τι θα το συνδυάσετε;",
    en: "What are you pairing it with?",
    de: "Womit möchten Sie es kombinieren?",
    fr: "Avec quoi l'accompagnez-vous ?",
    it: "Con cosa lo abbini?",
    options: [
      { id: "grill", el: "Κρεατικά σχάρας & Burgers", en: "Grill dishes & Burgers", de: "Grillgerichte & Burger", fr: "Grillades & Burgers", it: "Grigliate & Burger" },
      { id: "pasta", el: "Ζυμαρικά, πίτσα ή σαλάτα", en: "Pasta, pizza or salad", de: "Pasta, Pizza oder Salat", fr: "Pâtes, pizza ou salade", it: "Pasta, pizza o insalata" },
      { id: "dessert", el: "Μόνο του ή με γλυκό", en: "On its own or with dessert", de: "Pur oder zum Dessert", fr: "Seul ou avec un dessert", it: "Da solo o con un dolce" }
    ]
  }
];

const winterDrinkCatalog = [
  {
    catId: 'd2',
    name: 'Κτήμα Γεροβασιλείου · Ερυθρός',
    nameEn: 'Gerovassiliou Estate · Red',
    nameDe: 'Weingut Gerovassiliou · Rot',
    nameFr: 'Domaine Gerovassiliou · Rouge',
    nameIt: 'Tenuta Gerovassiliou · Rosso',
    vibe: ['wine'],
    profile: ['rich'],
    pairing: ['grill', 'pasta'],
    tagEl: 'Syrah · Merlot · Λημνιό',
    tagEn: 'Syrah · Merlot · Limnio',
    tagDe: 'Syrah · Merlot · Limnio',
    tagFr: 'Syrah · Merlot · Limnio',
    tagIt: 'Syrah · Merlot · Limnio',
    price: '33.00',
    descEl: 'Βελούδινο ερυθρό από την Επανομή — ιδανικό με Tomahawk, μπιφτέκια σχάρας & Truffle Burger.',
    descEn: 'Velvety red from Epanomi — ideal with Tomahawk steak, grilled patties & Truffle Burger.',
    descDe: 'Samtiger Rotwein aus Epanomi — ideal zu Tomahawk, Grillgerichten & Truffle Burger.',
    descFr: 'Rouge velouté d\'Epanomi — idéal avec Tomahawk, grillades et Truffle Burger.',
    descIt: 'Rosso vellutato di Epanomi — ideale con Tomahawk, grigliate e Truffle Burger.'
  },
  {
    catId: 'd2',
    name: 'Κτήμα Κυρ Γιάννη · Παράγκα Ερυθρό',
    nameEn: 'Kyr Yianni Estate · Paraga Red',
    nameDe: 'Weingut Kyr Yianni · Paraga Rot',
    nameFr: 'Domaine Kyr Yianni · Paraga Rouge',
    nameIt: 'Tenuta Kyr Yianni · Paraga Rosso',
    vibe: ['wine'],
    profile: ['rich', 'crisp'],
    pairing: ['grill', 'pasta'],
    tagEl: 'Ξηρό Ερυθρό · Νάουσα (Ποτήρι / Φιάλη)',
    tagEn: 'Dry Red · Naoussa (Glass / Bottle)',
    tagDe: 'Trockener Rotwein · Naoussa (Glas / Flasche)',
    tagFr: 'Rouge Sec · Naoussa (Verre / Bouteille)',
    tagIt: 'Rosso Secco · Naoussa (Calice / Bottiglia)',
    price: '6.00 | 24.00',
    descEl: 'Ζουμερό και ισορροπημένο ερυθρό από τη Νάουσα, ταιριάζει υπέροχα με πίτσες, μπολονέζ & σουβλάκι.',
    descEn: 'Vibrant and balanced red from Naoussa, great with pizzas, bolognese & souvlaki.',
    descDe: 'Lebendiger Rotwein aus Naoussa, perfekt zu Pizza, Bolognese & Souvlaki.',
    descFr: 'Rouge équilibré de Naoussa, parfait avec pizzas, bolognaise & souvlaki.',
    descIt: 'Rosso equilibrato di Naoussa, ottimo con pizze, bolognese e souvlaki.'
  },
  {
    catId: 'd2',
    name: 'Οινοποιείο Σκευοφύλακα · Καρυδιές',
    nameEn: 'Skevofilakas Winery · Karydies',
    nameDe: 'Weingut Skevofilakas · Karydies',
    nameFr: 'Domaine Skevofilakas · Karydies',
    nameIt: 'Cantina Skevofilakas · Karydies',
    vibe: ['wine'],
    profile: ['crisp'],
    pairing: ['pasta', 'grill'],
    tagEl: 'Ασύρτικο · Κως (Ποτήρι / Φιάλη)',
    tagEn: 'Assyrtiko · Kos (Glass / Bottle)',
    tagDe: 'Assyrtiko · Kos (Glas / Flasche)',
    tagFr: 'Assyrtiko · Kos (Verre / Bouteille)',
    tagIt: 'Assyrtiko · Kos (Calice / Bottiglia)',
    price: '6.00 | 24.00',
    descEl: 'Τοπικό Ασύρτικο Κω με τραγανή οξύτητα — υπέροχο με γαρίδες σαγανάκι, γαριδομακαρονάδα & σαλάτες.',
    descEn: 'Local Kos Assyrtiko with crisp minerality — pairs beautifully with shrimp dishes & salads.',
    descDe: 'Lokaler Assyrtiko aus Kos — herrlich zu Garnelengerichten & frischen Salaten.',
    descFr: 'Assyrtiko local de Kos — idéal avec nos plats de crevettes et salades.',
    descIt: 'Assyrtiko locale di Kos — perfetto con piatti di gamberi e insalate.'
  },
  {
    catId: 'd2',
    name: 'Κτήμα Μπαραφάκα · Τρεις Μάγισσες',
    nameEn: 'Mparafakas Estate · Treis Magisses',
    nameDe: 'Weingut Mparafakas · Treis Magisses',
    nameFr: 'Domaine Mparafakas · Treis Magisses',
    nameIt: 'Tenuta Mparafakas · Treis Magisses',
    vibe: ['sparkling', 'wine'],
    profile: ['sweet', 'crisp'],
    pairing: ['dessert', 'pasta'],
    tagEl: 'Ημίγλυκο Ροζέ · Νεμέα (Ποτήρι / Φιάλη)',
    tagEn: 'Semi-Sweet Rosé · Nemea (Glass / Bottle)',
    tagDe: 'Lieblicher Rosé · Nemea (Glas / Flasche)',
    tagFr: 'Rosé Moelleux · Nemea (Verre / Bouteille)',
    tagIt: 'Rosé Semidolce · Nemea (Calice / Bottiglia)',
    price: '6.00 | 26.00',
    descEl: 'Αρωματικό ημίγλυκο ροζέ με φρουτώδεις νότες, ιδανικό για χαλαρή παρέα ή με γλυκά.',
    descEn: 'Aromatic semi-sweet rosé with soft fruit notes, perfect on its own or with desserts.',
    descDe: 'Aromatischer lieblicher Rosé mit Fruchtnoten, ideal pur oder zum Dessert.',
    descFr: 'Rosé moelleux aromatique aux notes fruitées, idéal seul ou avec un dessert.',
    descIt: 'Rosé semidolce aromatico e fruttato, perfetto da solo o con i dolci.'
  },
  {
    catId: 'd2',
    name: 'Prosecco Λευκό / Μοσχάτο Ροζέ',
    nameEn: 'Prosecco White / Moschato Rosé',
    nameDe: 'Prosecco Weiß / Moschato Rosé',
    nameFr: 'Prosecco Blanc / Moscato Rosé',
    nameIt: 'Prosecco Bianco / Moscato Rosa',
    vibe: ['sparkling'],
    profile: ['crisp', 'sweet'],
    pairing: ['dessert', 'pasta'],
    tagEl: 'Αφρώδες Κρασί (Ποτήρι / Φιάλη)',
    tagEn: 'Sparkling Wine (Glass / Bottle)',
    tagDe: 'Schaumwein (Glas / Flasche)',
    tagFr: 'Vin Mousseux (Verre / Bouteille)',
    tagIt: 'Spumante (Calice / Bottiglia)',
    price: '6.00 | 20.00',
    descEl: 'Κομψές φυσαλίδες για ξεχωριστές χειμωνιάτικες στιγμές με την παρέα.',
    descEn: 'Crisp, festive bubbles for cozy celebrations or lighter bites.',
    descDe: 'Feine Perlage für besondere Wintermomente und leichte Gerichte.',
    descFr: 'Bulles fines et festives pour vos soirées d\'hiver.',
    descIt: 'Bollicine eleganti per brindare alle sere d\'inverno.'
  },
  {
    catId: 'd5',
    name: 'Ιρλανδέζικος Καφές (Irish Coffee)',
    nameEn: 'Irish Coffee',
    nameDe: 'Irish Coffee',
    nameFr: 'Café Irlandais',
    nameIt: 'Caffè Irlandese',
    vibe: ['warm'],
    profile: ['rich', 'sweet'],
    pairing: ['dessert'],
    tagEl: 'Ζεστό Signature Ρόφημα',
    tagEn: 'Warm Signature Coffee',
    tagDe: 'Warmer Signature-Kaffee',
    tagFr: 'Café Chaud Signature',
    tagIt: 'Caffè Caldo Signature',
    price: '6.00',
    descEl: 'Ο απόλυτος χειμωνιάτικος καφές που ζεσταίνει αμέσως, ιδανικός μετά το φαγητό.',
    descEn: 'The ultimate winter warmer — rich coffee with a smooth, comforting finish.',
    descDe: 'Der ultimative Winterwärmer — aromatischer Kaffee mit wohltuendem Finish.',
    descFr: 'Le grand classique chaleureux de l\'hiver, idéal après le repas.',
    descIt: 'Il classico caffè caldo invernale, perfetto per scaldare la serata.'
  },
  {
    catId: 'd5',
    name: 'Mochaccino Vescovi',
    nameEn: 'Vescovi Mochaccino',
    nameDe: 'Vescovi Mochaccino',
    nameFr: 'Mochaccino Vescovi',
    nameIt: 'Mochaccino Vescovi',
    vibe: ['warm'],
    profile: ['sweet', 'rich'],
    pairing: ['dessert'],
    tagEl: '100% Arabica & Σοκολάτα',
    tagEn: '100% Arabica & Chocolate',
    tagDe: '100% Arabica & Schokolade',
    tagFr: '100% Arabica & Chocolat',
    tagIt: '100% Arabica & Cioccolato',
    price: '5.00',
    descEl: 'Πλούσιος ιταλικός Vescovi espresso συνδυασμένος με βελούδινη σοκολάτα.',
    descEn: 'Rich Italian Vescovi espresso blended with velvety chocolate.',
    descDe: 'Kräftiger italienischer Vescovi-Espresso mit samtiger Schokolade.',
    descFr: 'Espresso italien Vescovi 100% Arabica marié au chocolat velouté.',
    descIt: 'Ricco espresso italiano Vescovi unito a vellutato cioccolato.'
  },
  {
    catId: 'd5',
    name: 'Vescovi Καπουτσίνο / Λάτε Ζεστό',
    nameEn: 'Vescovi Cappuccino / Hot Latte',
    nameDe: 'Vescovi Cappuccino / Warmer Latte',
    nameFr: 'Cappuccino / Latte Chaud Vescovi',
    nameIt: 'Cappuccino / Latte Caldo Vescovi',
    vibe: ['warm'],
    profile: ['crisp', 'rich'],
    pairing: ['dessert'],
    tagEl: 'Ιταλικός Εσπρέσσο Grani d\'Oro',
    tagEn: 'Italian Espresso Grani d\'Oro',
    tagDe: 'Italienischer Espresso Grani d\'Oro',
    tagFr: 'Espresso Italien Grani d\'Oro',
    tagIt: 'Espresso Italiano Grani d\'Oro',
    price: '3.50 | 4.00',
    descEl: 'Κρεμώδες αφρόγαλα και 100% Arabica Vescovi — δοκιμάστε με σιρόπι βανίλιας ή φουντουκιού (+0.50€).',
    descEn: 'Silky steamed milk & 100% Arabica Vescovi — try adding vanilla or hazelnut syrup (+0.50€).',
    descDe: 'Cremiger Milchschaum & 100% Arabica Vescovi — auch mit Vanille- oder Haselnusssirup (+0.50€).',
    descFr: 'Mousse onctueuse & 100% Arabica Vescovi — essayez avec sirop vanille ou noisette (+0.50€).',
    descIt: 'Latte cremoso & 100% Arabica Vescovi — ottimo con sciroppo alla vaniglia o nocciola (+0.50€).'
  }
];

let currentWinterStep = 0;
let winterQuizAnswers = {};

function openWinterQuiz() {
  vibrate();
  currentWinterStep = 0;
  winterQuizAnswers = {};
  const progressContainer = document.getElementById('winter-quiz-progress');
  if (progressContainer) progressContainer.style.display = 'flex';
  updateWinterProgressDots();
  renderWinterQuizStep();
  document.getElementById('winter-quiz-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeWinterQuiz() {
  const modal = document.getElementById('winter-quiz-modal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
}

function updateWinterProgressDots() {
  for (let i = 0; i < 3; i++) {
    const dot = document.getElementById(`winter-dot-${i}`);
    if (dot) {
      if (i < currentWinterStep) {
        dot.style.background = 'var(--accent)';
        dot.style.opacity = '1';
      } else if (i === currentWinterStep) {
        dot.style.background = 'var(--br)';
        dot.style.opacity = '1';
      } else {
        dot.style.background = 'var(--muted)';
        dot.style.opacity = '0.5';
      }
    }
  }
}

function renderWinterQuizStep() {
  const container = document.getElementById('winter-quiz-step-container');
  const lang = document.body.getAttribute('data-lang') || 'el';
  container.innerHTML = '';

  if (currentWinterStep < winterQuizQuestions.length) {
    const q = winterQuizQuestions[currentWinterStep];
    const questionText = q[lang] || q.el || q.en;

    let html = `<div class="quiz-step active" style="animation: fadeInStep 0.3s ease forwards;">
                  <div class="quiz-question">${questionText}</div>
                  <div class="quiz-options">`;

    q.options.forEach(opt => {
      const optText = opt[lang] || opt.el || opt.en;
      html += `<div class="quiz-option" onclick="selectWinterQuizOption('${opt.id}', this)">${optText}</div>`;
    });

    html += `</div></div>`;
    container.innerHTML = html;
  } else {
    const progressContainer = document.getElementById('winter-quiz-progress');
    if (progressContainer) progressContainer.style.display = 'none';

    const loadingMap = {
      el: 'Ετοιμάζουμε την πρότασή μας...',
      en: 'Curating your winter pairing...',
      de: 'Ihre Winter-Empfehlung wird vorbereitet...',
      fr: 'Préparation de votre sélection d\'hiver...',
      it: 'Prepariamo il tuo abbinamento invernale...'
    };

    container.innerHTML = `
      <div class="quiz-loading" style="animation: fadeInStep 0.3s ease forwards;">
        <i class="fa-solid fa-wine-glass quiz-loading-icon"></i>
        <div style="font-weight:600; color:var(--dark); margin-top: 10px;">${loadingMap[lang] || loadingMap.el}</div>
      </div>
    `;
    setTimeout(showWinterQuizResult, 900);
  }
}

function selectWinterQuizOption(value, el) {
  vibrate();
  el.style.background = 'var(--accent)';
  el.style.color = '#fff';
  el.style.borderColor = 'var(--accent)';
  winterQuizAnswers[`step${currentWinterStep}`] = value;

  setTimeout(() => {
    currentWinterStep++;
    updateWinterProgressDots();
    renderWinterQuizStep();
  }, 180);
}

function showWinterQuizResult() {
  const lang = document.body.getAttribute('data-lang') || 'el';
  const container = document.getElementById('winter-quiz-step-container');
  const suffix = lang.charAt(0).toUpperCase() + lang.slice(1);

  const scored = winterDrinkCatalog.map(item => {
    let score = 0;
    if (item.vibe.includes(winterQuizAnswers.step0)) score += 4;
    if (item.profile.includes(winterQuizAnswers.step1)) score += 3;
    if (item.pairing.includes(winterQuizAnswers.step2)) score += 2;
    return Object.assign({}, item, { _score: score });
  }).sort((a, b) => b._score - a._score).slice(0, 3);

  const headerMap = {
    el: 'Οι Κορυφαίες Χειμερινές Επιλογές σας',
    en: 'Your Top Winter Pairings',
    de: 'Ihre besten Winter-Empfehlungen',
    fr: 'Vos Meilleurs Accords d\'Hiver',
    it: 'I Tuoi Migliori Abbinamenti Invernali'
  };
  const viewMenuMap = {
    el: 'Δείτε στον Κατάλογο',
    en: 'View in Menu',
    de: 'Im Menü ansehen',
    fr: 'Voir au Menu',
    it: 'Vedi nel Menu'
  };
  const restartMap = {
    el: 'Νέα Αναζήτηση',
    en: 'Try Again',
    de: 'Neu starten',
    fr: 'Recommencer',
    it: 'Ricomincia'
  };

  let html = `<div style="animation: fadeInStep 0.45s ease forwards;">
    <div style="font-size: 15px; color: var(--muted); margin-bottom: 14px; text-align: center;">
      ${headerMap[lang] || headerMap.el}
    </div>
    <div style="display: flex; flex-direction: column; gap: 12px; max-height: 55vh; overflow-y: auto; padding-right: 2px;">`;

  scored.forEach((item, index) => {
    const title = lang === 'el' ? item.name : (item['name' + suffix] || item.nameEn);
    const tag = item['tag' + suffix] || item.tagEl;
    const desc = item['desc' + suffix] || item.descEl;

    html += `
      <div style="border: 1px solid rgba(212, 169, 106, 0.35); border-radius: 14px; padding: 14px; background: rgba(212, 169, 106, 0.06); text-align: left; position: relative;">
        ${index === 0 ? `<div style="position: absolute; top: 10px; right: 10px; background: var(--accent); color: #fff; padding: 3px 8px; border-radius: 6px; font-size: 9.5px; font-weight: 700; letter-spacing: 1px;">#1 PICK</div>` : ''}
        <div style="font-size: 10px; font-weight: 700; color: var(--sub); letter-spacing: 1.2px; text-transform: uppercase; margin-bottom: 4px; padding-right: 60px;">${tag}</div>
        <div style="font-family: 'Literata', serif; font-size: 17px; font-weight: 700; color: var(--dark); margin-bottom: 5px; display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span>${title}</span>
          <span style="font-family: 'Jost', sans-serif; font-size: 15px; color: var(--accent); white-space: nowrap;">€${item.price}</span>
        </div>
        <div style="font-size: 12.5px; color: var(--muted); line-height: 1.4; margin-bottom: 8px;">${desc}</div>
        <button onclick="jumpToDrinkCategory('${item.catId}')" style="background: transparent; border: 1px solid var(--accent); color: var(--accent); border-radius: 999px; padding: 4px 12px; font-size: 11px; font-weight: 700; cursor: pointer; font-family: 'Jost', sans-serif; letter-spacing: 0.6px; text-transform: uppercase;">
          ${viewMenuMap[lang] || viewMenuMap.el} <i class="fa-solid fa-arrow-right" style="margin-left: 4px;"></i>
        </button>
      </div>
    `;
  });

  html += `</div>
    <button onclick="openWinterQuiz()" style="display:block; width:100%; margin-top:16px; padding:11px; background: transparent; border: 1.5px solid var(--accent); border-radius: 25px; color:var(--accent); font-weight:600; font-size:14px; cursor:pointer; text-transform: uppercase; letter-spacing: 1px;">
      ${restartMap[lang] || restartMap.el}
    </button>
  </div>`;

  container.innerHTML = html;
}