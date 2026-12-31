/*
 * Preview-only sorting and tag filtering for hugo-shortcode-gallery.
 * This script never changes .galleryImg classes or image href attributes,
 * so the existing Swipebox image collection remains intact.
 */
(function (window, document) {
  "use strict";

  function parseTags(raw) {
    if (!raw) return [];
    try {
      const value = JSON.parse(raw);
      const values = Array.isArray(value) ? value : [value];
      return values
        .flatMap(function (item) {
          if (item === null || item === undefined) return [];
          if (Array.isArray(item)) return item;
          return String(item).split(/[;,]/);
        })
        .map(function (tag) { return String(tag).trim(); })
        .filter(Boolean);
    } catch (_) {
      return String(raw).split(/[;,]/).map(function (tag) { return tag.trim(); }).filter(Boolean);
    }
  }

  function timestamp(entry) {
    const value = Number(entry.getAttribute("data-capture-timestamp"));
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function sortEntries(gallery, direction) {
    const entries = Array.from(gallery.children);

    entries.sort(function (a, b) {
      const aName = a.getAttribute("data-sort-name") || "";
      const bName = b.getAttribute("data-sort-name") || "";

      const comparison = aName.localeCompare(
        bName,
        undefined,
        { numeric: true, sensitivity: "base" }
      );

      return direction === "asc" ? comparison : -comparison;
    });

    entries.forEach(function (entry) {
      gallery.appendChild(entry);
    });
  }

  function init(options) {
    const gallery = document.getElementById(options.galleryId);
    if (!gallery) {
      return { filter: function () { return true; }, reveal: function () {} };
    }

    const wrapper = gallery.parentElement;
    const entries = Array.from(gallery.children);
    const allTags = new Set();

    entries.forEach(function (entry) {
      parseTags(entry.getAttribute("data-tags")).forEach(function (tag) {
        allTags.add(tag);
      });
    });

    const controls = document.createElement("div");
    controls.className = "gallery-preview-filters";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Gallery sorting and filters");

    const sortField = document.createElement("label");
    sortField.className = "gallery-preview-filter-field";
    const sortLabel = document.createElement("span");
    sortLabel.textContent = "Sort by";
    const sortSelect = document.createElement("select");
    sortSelect.className = "gallery-preview-sort";
    sortSelect.setAttribute("aria-label", "Sort photographs by capture date");

    [
      { value: "desc", label: "Date, newest first" },
      { value: "asc", label: "Date, oldest first" }
    ].forEach(function (optionData) {
      const option = document.createElement("option");
      option.value = optionData.value;
      option.textContent = optionData.label;
      sortSelect.appendChild(option);
    });
    sortSelect.value = options.initialSort === "asc" ? "asc" : "desc";
    sortField.append(sortLabel, sortSelect);

    const tagField = document.createElement("label");
    tagField.className = "gallery-preview-filter-field";
    const tagLabel = document.createElement("span");
    tagLabel.textContent = "Filter by tag";
    const tagSelect = document.createElement("select");
    tagSelect.className = "gallery-preview-tag";
    tagSelect.setAttribute("aria-label", "Filter photographs by tag");

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All photographs";
    tagSelect.appendChild(allOption);

    Array.from(allTags).sort(function (a, b) {

      // Identify tags consisting of exactly four digits (e.g. 2021).
      const aIsYear = /^\d{4}$/.test(a);
      const bIsYear = /^\d{4}$/.test(b);

      // Ordinary tags always appear before year tags.
      if (aIsYear && !bIsYear) return 1;
      if (!aIsYear && bIsYear) return -1;

      // Sort year tags newest to oldest.
      if (aIsYear && bIsYear) {
        return Number(b) - Number(a);
      }

      // Sort all other tags alphabetically.
      return a.localeCompare(b, undefined, {
        sensitivity: "base"
      });

    }).forEach(function (tag) {
      const option = document.createElement("option");
      option.value = tag;
      option.textContent = tag;
      tagSelect.appendChild(option);
    });
    tagField.append(tagLabel, tagSelect);
    controls.append(sortField, tagField);
    wrapper.insertBefore(controls, gallery);

    function filter(entry) {
      const selectedTag = tagSelect.value;
      if (!selectedTag) return true;
      const tags = parseTags(entry.getAttribute("data-tags"));
      return tags.some(function (tag) {
        return tag.toLocaleLowerCase() === selectedTag.toLocaleLowerCase();
      });
    }

    function refresh() {
      sortEntries(gallery, sortSelect.value);
      // Justified Gallery reads its direct child elements again on refresh.
      if (window.HSCGjQuery) {
        const $gallery = window.HSCGjQuery(gallery);
        $gallery.justifiedGallery({ filter: filter, refreshTime: 0 });
        const controller = $gallery.data("jg.controller");
        if (controller && typeof controller.startImgAnalyzer === "function") {
          controller.startImgAnalyzer();
        }
      }
    }

    sortEntries(gallery, sortSelect.value);
    sortSelect.addEventListener("change", refresh);
    tagSelect.addEventListener("change", refresh);

    return {
      filter: filter,
      reveal: function () {
        gallery.classList.remove("gallery-preview-filter-pending");
      }
    };
  }

  window.HSCGPreviewFilters = { init: init };
})(window, document);
