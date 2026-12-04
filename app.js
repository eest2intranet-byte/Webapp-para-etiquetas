const COLS = 3;
const sheetsContainer = document.getElementById("sheetsContainer");
const statsBar = document.getElementById("statsBar");
const filterCourse = document.getElementById("filterCourse");
const copiesInput = document.getElementById("copiesInput");
const rowsSelect = document.getElementById("rowsSelect");
const fontSelect = document.getElementById("fontSelect");
const borderSelect = document.getElementById("borderSelect");
const separateCourses = document.getElementById("separateCourses");
const showCourse = document.getElementById("showCourse");

const editorModal = document.getElementById("editorModal");
const studentListContainer = document.getElementById("studentListContainer");
const searchStudent = document.getElementById("searchStudent");

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSheets() {
  const courseVal = filterCourse.value;
  const copies = Math.max(1, Math.min(12, parseInt(copiesInput.value, 10) || 3));
  const rowsPerSheet = parseInt(rowsSelect.value, 10);
  const fontClass = fontSelect.value;
  const borderClass = borderSelect.value;
  const splitByCourse = separateCourses.checked && courseVal === "ALL";
  const includeCourse = showCourse.checked;
  const labelsPerSheet = COLS * rowsPerSheet;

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
  statsBar.innerHTML = `
    <strong>${filtered.length}</strong> estudiantes &bull;
    <strong>${totalLabels}</strong> etiquetas (${copies} c/u) &bull;
    <strong>${pages.length}</strong> hojas A4
  `;

  if (!pages.length) {
    sheetsContainer.innerHTML = `<p style="color:#4b5563;">No hay estudiantes seleccionados para imprimir.</p>`;
    return;
  }

  sheetsContainer.innerHTML = pages
    .map((page, idx) => {
      const cells = [];
      for (let i = 0; i < labelsPerSheet; i++) {
        const item = page.items[i];
        if (item) {
          const sub = includeCourse
            ? `${item.especialidad} · ${item.curso}`
            : item.especialidad;
          cells.push(`
            <div class="label-card">
              <div class="label-name">${escapeHtml(item.nombre)}</div>
              <div class="label-specialty">${escapeHtml(sub)}</div>
            </div>
          `);
        } else {
          cells.push(`<div class="label-card"></div>`);
        }
      }

      return `
        <section class="a4-sheet ${fontClass}">
          <div class="sheet-grid ${borderClass}" style="grid-template-rows: repeat(${rowsPerSheet}, 1fr);">
            ${cells.join("")}
          </div>
          <div class="page-tag">Hoja ${idx + 1} de ${pages.length} (${page.label})</div>
        </section>
      `;
    })
    .join("");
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

  studentListContainer.innerHTML = list
    .map(
      (s) => `
      <div class="student-row">
        <input type="checkbox" ${s.active ? "checked" : ""} onchange="toggleStudent(${s.id}, this.checked)" />
        <input type="text" value="${escapeHtml(s.nombre)}" oninput="updateStudentName(${s.id}, this.value)" />
        <select onchange="updateStudentSpec(${s.id}, this.value)">
          <option value="ALIMENTOS" ${s.especialidad === "ALIMENTOS" ? "selected" : ""}>ALIMENTOS</option>
          <option value="ELECTRO" ${s.especialidad === "ELECTRO" ? "selected" : ""}>ELECTRO</option>
          <option value="NAVAL" ${s.especialidad === "NAVAL" ? "selected" : ""}>NAVAL</option>
        </select>
        <select onchange="updateStudentCourse(${s.id}, this.value)">
          <option value="7° 1°" ${s.curso === "7° 1°" ? "selected" : ""}>7° 1°</option>
          <option value="7° 2°" ${s.curso === "7° 2°" ? "selected" : ""}>7° 2°</option>
          <option value="7° 3°" ${s.curso === "7° 3°" ? "selected" : ""}>7° 3°</option>
          <option value="7° 4°" ${s.curso === "7° 4°" ? "selected" : ""}>7° 4°</option>
        </select>
      </div>
    `
    )
    .join("");
}

window.toggleStudent = (id, checked) => {
  const s = STUDENTS.find((x) => x.id === id);
  if (s) {
    s.active = checked;
    renderSheets();
  }
};

window.updateStudentName = (id, val) => {
  const s = STUDENTS.find((x) => x.id === id);
  if (s) {
    s.nombre = val.toUpperCase();
    renderSheets();
  }
};

window.updateStudentSpec = (id, val) => {
  const s = STUDENTS.find((x) => x.id === id);
  if (s) {
    s.especialidad = val;
    renderSheets();
  }
};

window.updateStudentCourse = (id, val) => {
  const s = STUDENTS.find((x) => x.id === id);
  if (s) {
    s.curso = val;
    renderSheets();
  }
};

document.getElementById("btnEditList").addEventListener("click", () => {
  editorModal.classList.add("open");
  renderEditorList();
});

const closeModal = () => editorModal.classList.remove("open");
document.getElementById("btnCloseModal").addEventListener("click", closeModal);
document.getElementById("btnDoneModal").addEventListener("click", closeModal);
editorModal.addEventListener("click", (e) => {
  if (e.target === editorModal) closeModal();
});

searchStudent.addEventListener("input", renderEditorList);

document.getElementById("btnAddStudent").addEventListener("click", () => {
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

document.getElementById("btnSelectAll").addEventListener("click", () => {
  STUDENTS.forEach((s) => (s.active = true));
  renderEditorList();
  renderSheets();
});

[
  filterCourse,
  copiesInput,
  rowsSelect,
  fontSelect,
  borderSelect,
  separateCourses,
  showCourse,
].forEach((el) => {
  el.addEventListener("change", renderSheets);
  el.addEventListener("input", renderSheets);
});

renderSheets();
