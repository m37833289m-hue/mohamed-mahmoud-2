// قائمة حفظ جميع الطلاب الذين تتم إضافتهم بنجاح
const studentsList = [];

// كلاس الطالب مع استخدام التغليف (Encapsulation) والحقول الخاصة
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // التحقق من اسم الطالب
  set name(value) {
    const cleanName = String(value).trim();
    if (cleanName === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }
    this.#name = cleanName;
  }

  get name() {
    return this.#name;
  }

  // دالة عامة للتحقق من الدرجات ونسبة الحضور
  validatePercentage(value, fieldName) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`حقل ${fieldName} مطلوب ولا يمكن تركه فارغاً.`);
    }

    const numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > 100) {
      throw new Error(`يجب أن تكون قيمة ${fieldName} رقماً من 0 إلى 100.`);
    }
    return numberValue;
  }

  set grade1(value) {
    this.#grade1 = this.validatePercentage(value, "درجة المادة الأولى");
  }
  get grade1() {
    return this.#grade1;
  }

  set grade2(value) {
    this.#grade2 = this.validatePercentage(value, "درجة المادة الثانية");
  }
  get grade2() {
    return this.#grade2;
  }

  set grade3(value) {
    this.#grade3 = this.validatePercentage(value, "درجة المادة الثالثة");
  }
  get grade3() {
    return this.#grade3;
  }

  set attendance(value) {
    this.#attendance = this.validatePercentage(value, "نسبة الحضور");
  }
  get attendance() {
    return this.#attendance;
  }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// الإمساك بعناصر الصفحة باستخدام getElementById
const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const studentsListDisplay = document.getElementById("studentsListDisplay");
const studentsCount = document.getElementById("studentsCount");
const reportBox = document.getElementById("reportBox");
const mercyBtn = document.getElementById("mercyBtn");

// إضافة طالب جديد مع اصطياد الأخطاء
studentForm.addEventListener("submit", function (event) {
  event.preventDefault();
  errorBox.hidden = true;
  successBox.hidden = true;

  try {
    const student = new Student(
      studentNameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();

    successBox.textContent = `تمت إضافة الطالب "${student.name}" بنجاح.`;
    successBox.hidden = false;

    studentForm.reset();
    studentNameInput.focus();
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  }
});

// عرض قائمة الطلاب المضافين
function renderStudents() {
  studentsCount.textContent = `عدد الطلاب: ${studentsList.length}`;

  if (studentsList.length === 0) {
    studentsListDisplay.innerHTML = '<p class="empty-state mb-0">لم تتم إضافة أي طلاب حتى الآن.</p>';
    return;
  }

  studentsListDisplay.innerHTML = studentsList.map((student, index) => `
    <article class="student-item">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <span class="student-name">${index + 1}. ${escapeHTML(student.name)}</span>
        <span class="badge text-bg-primary">المتوسط: ${student.average.toFixed(2)}%</span>
      </div>
      <div class="student-details">
        المادة الأولى: ${student.grade1} | المادة الثانية: ${student.grade2} |
        المادة الثالثة: ${student.grade3} | الحضور: ${student.attendance}%
      </div>
    </article>
  `).join("");
}

// حماية النصوص المدخلة عند عرضها داخل HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entities[character];
  });
}

// لجنة الرأفة: Filter ثم Map ثم Reduce
mercyBtn.addEventListener("click", function () {
  errorBox.hidden = true;
  successBox.hidden = true;

  // Filter: الطلاب الذين متوسط درجاتهم من 40 إلى 49
  const strugglingStudents = studentsList.filter(function (student) {
    return student.average >= 40 && student.average <= 49;
  });

  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">
        لا يوجد طلاب متعثرون بمتوسط من 40 إلى 49، لذلك لا توجد درجات رأفة لإضافتها.
        <br>عدد الطلاب المتعثرين: 0
      </div>
    `;
    return;
  }

  // Map: إضافة 5 درجات رأفة إلى متوسط كل طالب
  const studentsAfterMercy = strugglingStudents.map(function (student) {
    return {
      name: student.name,
      oldAverage: student.average,
      newAverage: Math.min(student.average + 5, 100)
    };
  });

  // Reduce: جمع المتوسطات الجديدة
  const totalNewAverages = studentsAfterMercy.reduce(function (total, student) {
    return total + student.newAverage;
  }, 0);

  // منع القسمة على صفر
  const generalAverage = studentsAfterMercy.length > 0
    ? totalNewAverages / studentsAfterMercy.length
    : 0;

  // عرض التقرير النهائي باستخدام Template Literals
  reportBox.innerHTML = `
    <div class="report-summary">
      <div>عدد الطلاب المتعثرين: <strong>${studentsAfterMercy.length}</strong></div>
      <div class="mt-2">المتوسط العام بعد الرأفة: <strong>${generalAverage.toFixed(2)}%</strong></div>
    </div>
    <h3 class="h6 fw-bold mb-3">تفاصيل الطلاب المتعثرين</h3>
    ${studentsAfterMercy.map(function (student, index) {
      return `
        <div class="report-student">
          <strong>${index + 1}. ${escapeHTML(student.name)}</strong>
          <div class="student-details">
            المتوسط قبل الرأفة: ${student.oldAverage.toFixed(2)}%
            <span class="mx-1">|</span>
            المتوسط بعد إضافة 5 درجات: <strong class="text-success">${student.newAverage.toFixed(2)}%</strong>
          </div>
        </div>
      `;
    }).join("")}
  `;
});
