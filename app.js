(function () {
  "use strict";

  const LAYOUTS = {
    "land-2x5": { orientation: "landscape", cols: 2, rows: 5, widthMm: 297, heightMm: 210, wide: false },
    "land-2x6": { orientation: "landscape", cols: 2, rows: 6, widthMm: 297, heightMm: 210, wide: false },
    "port-2x6": { orientation: "portrait",  cols: 2, rows: 6, widthMm: 210, heightMm: 297, wide: false },
    "port-1x6": { orientation: "portrait",  cols: 1, rows: 6, widthMm: 210, heightMm: 297, wide: true  }
  };

  const SPEC_ICONS = {
    ELECTRO: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>`,
    NAVAL: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><line x1="12" y1="7.5" x2="12" y2="21"/><path d="M5 13H2a10 10 0 0 0 20 0h-3"/><line x1="8" y1="10" x2="16" y2="10"/></svg>`,
    ALIMENTOS: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v7.31L4.72 19.5A2 2 0 0 0 6.48 22h11.04a2 2 0 0 0 1.76-2.5L14 9.31V2"/><line x1="8.5" y1="2" x2="15.5" y2="2"/><line x1="7" y1="15" x2="17" y2="15"/></svg>`
  };

  function init() {
    const STUDENTS = Array.isArray(window.STUDENTS) ? window.STUDENTS : [];

    const sheetsContainer = document.getElementById("sheetsContainer");
    const statsBar = document.getElementById("statsBar");
    const dynamicPageStyle = document.getElementById("dynamicPageStyle");

    const layoutPreset = document.getElementById("layoutPreset");
    const stylePreset = document.getElementById("stylePreset");
    const colorMode = document.getElementById("colorMode");
    const copiesInput = document.getElementById("copiesInput");
    const filterCourse = document.getElementById("filterCourse");
    const fontScale = document.getElementById("fontScale");
    const cutBorder = document.getElementById("cutBorder");
    const headerText = document.getElementById("headerText");
    const separateCourses = document.getElementById("separateCourses");
    const showCourse = document.getElementById("showCourse");

    const configDrawer = document.getElementById("configDrawer");
    const editorModal = document.getElementById("editorModal");
    const studentListContainer = document.getElementById("studentListContainer");
    const searchStudent = document.getElementById("searchStudent");
    const modalCount = document.getElementById("modalCount");

    const btnOpenConfig = document.getElementById("btnOpenConfig");
    const btnCloseConfig = document.getElementById("btnCloseConfig");
    const btnApplyConfig = document.getElementById("btnApplyConfig");
    const btnOpenList = document.getElementById("btnOpenList");
    const btnCloseModal = document.getElementById("btnCloseModal");
    const btnDoneModal = document.getElementById("btnDoneModal");
    const btnAddStudent = document.getElementById("btnAddStudent");
    const btnSelectAll = document.getElementById("btnSelectAll");
    const btnPrint = document.getElementById("btnPrint");

    function escapeHtml(text) {
      return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function getNameSizeClass(name) {
      if (name.length > 32) return "name-xl";
      if (name.length > 25) return "name-long";
      return "";
    }

    function buildCardHtml(item, style, eyebrow, includeCourse) {
      const icon = SPEC_ICONS[item.especialidad] || "";
      const badgeText = includeCourse ? `${item.especialidad} · ${item.curso}` : item.especialidad;
      const nameClass = getNameSizeClass(item.nombre);
      const eyebrowHtml = eyebrow ? `<div class="card-eyebrow">${escapeHtml(eyebrow)}</div>` : "";

      if (style === "style-tech") {
        return `
          <div class="label-cell spec-${item.especialidad}">
            <div class="card-inner">
              <div class="tech-rail">${icon}</div>
              <div class="tech-content">
                ${eyebrowHtml}
                <div class="card-name ${nameClass}">${escapeHtml(item.nombre)}</div>
                <div class="card-badge">${escapeHtml(badgeText)}</div>
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="label-cell spec-${item.especialidad}">
          <div class="card-inner">
            ${eyebrowHtml}
            <div class="card-name ${nameClass}">${escapeHtml(item.nombre)}</div>
            <div class="card-badge">${icon}<span>${escapeHtml(badgeText)}</span></div>
          </div>
        </div>
      `;
    }

    function fitSheetsToViewport() {
      const layout = LAYOUTS[layoutPreset.value] || LAYOUTS["land-2x5"];
      const pxPerMm = 96 / 25.4;
      const fullW = layout.widthMm * pxPerMm;
      const fullH = layout.heightMm * pxPerMm;
      const availableW = Math.max(260, Math.min(window.innerWidth - 24, 960));
      const scale = Math.min(1, availableW / fullW);

      document.querySelectorAll(".sheet-scale-box").forEach((box) => {
        box.style.width = `${Math.round(fullW * scale)}px`;
        box.style.height = `${Math.round(fullH * scale)}px`;
        const sheet = box.querySelector(".a4-sheet");
        if (sheet) {
          sheet.style.transform = `scale(${scale})`;
        }
      });
    }

    function renderSheets() {
      const layout = LAYOUTS[layoutPreset.value] || LAYOUTS["land-2x5"];
      const style = stylePreset.value;
      const mode = colorMode.value;
      const copies = Math.max(1, Math.min(12, parseInt(copiesInput.value, 10) || 3));
      const courseVal = filterCourse.value;
      const fontClass = fontScale.value;
      const borderClass = cutBorder.value;
      const eyebrow = headerText.value.trim();
      const splitByCourse = separateCourses.checked && courseVal === "ALL";
      const includeCourse = showCourse.checked;
      const labelsPerSheet = layout.cols * layout.rows;

      if (dynamicPageStyle) {
        dynamicPageStyle.textContent = `@page { size: A4 ${layout.orientation}; margin: 0; }`;
      }

      const filtered = STUDENTS.filter(
        (s) => s.active && (courseVal === "ALL" || s.curso === courseVal)
      );

      const groups = [];
      if (splitByCourse) {
        const order = ["7° 1°", "7° 2°", "7° 3°", "7° 4°"];
        order.forEach((c) => {
          const items = filtered.filter((s) => s.curso === c);
          if (items.length) groups.push({ title: c, students: items });
        });
        const extras = filtered.filter((s) => !order.includes(s.curso));
        if (extras.length) groups.push({ title: "Otros", students: extras });
      } else if (filtered.length) {
        groups.push({
          title: courseVal === "ALL" ? "Todos" : courseVal,
          students: filtered,
        });
      }

      const pages = [];
      groups.forEach((group) => {
        const groupLabels = [];
        group.students.forEach((student) => {
          for (let i = 0; i < copies; i++) {
            groupLabels.push(student);
          }
        });

        for (let i = 0; i < groupLabels.length; i += labelsPerSheet) {
          pages.push({
            label: group.title,
            items: groupLabels.slice(i, i + labelsPerSheet),
          });
        }
      });

      const totalLabels = filtered.length * copies;
      statsBar.textContent = `${filtered.length} alumnos · ${totalLabels} etiq. · ${pages.length} hojas A4`;

      if (!pages.length) {
        sheetsContainer.innerHTML = `<p style="color:#475569; padding:24px;">No hay estudiantes seleccionados.</p>`;
        return;
      }

      const sheetClasses = [
        "a4-sheet",
        layout.orientation,
        style,
        mode,
        fontClass,
        layout.wide ? "layout-wide" : ""
      ].filter(Boolean).join(" ");

      sheetsContainer.innerHTML = pages
        .map((page, idx) => {
          const cells = [];
          for (let i = 0; i < labelsPerSheet; i++) {
            const item = page.items[i];
            if (item) {
              cells.push(buildCardHtml(item, style, eyebrow, includeCourse));
            } else {
              cells.push(`<div class="label-cell empty"></div>`);
            }
          }

          return `
            <div class="sheet-wrapper">
              <div class="sheet-caption">Hoja ${idx + 1} de ${pages.length} · ${escapeHtml(page.label)}</div>
              <div class="sheet-scale-box">
                <section class="${sheetClasses}">
                  <div class="sheet-grid ${borderClass}" style="grid-template-columns: repeat(${layout.cols}, 1fr); grid-template-rows: repeat(${layout.rows}, 1fr);">
                    ${cells.join("")}
                  </div>
                </section>
              </div>
            </div>
          `;
        })
        .join("");

      fitSheetsToViewport();
    }

    function updateModalCount() {
      const activeCount = STUDENTS.filter((s) => s.active).length;
      modalCount.textContent = `${activeCount} de ${STUDENTS.length} activos`;
    }

    function renderEditorList() {
      const q = searchStudent.value.trim().toLowerCase();
      const list = STUDENTS.filter(
        (s) =>
          !q ||
          s.nombre.toLowerCase().includes(q) ||
          s.curso.toLowerCase().includes(q) ||
          s.especialidad.toLowerCase().includes(q)
      );

      updateModalCount();

      studentListContainer.innerHTML = list
        .map(
          (s) => `
          <div class="student-row" data-id="${s.id}">
            <input type="checkbox" class="js-toggle" ${s.active ? "checked" : ""} />
            <input type="text" class="js-name" value="${escapeHtml(s.nombre)}" />
            <div class="row-selects">
              <select class="js-spec">
                <option value="ALIMENTOS" ${s.especialidad === "ALIMENTOS" ? "selected" : ""}>ALIMENTOS</option>
                <option value="ELECTRO" ${s.especialidad === "ELECTRO" ? "selected" : ""}>ELECTRO</option>
                <option value="NAVAL" ${s.especialidad === "NAVAL" ? "selected" : ""}>NAVAL</option>
              </select>
              <select class="js-curso">
                <option value="7° 1°" ${s.curso === "7° 1°" ? "selected" : ""}>7° 1°</option>
                <option value="7° 2°" ${s.curso === "7° 2°" ? "selected" : ""}>7° 2°</option>
                <option value="7° 3°" ${s.curso === "7° 3°" ? "selected" : ""}>7° 3°</option>
                <option value="7° 4°" ${s.curso === "7° 4°" ? "selected" : ""}>7° 4°</option>
              </select>
            </div>
          </div>
        `
        )
        .join("");
    }

    // Delegación de eventos dentro de la lista (sin handlers inline)
    studentListContainer.addEventListener("change", (e) => {
      const row = e.target.closest(".student-row");
      if (!row) return;
      const id = parseInt(row.dataset.id, 10);
      const s = STUDENTS.find((x) => x.id === id);
      if (!s) return;

      if (e.target.classList.contains("js-toggle")) {
        s.active = e.target.checked;
        updateModalCount();
        renderSheets();
      } else if (e.target.classList.contains("js-spec")) {
        s.especialidad = e.target.value;
        renderSheets();
      } else if (e.target.classList.contains("js-curso")) {
        s.curso = e.target.value;
        renderSheets();
      }
    });

    studentListContainer.addEventListener("input", (e) => {
      if (!e.target.classList.contains("js-name")) return;
      const row = e.target.closest(".student-row");
      if (!row) return;
      const id = parseInt(row.dataset.id, 10);
      const s = STUDENTS.find((x) => x.id === id);
      if (s) {
        s.nombre = e.target.value.toUpperCase();
        renderSheets();
      }
    });

    // Abrir / cerrar panel de Ajustes
    function openConfig() {
      configDrawer.classList.add("open");
      configDrawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
    }

    function closeConfig() {
      configDrawer.classList.remove("open");
      configDrawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    }

    btnOpenConfig.addEventListener("click", openConfig);
    btnCloseConfig.addEventListener("click", closeConfig);
    btnApplyConfig.addEventListener("click", closeConfig);
    configDrawer.addEventListener("click", (e) => {
      if (e.target === configDrawer) closeConfig();
    });

    // Abrir / cerrar modal de Lista
    function openList() {
      editorModal.classList.add("open");
      editorModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      renderEditorList();
    }

    function closeList() {
      editorModal.classList.remove("open");
      editorModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    }

    btnOpenList.addEventListener("click", openList);
    btnCloseModal.addEventListener("click", closeList);
    btnDoneModal.addEventListener("click", closeList);
    editorModal.addEventListener("click", (e) => {
      if (e.target === editorModal) closeList();
    });

    // Cerrar con tecla Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeConfig();
        closeList();
      }
    });

    // Botón Imprimir
    btnPrint.addEventListener("click", () => {
      closeConfig();
      closeList();
      window.print();
    });

    // Controles de la lista
    searchStudent.addEventListener("input", renderEditorList);

    btnAddStudent.addEventListener("click", () => {
      const nextId = STUDENTS.length ? Math.max(...STUDENTS.map((s) => s.id)) + 1 : 1;
      STUDENTS.unshift({
        id: nextId,
        active: true,
        nombre: "APELLIDO, NOMBRE",
        especialidad: "ELECTRO",
        curso: "7° 2°",
      });
      searchStudent.value = "";
      renderEditorList();
      renderSheets();
    });

    btnSelectAll.addEventListener("click", () => {
      STUDENTS.forEach((s) => (s.active = true));
      renderEditorList();
      renderSheets();
    });

    // Controles de ajustes
    [
      layoutPreset,
      stylePreset,
      colorMode,
      copiesInput,
      filterCourse,
      fontScale,
      cutBorder,
      headerText,
      separateCourses,
      showCourse,
    ].forEach((el) => {
      el.addEventListener("change", renderSheets);
      el.addEventListener("input", renderSheets);
    });

    window.addEventListener("resize", fitSheetsToViewport);

    renderSheets();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
