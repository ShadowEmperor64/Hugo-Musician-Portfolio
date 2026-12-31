(function ($) {
  'use strict';

  // -----------------------------
  //  Count Up
  // -----------------------------
  function counter() {
    var oTop;
    if ($('.count').length !== 0) {
      oTop = $('.count').offset().top - window.innerHeight;
    }
    if ($(window).scrollTop() > oTop) {
      $('.count').each(function () {
        var $this = $(this),
          countTo = $this.attr('data-count');
        $({
          countNum: $this.text()
        }).animate(
          {
            countNum: countTo
          },
          {
            duration: 1000,
            easing: 'swing',
            step: function () {
              $this.text(Math.floor(this.countNum));
            },
            complete: function () {
              $this.text(this.countNum);
            }
          }
        );
      });
    }
  }
  // -----------------------------
  //  On Scroll
  // -----------------------------
  $(window).on('scroll', counter);

  /*--------------------------------
	 Start Smooth Scrolling
	----------------------------------*/
  function smoothScroll() {
    // Select all links with hashes
    $('a[href*="#"]')
      // Remove links that don't actually link to anything
      .not('[href="#"]')
      .not('[href="#0"]')
      .on('click', function (event) {
        // On-page links
        if (
          location.pathname.replace(/^\//, '') ==
            this.pathname.replace(/^\//, '') &&
          location.hostname == this.hostname
        ) {
          // Figure out element to scroll to
          var target = $(this.hash);
          target = target.length
            ? target
            : $('[name=' + this.hash.slice(1) + ']');
          // Does a scroll target exist?
          if (target.length) {
            // Only prevent default if animation is actually gonna happen
            event.preventDefault();
            $('html, body').animate(
              {
                scrollTop: target.offset().top
              },
              1000,
              'easeInOutExpo',
              function () {
                // Callback after animation
                // Must change focus!
                var $target = $(target);
                $target.focus();
                if ($target.is(':focus')) {
                  // Checking if the target was focused
                  return false;
                } else {
                  $target.attr('tabindex', '-1'); // Adding tabindex for elements not focusable
                  $target.focus(); // Set focus again
                }
              }
            );
          }
        }
      });
    jQuery.extend(jQuery.easing, {
      easeInOutExpo: function (x, t, b, c, d) {
        if (t == 0) return b;
        if (t == d) return b + c;
        if ((t /= d / 2) < 1) return (c / 2) * Math.pow(2, 10 * (t - 1)) + b;
        return (c / 2) * (-Math.pow(2, -10 * --t) + 2) + b;
      }
    });
  }
  // Applying Smooth Scroll When The Browser Is Not Opera Mini Or UC Browser
  if (
    navigator.userAgent.indexOf('Opera Mini') == -1 ||
    navigator.userAgent.indexOf('UCBrowser') != -1
  ) {
    smoothScroll();
  }
  /*--------------------------------
			End Smooth Scrolling
	----------------------------------*/

  /*--------------------------------
	 Start Header
		----------------------------------*/
  // Toggle Fullscreen Navigation
  $('#burger').on('click', function () {
    $('.fullscreen-nav-container').slideToggle(300);
  });
  $('.fullscreen-nav-holder a, .turn-home').on('click', function () {
    $('#burger').trigger('click');
  });
  /*--------------------------------
		 End Header
	----------------------------------*/

  /*--------------------------------
	Start Menu
	----------------------------------*/

  $('.menu-item').each(function () {
    const link = $(this).find('a').attr('href');
    const linkNoAnchor = link.includes('#') ? link.split('#')[0] : link;
    const path = window.location.pathname;
    const locationNoTrailing =
      path.endsWith('/') && path.length > 1
        ? path.substr(0, path.length - 1)
        : path;
    if (locationNoTrailing === linkNoAnchor) {
      this.classList.add('active');
    }
  });

function toggleLogoImg(id) {
  const logo = document.getElementById(id);
  if (!logo) return;           // ← most important line

  const currentSrc = logo.src;
  if (currentSrc.includes('logo-dark.svg')) {
    logo.src = '/images/logo.svg';
  } else {
    logo.src = '/images/logo-dark.svg';
  }
}
  // Styling Menu on Scroll
// Styling Menu on Scroll – ONLY on home page
// Styling Menu on Scroll – ONLY on home page
// Cache selectors once
const $menuContainer = $('.menu-container');
const $menuItems = $('.menu-item');
const $underlines = $('.desktop-menu .hvr-underline-from-left');
const $hero = $('.hero'); // ← changed to target hero section
let triggerPoint = 0;
let wasScrolled = false;
function updateMenu() {
    // Recalculate trigger point (safe in case layout reflows)
    const headerHeight = $menuContainer.innerHeight() + 25;
    triggerPoint = $hero.length
        ? $hero.offset().top + $hero.outerHeight() - headerHeight
        : 300; // fallback

    const scrollTop = $(window).scrollTop();
    const isScrolledPast = scrollTop >= triggerPoint;

    if (isScrolledPast !== wasScrolled) {
        wasScrolled = isScrolledPast;

        if (isScrolledPast) {
            // Scrolled past hero → "scrolled" style
            $menuContainer.addClass('menu-normal');
            $menuItems.addClass('menu-item-transparent');
            $underlines.addClass('dark');
            toggleLogoImg('desktop-logo'); // assuming you have a logo id

            // NEW: also style the mobile dropdown
            $('.mobile-menu').addClass('menu-normal').addClass('scrolled');
        } else {
            // Back to top → transparent/light style
            $menuContainer.removeClass('menu-normal');
            $menuItems.removeClass('menu-item-transparent');
            $underlines.removeClass('dark');
            toggleLogoImg('desktop-logo');

            // NEW: reset mobile dropdown
            $('.mobile-menu').removeClass('menu-normal').removeClass('scrolled');
        }

        // your existing menu-link logic
        const $menuLink = $('.menu-link');
        if (!isScrolledPast && $menuLink.hasClass('active')) {
            $menuLink.trigger('click');
        }
    }
}
// ────────────────────────────────────────────────
// Initialization
// ────────────────────────────────────────────────
$(document).ready(function() {
    // Run once immediately
    updateMenu();
    // Run again after small delay (good for fonts/images shifting layout)
    setTimeout(updateMenu, 300);
    // Listen to events
    $(window).on('scroll', updateMenu);
    $(window).on('resize', updateMenu);
});

  /*--------------------------------
			 End Menu
	----------------------------------*/

  // Code for Internet Explorer
  if (
    navigator.appName == 'Microsoft Internet Explorer' ||
    !!(
      navigator.userAgent.match(/Trident/) || navigator.userAgent.match(/rv:11/)
    ) ||
    (typeof $.browser !== 'undefined' && $.browser.msie == 1)
  ) {
    $('.header, .fullscreen-nav-container, .like-me, .contact').css(
      'background-attachment',
      'scroll'
    );
    $('.fullscreen-nav-holder').css('width', '100vw');
  }
  /*--------------------------------
			Others
  ----------------------------------*/
  $('#current-year').html(new Date().getFullYear());
})(jQuery);
