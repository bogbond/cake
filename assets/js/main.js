(function() {
  "use strict";

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
  }
  mobileNavToggleBtn.addEventListener('click', mobileNavToogle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);


  function handleFormSubmission(formId, termsId, buttonId, errorMessageSelector, sentMessageSelector) {
    const form = document.getElementById(formId);
    const termsCheckbox = document.getElementById(termsId);
    const submitButton = document.getElementById(buttonId);

    if (!form || !termsCheckbox) return;

    const loading = form.querySelector('.loading');
    const errorMessage = form.querySelector(errorMessageSelector);
    const sentMessage = form.querySelector(sentMessageSelector);

    // FormSubmit's AJAX endpoint returns JSON with CORS headers.
    // The form's own action stays the normal endpoint as a no-JS fallback.
    const ajaxUrl = form.action.replace('://formsubmit.co/', '://formsubmit.co/ajax/');

    // Optional single file attachment (order form only).
    // FormSubmit drops files sent through its AJAX endpoint, so a form with a
    // file is sent as a normal multipart POST; FormSubmit then redirects back
    // to the "_next" URL and the success message is shown on page load.
    const fileInput = form.querySelector('input[type="file"]');
    const fileError = form.querySelector('.file-error');
    const nextInput = form.querySelector('input[name="_next"]');
    const section = form.closest('section');

    if (nextInput && /^https?:$/.test(location.protocol)) {
      nextInput.value = location.origin + location.pathname + '?sent=' + formId + (section ? '#' + section.id : '');
    }

    function validateFile() {
      if (!fileInput) return true;
      let message = '';
      const file = fileInput.files[0];
      if (fileInput.files.length > 1) {
        message = 'Please attach only one file.';
      } else if (file) {
        const maxMb = Number(fileInput.dataset.maxMb) || 8;
        const allowed = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf'];
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (!allowed.includes(ext)) {
          message = 'This file type is not supported. Please attach a JPG, PNG, WEBP, HEIC or PDF file.';
        } else if (file.size > maxMb * 1024 * 1024) {
          message = 'This file is ' + (file.size / 1024 / 1024).toFixed(1) + ' MB. The maximum size is ' + maxMb + ' MB.';
        } else if (file.size === 0) {
          message = 'This file is empty. Please choose another file.';
        }
      }
      if (fileError) {
        fileError.textContent = message;
        fileError.style.display = message ? 'block' : 'none';
      }
      fileInput.classList.toggle('is-invalid', !!message);
      return !message;
    }

    if (fileInput) fileInput.addEventListener('change', validateFile);

    form.addEventListener('submit', function(event) {
      // Always stop the browser's own submit: otherwise it navigates away,
      // aborts the fetch below and the error message is shown by mistake.
      event.preventDefault();

      if (!termsCheckbox.checked) {
        alert("Please accept the terms and conditions to proceed.");
        return;
      }

      if (!validateFile()) {
        fileInput.focus();
        return;
      }

      loading.style.display = 'block';
      errorMessage.style.display = 'none';
      sentMessage.style.display = 'none';
      if (submitButton) submitButton.disabled = true;

      if (fileInput && fileInput.files.length) {
        form.submit(); // normal POST, keeps the attachment
        return;
      }

      fetch(ajaxUrl, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      })
      .then(response => response.json().catch(() => ({})).then(data => ({ response, data })))
      .then(({ response, data }) => {
        if (!response.ok || String(data.success) !== 'true') {
          throw new Error(data.message || ('HTTP ' + response.status));
        }
        loading.style.display = 'none';
        sentMessage.style.display = 'block';
        form.reset();
      })
      .catch(error => {
        console.error('Form submission error:', error);
        loading.style.display = 'none';
        errorMessage.style.display = 'block';
      })
      .finally(() => {
        if (submitButton) submitButton.disabled = false;
      });
    });

    // Back button after a normal POST may restore the page from cache.
    window.addEventListener('pageshow', function() {
      loading.style.display = 'none';
      if (submitButton) submitButton.disabled = false;
    });

    // Returned from FormSubmit after a normal POST: show the success message.
    const params = new URLSearchParams(location.search);
    if (params.get('sent') === formId) {
      sentMessage.style.display = 'block';
      params.delete('sent');
      const query = params.toString();
      history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
      setTimeout(() => sentMessage.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    }
  }

  // Инициализация обработки форм
  handleFormSubmission('cakeOrderForm', 'terms', 'orderButton', '.error-message', '.sent-message');
  handleFormSubmission('EmailForm', 'terms_2', 'sendButton', '.error-message', '.sent-message');
})();
