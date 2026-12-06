// Bootstrap form validation + small UI helpers
(function () {
  "use strict";
  document.querySelectorAll(".needs-validation").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add("was-validated");
    });
  });

  // "Display total after taxes" switch on the home page
  const taxSwitch = document.getElementById("taxSwitch");
  if (taxSwitch) {
    taxSwitch.addEventListener("change", function () {
      document.querySelectorAll(".tax-info").forEach(function (el) {
        el.classList.toggle("d-none", !taxSwitch.checked);
      });
    });
  }

  // live preview of the chosen image on the new / edit forms
  const fileInput = document.getElementById("imageInput");
  const preview = document.getElementById("imagePreview");
  if (fileInput && preview) {
    fileInput.addEventListener("change", function () {
      const f = fileInput.files[0];
      if (f) {
        preview.src = URL.createObjectURL(f);
        preview.classList.remove("d-none");
      }
    });
  }
})();
